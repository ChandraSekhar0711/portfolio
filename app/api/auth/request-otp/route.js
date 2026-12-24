import { getAdminDb } from "../../../lib/server/firebaseAdmin";
import {
  OTPS_COLLECTION,
  OTP_TTL_MS,
  RESEND_COOLDOWN_MS,
  REQUEST_IP_WINDOW_MS,
  REQUEST_IP_MAX,
  REQUEST_EMAIL_WINDOW_MS,
  REQUEST_EMAIL_MAX,
  consumeRateLimit,
  resetCooldownTimestamp,
  generateOtp,
  generateSalt,
  getClientIp,
  hashIdentifier,
  hashOtp,
  isAuthorizedAdminEmail,
  isValidEmail,
  normalizeEmail,
  noStoreJson,
  sendOtpEmail,
} from "../../../lib/server/otpAuth";

const GENERIC_SUCCESS_MESSAGE =
  "If this email is authorized for admin access, a 6-digit verification code has been sent.";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ ok: false, error: "Invalid request payload." }, { status: 400 });
  }

  const email = normalizeEmail(body?.email);
  if (!isValidEmail(email)) {
    return noStoreJson(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(request);
    const ipKey = `req_ip_${hashIdentifier("ip", ip)}`;
    const emailKey = `req_email_${hashIdentifier("email", email)}`;

    // Enforce IP rate limit first
    const ipLimit = await consumeRateLimit({
      key: ipKey,
      maxCount: REQUEST_IP_MAX,
      windowMs: REQUEST_IP_WINDOW_MS,
    });

    if (!ipLimit.allowed) {
      return noStoreJson(
        {
          ok: false,
          error: "Too many verification requests. Please try again later.",
          retryAfterSeconds: ipLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(ipLimit.retryAfterSeconds) },
        }
      );
    }

    // Enforce per-email hourly cap + 60-second resend cooldown for all emails
    // so responses do not reveal which addresses are authorized
    const emailLimit = await consumeRateLimit({
      key: emailKey,
      maxCount: REQUEST_EMAIL_MAX,
      windowMs: REQUEST_EMAIL_WINDOW_MS,
      cooldownMs: RESEND_COOLDOWN_MS,
    });

    if (!emailLimit.allowed) {
      const error =
        emailLimit.reason === "cooldown"
          ? `Please wait ${emailLimit.retryAfterSeconds}s before requesting a new code.`
          : "Too many code requests for this email. Please try again later.";
      return noStoreJson(
        {
          ok: false,
          error,
          retryAfterSeconds: emailLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: { "Retry-After": String(emailLimit.retryAfterSeconds) },
        }
      );
    }

    if (!isAuthorizedAdminEmail(email)) {
      // Return generic success response to prevent email enumeration
      return noStoreJson({
        ok: true,
        message: GENERIC_SUCCESS_MESSAGE,
        cooldownSeconds: Math.round(RESEND_COOLDOWN_MS / 1000),
      });
    }

    const otp = generateOtp();
    const salt = generateSalt();
    const otpHash = hashOtp(otp, salt, email);
    const now = Date.now();
    const otpDocId = hashIdentifier("otp_doc", email);
    const otpRef = getAdminDb().collection(OTPS_COLLECTION).doc(otpDocId);

    // Replacing the document invalidates any earlier unused OTP for this email
    await otpRef.set({
      emailHash: hashIdentifier("email", email),
      salt,
      otpHash,
      attempts: 0,
      used: false,
      createdAt: now,
      expiresAt: now + OTP_TTL_MS,
    });

    try {
      await sendOtpEmail({ to: email, otp });
    } catch (emailError) {
      console.error("Resend OTP delivery failed:", {
        status: emailError?.status || 500,
        message: emailError?.message || "Unknown error",
      });
      await otpRef.set({ used: true, deliveryFailed: true }, { merge: true });
      await resetCooldownTimestamp(emailKey);
      return noStoreJson(
        {
          ok: false,
          error:
            "Unable to deliver the verification email right now. Please check your Resend configuration and try again.",
        },
        { status: 502 }
      );
    }

    return noStoreJson({
      ok: true,
      message: GENERIC_SUCCESS_MESSAGE,
      cooldownSeconds: Math.round(RESEND_COOLDOWN_MS / 1000),
    });
  } catch (error) {
    console.error("request-otp error:", error?.message || error);
    return noStoreJson(
      { ok: false, error: "Could not process your request. Please try again shortly." },
      { status: 500 }
    );
  }
}
