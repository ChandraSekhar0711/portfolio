"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const ThemeContext = createContext(null);

function readInitialPreference() {
  try {
    const stored = window.localStorage.getItem("theme");
    if (stored === "dark") return true;
    if (stored === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }) {
  // Default to light theme during SSR to match the editorial default direction.
  const [isDarkMode, setIsDarkMode] = useState(false);
  const hydratedRef = useRef(false);

  // Sync client state with the anti-FOUC script / stored preference on mount.
  useEffect(() => {
    const initialDark =
      document.documentElement.classList.contains("dark") ||
      readInitialPreference();
    setIsDarkMode(initialDark);
    document.documentElement.classList.toggle("dark", initialDark);
    hydratedRef.current = true;

    // Follow OS theme changes when the user has not chosen an explicit preference.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => {
      try {
        const stored = window.localStorage.getItem("theme");
        if (stored !== "dark" && stored !== "light") {
          setIsDarkMode(event.matches);
          document.documentElement.classList.toggle("dark", event.matches);
        }
      } catch {
        setIsDarkMode(event.matches);
        document.documentElement.classList.toggle("dark", event.matches);
      }
    };

    media.addEventListener("change", handleMediaChange);
    return () => media.removeEventListener("change", handleMediaChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      if (hydratedRef.current) {
        try {
          window.localStorage.setItem("theme", next ? "dark" : "light");
        } catch {
          // Ignore storage quota or privacy-mode errors.
        }
      }
      return next;
    });
  }, []);

  const theme = isDarkMode ? "dark" : "light";

  return (
    <ThemeContext.Provider value={{ isDarkMode, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
