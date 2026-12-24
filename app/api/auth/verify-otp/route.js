import { getAdminAuth, getAdminDb } from "../../../lib/server/firebaseAdmin";
import {
  MAX_OTP_ATTEMPTS,
  OTPS_COLLECTION,
  VERIFY_IP_MAX,
  VERIFY_IP_WINDOW_MS,
  consumeRateLimit,
  getClientIp,
  hashIdentifier,
  hashOtp,
  isAuthorizedAdminEmail,
  isValidEmail,
  isValidOtp,
  normalizeEmail,
  noStoreJson,
  safeEqualHex,
} from "../../../lib/server/otpAuth";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const email = normalizeEmail(body?.email);
  const otp = typeof body?.otp === "string" ? body.otp.trim() : "";

  if (!isValidEmail(email) || !isValidOtp(otp)) {
    return noStoreJson(
      { ok: false, error: "Please enter a valid email and 6-digit verification code." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(request);
    const ipKey = `verify_ip_${hashIdentifier("ip", ip)}`;
    const ipLimit = await consumeRateLimit({
      key: ipKey,
      maxCount: VERIFY_IP_MAX,
      windowMs: VERIFY_IP_WINDOW_MS,
    });

    if (!ipLimit.allowed) {
      return noStoreJson(
        {
          ok: false,
          error: "Too many verification attempts. Please try again later.",
          retryAfterSeconds: ipLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    if (!isAuthorizedAdminEmail(email)) {
      return noStoreJson(
        { ok: false, error: "Invalid or expired verification code." },
        { status: 401 }
      );
    }

    const db = getAdminDb();
    const otpDocId = hashIdentifier("otp_doc", email);
    const otpRef = db.collection(OTPS_COLLECTION).doc(otpDocId);
    const now = Date.now();

    const verification = await db.runTransaction(async (tx) => {
      const snap = await tx.get(otpRef);
      if (!snap.exists) {
        return { ok: false, status: 401, error: "Invalid or expired verification code." };
      }

      const data = snap.data();

      if (data.used === true) {
        return {
          ok: false,
          status: 401,
          error: "This verification code has already been used. Please request a new one.",
        };
      }

      if (!data.expiresAt || now > data.expiresAt) {
        tx.set(otpRef, { used: true, expiredAt: now }, { merge: true });
        return {
          ok: false,
          status: 401,
          error: "This verification code has expired. Please request a new one.",
        };
      }

      const currentAttempts = Number(data.attempts) || 0;
      if (currentAttempts >= MAX_OTP_ATTEMPTS) {
        tx.set(otpRef, { used: true, lockedAt: now }, { merge: true });
        return {
          ok: false,
          status: 429,
          error: "Maximum verification attempts reached. Please request a new code.",
        };
      }

      const expectedHash = String(data.otpHash || "");
      const salt = String(data.salt || "");
      const candidateHash = hashOtp(otp, salt, email);
      const isMatch = safeEqualHex(candidateHash, expectedHash);

      if (!isMatch) {
        const nextAttempts = currentAttempts + 1;
        const locked = nextAttempts >= MAX_OTP_ATTEMPTS;
        tx.set(
          otpRef,
          {
            attempts: nextAttempts,
            ...(locked ? { used: true, lockedAt: now } : {}),
          },
          { merge: true }
        );

        if (locked) {
          return {
            ok: false,
            status: 429,
            error: "Maximum verification attempts reached. Please request a new code.",
          };
        }

        const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
        return {
          ok: false,
          status: 401,
          error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        };
      }

      // Single-use consumption: invalidate atomically before issuing Firebase token
      tx.set(otpRef, { used: true, usedAt: now }, { merge: true });
      return { ok: true };
    });

    if (!verification.ok) {
      return noStoreJson(
        { ok: false, error: verification.error },
        { status: verification.status }
      );
    }

    // Re-check allowlist before issuing Firebase Auth identity/claims
    if (!isAuthorizedAdminEmail(email)) {
      return noStoreJson(
        { ok: false, error: "You are not authorized for admin access." },
        { status: 403 }
      );
    }

    const adminAuth = getAdminAuth();
    let userRecord;
    try {
      userRecord = await adminAuth.getUserByEmail(email);
      if (!userRecord.emailVerified) {
        userRecord = await adminAuth.updateUser(userRecord.uid, {
          emailVerified: true,
        });
      }
    } catch (error) {
      if (error?.code === "auth/user-not-found") {
        // Account creation is only reachable after valid OTP + ADMIN_EMAILS check
        userRecord = await adminAuth.createUser({
          email,
          emailVerified: true,
        });
      } else {
        throw error;
      }
    }

    const adminClaims = { role: "admin", admin: true };
    await adminAuth.setCustomUserClaims(userRecord.uid, adminClaims);

    const customToken = await adminAuth.createCustomToken(userRecord.uid, {
      ...adminClaims,
      email,
    });

    return noStoreJson({
      ok: true,
      customToken,
      user: {
        uid: userRecord.uid,
        email: userRecord.email || email,
        displayName: userRecord.displayName || "Portfolio Admin",
        role: "admin",
      },
    });
  } catch (error) {
    console.error("verify-otp error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Verification failed. Please try again." },
      { status: 500 }
    );
  }
}
