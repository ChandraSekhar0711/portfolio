import { getAdminDb } from "../../../../../lib/server/firebaseAdmin";
import { noStoreJson, verifyAdminRequest } from "../../../../../lib/server/otpAuth";
import {
  PORTFOLIO_COLLECTIONS,
  isValidDocId,
  validateSectionPayload,
} from "../../../../../lib/server/portfolioService";
import {
  deleteUnreferencedFiles,
  extractFileIdFromUrl,
  syncFilePublishStates,
} from "../../../../../lib/server/fileStorage";

export async function PUT(request, { params }) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  const { section, id } = await params;
  const collectionName = PORTFOLIO_COLLECTIONS[section];
  if (!collectionName) {
    return noStoreJson({ ok: false, error: "Unknown portfolio section." }, { status: 400 });
  }
  if (!isValidDocId(id)) {
    return noStoreJson({ ok: false, error: "Invalid record ID." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const validated = validateSectionPayload(section, body, id);
  if (!validated.ok) {
    return noStoreJson({ ok: false, error: validated.error }, { status: 400 });
  }

  try {
    const docRef = getAdminDb().collection(collectionName).doc(id);
    const prevSnap = section === "projects" ? await docRef.get() : null;
    const prevImageIds =
      section === "projects" && prevSnap?.exists
        ? (prevSnap.data()?.images || [])
            .map((url) => extractFileIdFromUrl(url))
            .filter(Boolean)
        : [];

    await docRef.set(validated.data);

    if (section === "projects") {
      const nextImageIds = (validated.data.images || [])
        .map((url) => extractFileIdFromUrl(url))
        .filter(Boolean);
      if (nextImageIds.length > 0) {
        await syncFilePublishStates({
          fileIds: nextImageIds,
          published: validated.data.published,
        });
      }
      if (prevImageIds.length > 0) {
        await deleteUnreferencedFiles(prevImageIds, nextImageIds);
      }
    }

    return noStoreJson({ ok: true, item: { id, ...validated.data } });
  } catch (error) {
    console.error(`admin ${section}/${id} PUT error:`, error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not update record." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  const { section, id } = await params;
  const collectionName = PORTFOLIO_COLLECTIONS[section];
  if (!collectionName) {
    return noStoreJson({ ok: false, error: "Unknown portfolio section." }, { status: 400 });
  }
  if (!isValidDocId(id)) {
    return noStoreJson({ ok: false, error: "Invalid record ID." }, { status: 400 });
  }

  try {
    const docRef = getAdminDb().collection(collectionName).doc(id);
    const prevSnap = section === "projects" ? await docRef.get() : null;
    const prevImageIds =
      section === "projects" && prevSnap?.exists
        ? (prevSnap.data()?.images || [])
            .map((url) => extractFileIdFromUrl(url))
            .filter(Boolean)
        : [];

    await docRef.delete();

    if (prevImageIds.length > 0) {
      await deleteUnreferencedFiles(prevImageIds, []);
    }

    return noStoreJson({ ok: true, id });
  } catch (error) {
    console.error(`admin ${section}/${id} DELETE error:`, error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not delete record." },
      { status: 500 }
    );
  }
}
