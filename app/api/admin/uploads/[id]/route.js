import { noStoreJson, verifyAdminRequest } from "../../../../lib/server/otpAuth";
import {
  deleteStoredFile,
  isValidFileId,
} from "../../../../lib/server/fileStorage";

export async function DELETE(request, { params }) {
  const authResult = await verifyAdminRequest(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  const { id } = await params;
  if (!isValidFileId(id)) {
    return noStoreJson({ ok: false, error: "Invalid file ID." }, { status: 400 });
  }

  try {
    await deleteStoredFile(id);
    return noStoreJson({ ok: true, id });
  } catch (error) {
    console.error(`admin upload DELETE ${id} error:`, error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not delete file." },
      { status: 500 }
    );
  }
}
