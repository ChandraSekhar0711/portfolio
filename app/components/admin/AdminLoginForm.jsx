"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Card from "../Card";
import Button from "../Button";
import ThemeToggle from "../ThemeToggle";

const EMAIL_REGEX = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;

export default function AdminLoginForm() {
  const router = useRouter();
  const {
    isAuthenticated,
    isAdmin,
    loading: authLoading,
    authError,
    hasFirebaseConfig,
    requestOtp,
    verifyOtp,
    clearAuthError,
  } = useAuth();

  const [step, setStep] = useState("email"); // "email" | "otp" | "success"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [cooldown, setCooldown] = useState(0);

  // Redirect authenticated admins straight to the dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated && isAdmin) {
      router.replace("/admin/dashboard");
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  // Show session expiry error propagated from AuthContext
  useEffect(() => {
    if (authError && !error) {
      setError(authError);
    }
  }, [authError, error]);

  // 60-second resend countdown timer
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  function resetMessages() {
    setError("");
    setInfo("");
    clearAuthError();
  }

  async function handleRequestOtp(event) {
    event.preventDefault();
    resetMessages();

    const normalized = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalized)) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await requestOtp(normalized);
      setEmail(normalized);
      setOtp("");
      setStep("otp");
      setCooldown(data?.cooldownSeconds || 60);
      setInfo(
        data?.message ||
          "If this email is authorized for admin access, a 6-digit verification code has been sent."
      );
    } catch (err) {
      if (err?.retryAfterSeconds > 0) {
        setCooldown(err.retryAfterSeconds);
      }
      setError(err?.message || "Unable to send verification code. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendOtp() {
    if (cooldown > 0 || resending) return;
    resetMessages();
    setResending(true);
    try {
      const data = await requestOtp(email.trim().toLowerCase());
      setOtp("");
      setCooldown(data?.cooldownSeconds || 60);
      setInfo(
        data?.message ||
          "A new verification code has been sent if this email is authorized."
      );
    } catch (err) {
      if (err?.retryAfterSeconds > 0) {
        setCooldown(err.retryAfterSeconds);
      }
      setError(err?.message || "Could not resend verification code.");
    } finally {
      setResending(false);
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    resetMessages();

    const cleanedOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanedOtp.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(email.trim().toLowerCase(), cleanedOtp);
      setStep("success");
      setInfo("Identity verified. Redirecting to your Admin Dashboard…");
      router.replace("/admin/dashboard");
    } catch (err) {
      setError(err?.message || "Verification failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleBackToEmail() {
    resetMessages();
    setOtp("");
    setStep("email");
  }

  if (authLoading) {
    return (
      <main className="architectural-grid min-h-screen flex items-center justify-center px-4 py-12">
        <div className="flex flex-col items-center gap-3 text-text-secondary">
          <div className="h-7 w-7 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-sm">Checking session…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="architectural-grid min-h-screen flex flex-col px-6 py-6 sm:px-8">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
        <ThemeToggle />
      </header>

      <div className="mx-auto flex w-full max-w-md flex-1 items-center justify-center py-10">
        <Card hover={false} className="w-full p-6 sm:p-8 shadow-[var(--shadow-elevated)]">
          <div className="mb-6 flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-xs text-text-muted">
                Admin access
              </p>
              <h1 className="font-display text-xl font-semibold tracking-tight text-text">
                {step === "email"
                  ? "Sign in with Email OTP"
                  : step === "otp"
                  ? "Enter verification code"
                  : "Verified"}
              </h1>
            </div>
          </div>

          {!hasFirebaseConfig && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Firebase client configuration is missing. Please check your environment setup.
              </span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-sm text-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {info && step !== "success" && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-accent/30 bg-accent/10 p-3.5 text-sm text-text"
            >
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span>{info}</span>
            </div>
          )}

          {step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-sm font-medium text-text"
                >
                  Authorized admin email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-border bg-bg py-2.5 pl-10 pr-3.5 text-sm text-text placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  A single-use 6-digit code will be sent and expires in 5 minutes. Public sign-up is disabled.
                </p>
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                disabled={!hasFirebaseConfig || submitting}
                className="w-full"
              >
                {submitting ? "Sending code…" : "Send OTP"}
              </Button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5" noValidate>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="admin-otp"
                    className="text-sm font-medium text-text"
                  >
                    6-digit verification code
                  </label>
                  <span className="truncate max-w-[180px] text-xs text-text-muted">
                    {email}
                  </span>
                </div>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="w-full rounded-lg border border-border bg-bg py-2.5 pl-10 pr-3.5 text-center font-mono text-xl font-semibold tracking-[0.45em] text-text placeholder:text-text-muted/60 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 tabular-nums"
                  />
                </div>
                <p className="mt-2 text-xs text-text-muted">
                  Code expires after 5 minutes and allows up to 5 attempts.
                </p>
              </div>

              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                disabled={submitting || otp.length !== 6}
                className="w-full"
              >
                {submitting ? "Verifying…" : "Verify & Sign In"}
              </Button>

              <div className="flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-text"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Change email</span>
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || resending}
                  className="inline-flex items-center gap-1.5 font-medium text-accent transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:text-text-muted disabled:opacity-70"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>
                    {resending
                      ? "Sending…"
                      : cooldown > 0
                      ? `Resend in ${cooldown}s`
                      : "Resend OTP"}
                  </span>
                </button>
              </div>
            </form>
          )}

          {step === "success" && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="text-base font-semibold text-text">
                Authentication successful
              </p>
              <p className="text-sm text-text-secondary">
                {info || "Redirecting to your Admin Dashboard…"}
              </p>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
