import { noStoreJson, verifyAdminRequest } from "../../../lib/server/otpAuth";
import {
  MAX_IMAGE_BYTES,
  MAX_RESUME_BYTES,
  detectMagicType,
  sanitizeFileName,
  storeUploadedFile,
} from "../../../lib/server/fileStorage";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return noStoreJson(
      { ok: false, error: "Expected a multipart file upload." },
      { status: 400 }
    );
  }

  const kind = String(formData.get("kind") || "").trim();
  const file = formData.get("file");

  if (kind !== "resume" && kind !== "project-image") {
    return noStoreJson(
      { ok: false, error: "Invalid upload type." },
      { status: 400 }
    );
  }

  if (!file || typeof file.arrayBuffer !== "function") {
    return noStoreJson(
      { ok: false, error: "Please choose a file to upload." },
      { status: 400 }
    );
  }

  const maxBytes = kind === "resume" ? MAX_RESUME_BYTES : MAX_IMAGE_BYTES;
  if (file.size === 0) {
    return noStoreJson(
      { ok: false, error: "The selected file is empty." },
      { status: 400 }
    );
  }
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return noStoreJson(
      { ok: false, error: `File is too large. Maximum size is ${limitMb} MB.` },
      { status: 413 }
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detected = detectMagicType(buffer);

    if (!detected) {
      return noStoreJson(
        {
          ok: false,
          error:
            kind === "resume"
              ? "Invalid file format. Please upload a valid PDF resume."
              : "Invalid file format. Please upload a PNG, JPG, or WebP image.",
        },
        { status: 400 }
      );
    }

    if (kind === "resume" && detected.contentType !== "application/pdf") {
      return noStoreJson(
        { ok: false, error: "Resume must be a PDF file." },
        { status: 400 }
      );
    }

    if (kind === "project-image" && detected.kind !== "project-image") {
      return noStoreJson(
        { ok: false, error: "Project image must be a PNG, JPG, or WebP file." },
        { status: 400 }
      );
    }

    const baseName = sanitizeFileName(file.name, detected.ext);
    const finalName = baseName.toLowerCase().endsWith(detected.ext)
      ? baseName
      : `${baseName.replace(/\.[^.]+$/, "")}${detected.ext}`;

    const stored = await storeUploadedFile({
      buffer,
      kind,
      fileName: finalName,
      contentType: detected.contentType,
      uploadedByUid: authResult.user.uid,
      uploadedByEmail: authResult.user.email,
    });

    return noStoreJson({ ok: true, file: stored }, { status: 201 });
  } catch (error) {
    console.error("admin upload POST error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
