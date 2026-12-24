"use client";

import Link from "next/link";
import { Github, Linkedin, Code2, Mail, ShieldCheck } from "lucide-react";
import { usePortfolio } from "@/app/context/PortfolioContext";
import Tooltip from "./Tooltip";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

const Footer = () => {
  const { profile: personal } = usePortfolio();
  const SOCIAL_LINKS = [
    { label: "GitHub", href: personal.links?.github || "", icon: Github },
    { label: "LinkedIn", href: personal.links?.linkedin || "", icon: Linkedin },
    { label: "LeetCode", href: personal.links?.leetcode || "", icon: Code2 },
  ];

  return (
    <footer className="w-full px-6 sm:px-8 lg:px-12 py-12 pb-24 lg:pb-12 border-t border-border bg-bg">
      <div className="max-w-6xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="text-center sm:text-left">
            <p className="font-display font-semibold tracking-tight text-text">
              {personal.shortName}
            </p>
            <p className="text-sm text-text-muted mt-0.5">{personal.role}</p>
            <a
              href={`mailto:${personal.email}`}
              className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-accent transition-colors mt-3"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              {personal.email}
            </a>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-sm text-text-secondary hover:text-accent transition-colors"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            {SOCIAL_LINKS.map((link) => (
              <Tooltip key={link.label} label={link.label} position="top">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label}
                  className="w-9 h-9 flex items-center justify-center rounded-lg border border-border text-text-secondary hover:text-accent hover:border-border-strong transition-colors"
                >
                  <link.icon className="w-4 h-4" aria-hidden="true" />
                </a>
              </Tooltip>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border pt-6 text-xs text-text-muted">
          <p className="tabular-nums">© 2026 Chandra Sekhar Rao Thogiri. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <p>Built with React / Next.js</p>
            <span aria-hidden="true" className="text-border">·</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-medium text-text-muted transition-colors hover:text-accent"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
