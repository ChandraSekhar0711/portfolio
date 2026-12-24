import { getAdminAuth } from "../../../lib/server/firebaseAdmin";
import { noStoreJson, verifyAdminRequest } from "../../../lib/server/otpAuth";

export async function POST(request) {
  const result = await verifyAdminRequest(request);

  if (result.ok) {
    try {
      await getAdminAuth().revokeRefreshTokens(result.user.uid);
    } catch (error) {
      console.error("logout revokeRefreshTokens error:", error?.message || error);
    }
  }

  return noStoreJson({ ok: true });
}
