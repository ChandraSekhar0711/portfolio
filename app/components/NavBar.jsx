"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Code2,
  Download,
  FolderKanban,
  House,
  Mail,
  UserRound,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { usePortfolio } from "@/app/context/PortfolioContext";

const NAV_LINKS = [
  { href: "#about", label: "About", id: "about", icon: UserRound },
  { href: "#experience", label: "Experience", id: "experience", icon: BriefcaseBusiness },
  { href: "#skills", label: "Skills", id: "skills", icon: Code2 },
  { href: "#projects", label: "Projects", id: "projects", icon: FolderKanban },
  { href: "#contact", label: "Contact", id: "contact", icon: Mail },
];

const MOBILE_LINKS = [
  { href: "#top", label: "Home", id: "top", icon: House },
  ...NAV_LINKS,
];

const NavBar = () => {
  const { profile: personal } = usePortfolio();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = MOBILE_LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter(Boolean);

    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const resumeHref = personal.resumeUrl?.startsWith("/api/files/")
    ? `${personal.resumeUrl}${personal.resumeUrl.includes("?") ? "&" : "?"}download=1`
    : personal.resumeUrl || "/Thogiri_ChandraSekharRao.pdf";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
          isScrolled
            ? "bg-bg/92 backdrop-blur-md border-b border-border"
            : "bg-bg/70 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
          {/* Zone 1: Single-line wordmark */}
          <a
            href="#top"
            className="font-display text-base font-bold tracking-[-0.025em] text-text whitespace-nowrap shrink-0 transition-colors hover:text-accent"
          >
            Chandra Sekhar
          </a>

          {/* Zone 2: 5 clean single-line text nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((link) => {
              const active = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "true" : undefined}
                  className={`accent-underline text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active ? "text-text" : "text-text-secondary hover:text-text"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme toggle + primary Resume action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <a
              href={resumeHref}
              download
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <span>Resume</span>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-bg/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="grid grid-cols-6">
          {MOBILE_LINKS.map((link) => {
            const Icon = link.icon;
            const active = activeId === link.id;
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium whitespace-nowrap transition-colors ${
                    active ? "text-accent" : "text-text-muted hover:text-text"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
};

export default NavBar;
