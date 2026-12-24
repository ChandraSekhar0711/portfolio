"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  onIdTokenChanged,
  signInWithCustomToken,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth, hasFirebaseConfig } from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const verifyingPromiseRef = useRef(null);

  const clearSessionState = useCallback((errorMessage = "") => {
    setFirebaseUser(null);
    setAdminUser(null);
    setAuthError(errorMessage);
  }, []);

  const verifyServerSession = useCallback(
    async (user) => {
      if (!user) {
        clearSessionState();
        return null;
      }

      if (verifyingPromiseRef.current) {
        return verifyingPromiseRef.current;
      }

      const promise = (async () => {
        try {
          const token = await user.getIdToken();
          const response = await fetch("/api/auth/me", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          });

          const data = await response.json().catch(() => ({}));
          if (!response.ok || !data?.ok || !data?.user) {
            if (auth) {
              await firebaseSignOut(auth).catch(() => {});
            }
            clearSessionState(
              response.status === 401
                ? "Your session has expired. Please sign in again."
                : data?.error || "Access denied."
            );
            return null;
          }

          setFirebaseUser(user);
          setAdminUser(data.user);
          setAuthError("");
          return data.user;
        } catch {
          setFirebaseUser(user);
          return null;
        } finally {
          verifyingPromiseRef.current = null;
        }
      })();

      verifyingPromiseRef.current = promise;
      return promise;
    },
    [clearSessionState]
  );

  useEffect(() => {
    if (!hasFirebaseConfig || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onIdTokenChanged(auth, async (user) => {
      if (!user) {
        clearSessionState();
        setLoading(false);
        return;
      }

      await verifyServerSession(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [clearSessionState, verifyServerSession]);

  const requestOtp = useCallback(async (email) => {
    const response = await fetch("/api/auth/request-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data?.ok) {
      const error = new Error(data?.error || "Unable to send verification code.");
      error.status = response.status;
      error.retryAfterSeconds = data?.retryAfterSeconds || 0;
      throw error;
    }

    return data;
  }, []);

  const verifyOtp = useCallback(
    async (email, otp) => {
      if (!auth) {
        throw new Error("Firebase Authentication is not configured.");
      }

      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
        cache: "no-store",
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.ok || !data?.customToken) {
        const error = new Error(data?.error || "Verification failed.");
        error.status = response.status;
        error.retryAfterSeconds = data?.retryAfterSeconds || 0;
        throw error;
      }

      const credential = await signInWithCustomToken(auth, data.customToken);
      await credential.user.getIdToken(true);
      const verifiedUser = await verifyServerSession(credential.user);

      if (!verifiedUser) {
        throw new Error("Could not verify your admin session. Please try again.");
      }

      return verifiedUser;
    },
    [verifyServerSession]
  );

  const getIdToken = useCallback(
    async (forceRefresh = false) => {
      const current = auth?.currentUser || firebaseUser;
      if (!current) return null;
      return current.getIdToken(forceRefresh);
    },
    [firebaseUser]
  );

  const signOut = useCallback(async () => {
    try {
      const token = await auth?.currentUser?.getIdToken().catch(() => null);
      if (token) {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }).catch(() => {});
      }
    } finally {
      if (auth) {
        await firebaseSignOut(auth).catch(() => {});
      }
      clearSessionState();
    }
  }, [clearSessionState]);

  const adminFetch = useCallback(
    async (url, options = {}) => {
      const token = await getIdToken();
      if (!token) {
        clearSessionState("Your session has expired. Please sign in again.");
        throw new Error("Your session has expired. Please sign in again.");
      }

      const headers = new Headers(options.headers || {});
      headers.set("Authorization", `Bearer ${token}`);
      if (
        options.body &&
        !(typeof FormData !== "undefined" && options.body instanceof FormData) &&
        !headers.has("Content-Type")
      ) {
        headers.set("Content-Type", "application/json");
      }

      const response = await fetch(url, {
        ...options,
        headers,
        cache: "no-store",
      });

      if (response.status === 401) {
        if (auth) {
          await firebaseSignOut(auth).catch(() => {});
        }
        clearSessionState("Your session has expired. Please sign in again.");
      }

      return response;
    },
    [clearSessionState, getIdToken]
  );

  const refreshSession = useCallback(async () => {
    const current = auth?.currentUser;
    if (!current) {
      clearSessionState();
      return null;
    }
    return verifyServerSession(current);
  }, [clearSessionState, verifyServerSession]);

  const clearAuthError = useCallback(() => setAuthError(""), []);

  const value = useMemo(
    () => ({
      user: adminUser,
      firebaseUser,
      isAuthenticated: Boolean(adminUser),
      isAdmin: Boolean(adminUser && adminUser.role === "admin"),
      loading,
      authError,
      hasFirebaseConfig,
      requestOtp,
      verifyOtp,
      getIdToken,
      adminFetch,
      refreshSession,
      signOut,
      clearAuthError,
    }),
    [
      adminUser,
      firebaseUser,
      loading,
      authError,
      requestOtp,
      verifyOtp,
      getIdToken,
      adminFetch,
      refreshSession,
      signOut,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
