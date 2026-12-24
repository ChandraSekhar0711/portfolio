import { getAdminDb } from "../../../../lib/server/firebaseAdmin";
import { noStoreJson, verifyAdminRequest } from "../../../../lib/server/otpAuth";
import {
  PORTFOLIO_COLLECTIONS,
  validateSectionPayload,
} from "../../../../lib/server/portfolioService";
import {
  extractFileIdFromUrl,
  syncFilePublishStates,
} from "../../../../lib/server/fileStorage";

export async function POST(request, { params }) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  const { section } = await params;
  const collectionName = PORTFOLIO_COLLECTIONS[section];
  if (!collectionName) {
    return noStoreJson({ ok: false, error: "Unknown portfolio section." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const validated = validateSectionPayload(section, body);
  if (!validated.ok) {
    return noStoreJson({ ok: false, error: validated.error }, { status: 400 });
  }

  try {
    const colRef = getAdminDb().collection(collectionName);
    let docId = validated.id;
    const existingSnap = await colRef.doc(docId).get();
    if (existingSnap.exists) {
      docId = `${docId.slice(0, 50)}-${Date.now()}`;
    }

    await colRef.doc(docId).set(validated.data);

    if (section === "projects" && Array.isArray(validated.data.images)) {
      const imageIds = validated.data.images
        .map((url) => extractFileIdFromUrl(url))
        .filter(Boolean);
      if (imageIds.length > 0) {
        await syncFilePublishStates({
          fileIds: imageIds,
          published: validated.data.published,
        });
      }
    }

    return noStoreJson(
      { ok: true, item: { id: docId, ...validated.data } },
      { status: 201 }
    );
  } catch (error) {
    console.error(`admin ${section} POST error:`, error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not create record." },
      { status: 500 }
    );
  }
}
