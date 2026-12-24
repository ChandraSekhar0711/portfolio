import crypto from "crypto";
import { NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "./firebaseAdmin";

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
export const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const MAX_OTP_ATTEMPTS = 5;

export const REQUEST_IP_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const REQUEST_IP_MAX = 15;
export const REQUEST_EMAIL_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const REQUEST_EMAIL_MAX = 5;
export const VERIFY_IP_WINDOW_MS = 60 * 60 * 1000; // 1 hour
export const VERIFY_IP_MAX = 30;

export const OTPS_COLLECTION = "admin_otps";
export const RATE_LIMITS_COLLECTION = "admin_rate_limits";

const EMAIL_REGEX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/;
const OTP_REGEX = /^\d{6}$/;

function cleanEnvValue(value) {
  return (value || "").trim().replace(/^["']|["']$/g, "");
}

function getOtpSecret() {
  const secret = cleanEnvValue(process.env.OTP_SECRET);
  if (!secret || secret.length < 16) {
    throw new Error("OTP_SECRET is missing or too short (minimum 16 characters).");
  }
  return secret;
}

export function noStoreJson(body, init = {}) {
  const headers = new Headers(init.headers || {});
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  headers.set("Pragma", "no-cache");
  return NextResponse.json(body, { ...init, headers });
}

export function normalizeEmail(value) {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase();
}

export function isValidEmail(email) {
  return Boolean(email && email.length <= 254 && EMAIL_REGEX.test(email));
}

export function isValidOtp(otp) {
  return typeof otp === "string" && OTP_REGEX.test(otp.trim());
}

export function getAllowedAdminEmails() {
  const raw = cleanEnvValue(process.env.ADMIN_EMAILS);
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => normalizeEmail(item))
    .filter((item) => isValidEmail(item));
}

export function isAuthorizedAdminEmail(email) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) return false;
  const allowlist = getAllowedAdminEmails();
  return allowlist.includes(normalized);
}

export function generateOtp() {
  return crypto.randomInt(0, 1_000_000).toString().padStart(OTP_LENGTH, "0");
}

export function generateSalt() {
  return crypto.randomBytes(16).toString("hex");
}

export function hashOtp(otp, salt, email) {
  const secret = getOtpSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`otp:v1:${salt}:${normalizeEmail(email)}:${otp.trim()}`)
    .digest("hex");
}

export function hashIdentifier(prefix, value) {
  const secret = getOtpSecret();
  return crypto
    .createHmac("sha256", secret)
    .update(`id:v1:${prefix}:${String(value || "").trim().toLowerCase()}`)
    .digest("hex");
}

export function safeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length || a.length === 0) return false;
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first && first.length <= 64) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64) return realIp;
  return "unknown";
}

export async function consumeRateLimit({ key, maxCount, windowMs, cooldownMs = 0 }) {
  const db = getAdminDb();
  const docRef = db.collection(RATE_LIMITS_COLLECTION).doc(key);
  const now = Date.now();

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(docRef);
    const data = snap.exists ? snap.data() : null;

    if (cooldownMs > 0 && data?.lastRequestAt) {
      const elapsed = now - data.lastRequestAt;
      if (elapsed < cooldownMs) {
        const retryAfterSeconds = Math.ceil((cooldownMs - elapsed) / 1000);
        return { allowed: false, reason: "cooldown", retryAfterSeconds };
      }
    }

    const windowExpired = !data?.windowStart || now - data.windowStart >= windowMs;
    const count = windowExpired ? 1 : (Number(data.count) || 0) + 1;
    const windowStart = windowExpired ? now : data.windowStart;

    if (count > maxCount) {
      const retryAfterSeconds = Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000));
      return { allowed: false, reason: "limit", retryAfterSeconds };
    }

    tx.set(
      docRef,
      {
        count,
        windowStart,
        lastRequestAt: now,
        expiresAt: now + Math.max(windowMs, cooldownMs) + 60_000,
      },
      { merge: true }
    );

    return { allowed: true, remaining: Math.max(0, maxCount - count) };
  });
}

export async function resetCooldownTimestamp(key) {
  const db = getAdminDb();
  const docRef = db.collection(RATE_LIMITS_COLLECTION).doc(key);
  try {
    await docRef.set({ lastRequestAt: 0 }, { merge: true });
  } catch {
    // Non-fatal cleanup error
  }
}

export async function sendOtpEmail({ to, otp }) {
  const apiKey = cleanEnvValue(process.env.RESEND_API_KEY);
  const fromEmail = cleanEnvValue(process.env.RESEND_FROM_EMAIL) || "onboarding@resend.dev";

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  // Strictly enforce 6 numeric digits before building HTML
  if (!OTP_REGEX.test(otp)) {
    throw new Error("Invalid OTP format.");
  }

  const expiresMinutes = Math.round(OTP_TTL_MS / 60_000);
  const subject = "Your Admin Login Verification Code";
  const text = [
    "Admin Sign-In Verification",
    "",
    `Your one-time verification code is: ${otp}`,
    "",
    `This code expires in ${expiresMinutes} minutes and can only be used once.`,
    "If you did not request this code, you can safely ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0a0a0a; color: #f5f5f5; border-radius: 16px; border: 1px solid #27272a;">
      <p style="margin: 0 0 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #a78bfa;">Portfolio Admin</p>
      <h1 style="margin: 0 0 12px; font-size: 22px; font-weight: 700; color: #ffffff;">Verify your sign-in</h1>
      <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #a1a1aa;">
        Use the 6-digit code below to finish signing in to your Admin Dashboard. It expires in <strong style="color: #f5f5f5;">${expiresMinutes} minutes</strong> and can only be used once.
      </p>
      <div style="background: #151515; border: 1px solid #27272a; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
        <span style="font-size: 32px; font-weight: 800; letter-spacing: 0.28em; color: #ffffff; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">${otp}</span>
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #71717a;">
        If you didn't request this verification code, you can safely ignore this email.
      </p>
    </div>
  `.trim();

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [to],
      subject,
      text,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    let providerMessage = "";
    try {
      const errBody = await response.json();
      providerMessage = typeof errBody?.message === "string" ? errBody.message : "";
    } catch {
      providerMessage = "";
    }
    const err = new Error(
      providerMessage || `Resend returned HTTP ${response.status}`
    );
    err.status = response.status;
    throw err;
  }

  return response.json();
}

export async function verifyAdminRequest(request) {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Missing authorization token." };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: "Missing authorization token." };
  }

  try {
    const adminAuth = getAdminAuth();
    // checkRevoked = true ensures logged-out/revoked tokens are rejected immediately
    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const email = normalizeEmail(decoded.email || "");

    if (decoded.admin !== true || decoded.role !== "admin" || !isAuthorizedAdminEmail(email)) {
      return {
        ok: false,
        status: 403,
        error: "You do not have permission to access admin resources.",
      };
    }

    return {
      ok: true,
      user: {
        uid: decoded.uid,
        email,
        role: "admin",
        authTime: decoded.auth_time,
        exp: decoded.exp,
      },
    };
  } catch (error) {
    const code = error?.code || "";
    if (code === "auth/id-token-expired" || code === "auth/id-token-revoked") {
      return {
        ok: false,
        status: 401,
        error: "Your session has expired. Please sign in again.",
      };
    }
    return {
      ok: false,
      status: 401,
      error: "Invalid authentication token.",
    };
  }
}
