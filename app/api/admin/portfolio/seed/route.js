import { getAdminDb } from "../../../../lib/server/firebaseAdmin";
import { noStoreJson, verifyAdminRequest } from "../../../../lib/server/otpAuth";
import {
  PORTFOLIO_COLLECTIONS,
  PROFILE_COLLECTION,
  PROFILE_DOC_ID,
  getDefaultPortfolioData,
  readAllPortfolioFromDb,
} from "../../../../lib/server/portfolioService";

export async function POST(request) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const db = getAdminDb();
    const defaults = getDefaultPortfolioData();
    const now = new Date().toISOString();
    const batch = db.batch();
    let createdCount = 0;

    const profileRef = db.collection(PROFILE_COLLECTION).doc(PROFILE_DOC_ID);
    const profileSnap = await profileRef.get();
    if (!profileSnap.exists) {
      batch.set(profileRef, { ...defaults.profile, updatedAt: now });
      createdCount += 1;
    }

    for (const [section, collectionName] of Object.entries(PORTFOLIO_COLLECTIONS)) {
      const colSnap = await db.collection(collectionName).limit(1).get();
      if (colSnap.empty) {
        const items = defaults[section] || [];
        for (const item of items) {
          const { id, ...fields } = item;
          batch.set(db.collection(collectionName).doc(id), {
            ...fields,
            updatedAt: now,
          });
          createdCount += 1;
        }
      }
    }

    if (createdCount > 0) {
      await batch.commit();
    }

    const updated = await readAllPortfolioFromDb({ publishedOnly: false });
    return noStoreJson({ ok: true, createdCount, ...updated });
  } catch (error) {
    console.error("admin portfolio seed error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not seed initial portfolio data." },
      { status: 500 }
    );
  }
}
