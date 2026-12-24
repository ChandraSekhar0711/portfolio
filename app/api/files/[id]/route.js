import { NextResponse } from "next/server";
import {
  isValidFileId,
  readStoredFile,
  sanitizeFileName,
  verifyPreviewSignature,
} from "../../../lib/server/fileStorage";
import { verifyAdminRequest } from "../../../lib/server/otpAuth";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { id } = await params;
  if (!isValidFileId(id)) {
    return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  }

  try {
    const stored = await readStoredFile(id);
    if (!stored || !stored.meta) {
      return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
    }

    const url = new URL(request.url);
    const isPublished = stored.meta.published === true;

    if (!isPublished) {
      const exp = url.searchParams.get("exp");
      const sig = url.searchParams.get("sig");
      const hasValidSignedPreview = verifyPreviewSignature(id, exp, sig);
      if (!hasValidSignedPreview) {
        const authResult = await verifyAdminRequest(request);
        if (!authResult.ok) {
          return NextResponse.json(
            { ok: false, error: "Not found." },
            { status: 404 }
          );
        }
      }
    }

    const forceDownload = url.searchParams.get("download") === "1";
    const safeName = sanitizeFileName(stored.meta.fileName || "file");
    const disposition =
      forceDownload || stored.meta.contentType === "application/pdf"
        ? `${forceDownload ? "attachment" : "inline"}; filename="${safeName}"`
        : "inline";

    return new NextResponse(stored.buffer, {
      status: 200,
      headers: {
        "Content-Type": stored.meta.contentType || "application/octet-stream",
        "Content-Length": String(stored.buffer.length),
        "Content-Disposition": disposition,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": isPublished
          ? "public, max-age=31536000, immutable"
          : "no-store, private",
      },
    });
  } catch (error) {
    console.error(`GET /api/files/${id} error:`, error?.message || error);
    return NextResponse.json(
      { ok: false, error: "Could not load file." },
      { status: 500 }
    );
  }
}
