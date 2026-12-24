"use client";

export const OperationType = Object.freeze({
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
});

export function getFriendlyFirestoreMessage(error) {
  const code = error?.code || "";
  if (code === "permission-denied") {
    return "You do not have permission to perform this action.";
  }
  if (code === "unauthenticated") {
    return "Your session has expired. Please sign in again.";
  }
  if (code === "unavailable") {
    return "Unable to reach the database right now. Please try again.";
  }
  if (code === "resource-exhausted") {
    return "Too many requests right now. Please wait a moment and try again.";
  }
  if (code === "not-found") {
    return "The requested record was not found.";
  }
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

export function handleFirestoreError(error, operationType, path, auth) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: Boolean(auth?.currentUser?.emailVerified),
    },
    operationType,
    path,
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  return getFriendlyFirestoreMessage(error);
}
