import { noStoreJson, verifyAdminRequest } from "../../../lib/server/otpAuth";
import { readAllPortfolioFromDb } from "../../../lib/server/portfolioService";
import {
  buildSignedPreviewUrl,
  extractFileIdFromUrl,
} from "../../../lib/server/fileStorage";

export const dynamic = "force-dynamic";

function collectPreviewUrls(data) {
  const previewUrls = {};
  const resumeId = extractFileIdFromUrl(data.profile?.resumeUrl);
  if (resumeId) {
    previewUrls[data.profile.resumeUrl] = buildSignedPreviewUrl(resumeId);
  }
  for (const project of data.projects || []) {
    for (const url of project.images || []) {
      const id = extractFileIdFromUrl(url);
      if (id && !previewUrls[url]) {
        previewUrls[url] = buildSignedPreviewUrl(id);
      }
    }
  }
  return previewUrls;
}

export async function GET(request) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const data = await readAllPortfolioFromDb({ publishedOnly: false });
    const previewUrls = collectPreviewUrls(data);
    return noStoreJson({ ok: true, ...data, previewUrls });
  } catch (error) {
    console.error("admin portfolio GET error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not load portfolio data from Firestore." },
      { status: 500 }
    );
  }
}
