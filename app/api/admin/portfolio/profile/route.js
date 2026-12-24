import { getAdminDb } from "../../../../lib/server/firebaseAdmin";
import { noStoreJson, verifyAdminRequest } from "../../../../lib/server/otpAuth";
import {
  PROFILE_COLLECTION,
  PROFILE_DOC_ID,
  validateProfilePayload,
} from "../../../../lib/server/portfolioService";
import {
  deleteUnreferencedFiles,
  extractFileIdFromUrl,
  syncFilePublishStates,
} from "../../../../lib/server/fileStorage";

export async function PUT(request) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const validated = validateProfilePayload(body);
  if (!validated.ok) {
    return noStoreJson({ ok: false, error: validated.error }, { status: 400 });
  }

  try {
    const profileRef = getAdminDb()
      .collection(PROFILE_COLLECTION)
      .doc(PROFILE_DOC_ID);
    const prevSnap = await profileRef.get();
    const prevResumeId = prevSnap.exists
      ? extractFileIdFromUrl(prevSnap.data()?.resumeUrl)
      : null;

    await profileRef.set(validated.data);

    const newResumeId = extractFileIdFromUrl(validated.data.resumeUrl);
    if (newResumeId) {
      await syncFilePublishStates({
        fileIds: [newResumeId],
        published: validated.data.published,
      });
    }
    if (prevResumeId && prevResumeId !== newResumeId) {
      await deleteUnreferencedFiles([prevResumeId], newResumeId ? [newResumeId] : []);
    }

    return noStoreJson({ ok: true, profile: validated.data });
  } catch (error) {
    console.error("admin profile PUT error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not save profile changes." },
      { status: 500 }
    );
  }
}
