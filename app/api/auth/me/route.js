import { noStoreJson, verifyAdminRequest } from "../../../lib/server/otpAuth";

export async function GET(request) {
  const result = await verifyAdminRequest(request);
  if (!result.ok) {
    return noStoreJson({ ok: false, error: result.error }, { status: result.status });
  }

  return noStoreJson({
    ok: true,
    user: result.user,
  });
}
