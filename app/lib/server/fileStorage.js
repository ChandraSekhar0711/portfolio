import crypto from "crypto";
import { getAdminDb } from "./firebaseAdmin";

export const FILES_COLLECTION = "portfolio_files";
export const FILE_CHUNKS_SUBCOLLECTION = "chunks";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_PROJECT_IMAGES = 12;
export const CHUNK_RAW_BYTES = 450 * 1024; // ~600 KB base64, safely under Firestore 1 MiB doc limit

const FILE_ID_REGEX = /^[a-f0-9]{24,48}$/;
const FILE_URL_REGEX = /^\/api\/files\/([a-f0-9]{24,48})(?:\?.*)?$/;

function getSigningSecret() {
  const secret = (process.env.OTP_SECRET || "").trim().replace(/^["']|["']$/g, "");
  if (!secret || secret.length < 16) {
    throw new Error("OTP_SECRET is required for signed file previews.");
  }
  return secret;
}

export function isValidFileId(id) {
  return typeof id === "string" && FILE_ID_REGEX.test(id);
}

export function extractFileIdFromUrl(url) {
  if (typeof url !== "string") return null;
  const match = url.trim().match(FILE_URL_REGEX);
  return match ? match[1] : null;
}

export function sanitizeFileName(rawName, fallbackExt = "") {
  const base = String(rawName || "file")
    .split(/[/\\]/)
    .pop()
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 100);
  if (!base) return `file${fallbackExt}`;
  return base;
}

export function detectMagicType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // PDF: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return { contentType: "application/pdf", ext: ".pdf", kind: "resume" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { contentType: "image/png", ext: ".png", kind: "project-image" };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { contentType: "image/jpeg", ext: ".jpg", kind: "project-image" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { contentType: "image/webp", ext: ".webp", kind: "project-image" };
  }

  return null;
}

export function createPreviewSignature(fileId, expUnixSeconds) {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(`file-preview:v1:${fileId}:${expUnixSeconds}`)
    .digest("hex");
}

export function buildSignedPreviewUrl(fileId, ttlSeconds = 60 * 60) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = createPreviewSignature(fileId, exp);
  return `/api/files/${fileId}?exp=${exp}&sig=${sig}`;
}

export function verifyPreviewSignature(fileId, expParam, sigParam) {
  if (!isValidFileId(fileId) || !expParam || !sigParam) return false;
  const exp = Number(expParam);
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = createPreviewSignature(fileId, exp);
  if (sigParam.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(
      Buffer.from(sigParam, "hex"),
      Buffer.from(expected, "hex")
    );
  } catch {
    return false;
  }
}

export async function storeUploadedFile({
  buffer,
  kind,
  fileName,
  contentType,
  uploadedByUid,
  uploadedByEmail,
}) {
  const db = getAdminDb();
  const fileId = crypto.randomBytes(16).toString("hex");
  const fileRef = db.collection(FILES_COLLECTION).doc(fileId);
  const chunkCount = Math.ceil(buffer.length / CHUNK_RAW_BYTES);
  const now = new Date().toISOString();

  const batch = db.batch();
  batch.set(fileRef, {
    kind,
    fileName,
    contentType,
    size: buffer.length,
    chunkCount,
    published: false,
    uploadedByUid: uploadedByUid || "",
    uploadedByEmail: uploadedByEmail || "",
    createdAt: now,
    updatedAt: now,
  });

  for (let i = 0; i < chunkCount; i += 1) {
    const slice = buffer.subarray(i * CHUNK_RAW_BYTES, (i + 1) * CHUNK_RAW_BYTES);
    const chunkRef = fileRef.collection(FILE_CHUNKS_SUBCOLLECTION).doc(String(i));
    batch.set(chunkRef, {
      index: i,
      data: slice.toString("base64"),
    });
  }

  await batch.commit();

  return {
    id: fileId,
    url: `/api/files/${fileId}`,
    previewUrl: buildSignedPreviewUrl(fileId),
    fileName,
    contentType,
    size: buffer.length,
    kind,
    published: false,
  };
}

export async function readStoredFile(fileId) {
  if (!isValidFileId(fileId)) return null;
  const db = getAdminDb();
  const fileRef = db.collection(FILES_COLLECTION).doc(fileId);
  const metaSnap = await fileRef.get();
  if (!metaSnap.exists) return null;

  const meta = metaSnap.data();
  const chunksSnap = await fileRef.collection(FILE_CHUNKS_SUBCOLLECTION).get();
  const ordered = chunksSnap.docs
    .map((doc) => doc.data())
    .sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0));

  const buffers = ordered.map((chunk) => Buffer.from(String(chunk.data || ""), "base64"));
  const buffer = Buffer.concat(buffers);

  return {
    id: fileId,
    meta,
    buffer,
  };
}

export async function deleteStoredFile(fileId) {
  if (!isValidFileId(fileId)) return false;
  const db = getAdminDb();
  const fileRef = db.collection(FILES_COLLECTION).doc(fileId);
  const metaSnap = await fileRef.get();
  if (!metaSnap.exists) return false;

  const chunksSnap = await fileRef.collection(FILE_CHUNKS_SUBCOLLECTION).get();
  const batch = db.batch();
  for (const chunkDoc of chunksSnap.docs) {
    batch.delete(chunkDoc.ref);
  }
  batch.delete(fileRef);
  await batch.commit();
  return true;
}

export async function syncFilePublishStates({ fileIds = [], published }) {
  const uniqueIds = [...new Set(fileIds.filter((id) => isValidFileId(id)))];
  if (uniqueIds.length === 0) return;

  const db = getAdminDb();
  const now = new Date().toISOString();
  const batch = db.batch();
  let updates = 0;

  for (const fileId of uniqueIds) {
    const fileRef = db.collection(FILES_COLLECTION).doc(fileId);
    const snap = await fileRef.get();
    if (snap.exists) {
      batch.set(
        fileRef,
        { published: Boolean(published), updatedAt: now },
        { merge: true }
      );
      updates += 1;
    }
  }

  if (updates > 0) {
    await batch.commit();
  }
}

export async function deleteUnreferencedFiles(candidateIds = [], stillReferencedIds = []) {
  const keepSet = new Set(stillReferencedIds.filter((id) => isValidFileId(id)));
  const toDelete = [...new Set(candidateIds.filter((id) => isValidFileId(id) && !keepSet.has(id)))];
  for (const fileId of toDelete) {
    await deleteStoredFile(fileId).catch(() => {});
  }
}
