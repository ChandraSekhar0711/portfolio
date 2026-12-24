"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BriefcaseBusiness,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  RefreshCw,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { usePortfolio } from "../../context/PortfolioContext";
import Card from "../Card";
import Button from "../Button";
import ThemeToggle from "../ThemeToggle";
import { CollectionEditor, ProfileEditor } from "./PortfolioEditors";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Education", icon: User },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "tech", label: "Tech Ecosystem", icon: Cpu },
];

function formatSessionTime(expUnixSeconds) {
  if (!expUnixSeconds) return "Active";
  const date = new Date(expUnixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "Active";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function AdminDashboardClient() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, loading, signOut, adminFetch } = useAuth();
  const { refreshPortfolio } = usePortfolio();

  const [activeTab, setActiveTab] = useState("overview");
  const [signingOut, setSigningOut] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", text }

  const [previewUrls, setPreviewUrls] = useState({});

  const [data, setData] = useState({
    seeded: false,
    profile: null,
    projects: [],
    experience: [],
    skills: [],
    tech: [],
  });

  useEffect(() => {
    if (!loading && (!isAuthenticated || !isAdmin)) {
      router.replace("/admin");
    }
  }, [loading, isAuthenticated, isAdmin, router]);

  const showToast = useCallback((type, text) => {
    setFeedback({ type, text });
  }, []);

  const loadAdminPortfolio = useCallback(async () => {
    setLoadingData(true);
    try {
      const response = await adminFetch("/api/admin/portfolio");
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        if (response.status === 401) {
          router.replace("/admin");
          return;
        }
        showToast("error", json?.error || "Failed to load portfolio data.");
        return;
      }
      setData({
        seeded: Boolean(json.seeded),
        profile: json.profile || null,
        projects: Array.isArray(json.projects) ? json.projects : [],
        experience: Array.isArray(json.experience) ? json.experience : [],
        skills: Array.isArray(json.skills) ? json.skills : [],
        tech: Array.isArray(json.tech) ? json.tech : [],
      });
      setPreviewUrls(json.previewUrls || {});
    } catch (error) {
      showToast("error", error?.message || "Could not load portfolio data.");
    } finally {
      setLoadingData(false);
    }
  }, [adminFetch, router, showToast]);

  useEffect(() => {
    if (!loading && isAuthenticated && isAdmin) {
      loadAdminPortfolio();
    }
  }, [loading, isAuthenticated, isAdmin, loadAdminPortfolio]);

  async function handleSeed() {
    setSeeding(true);
    setFeedback(null);
    try {
      const response = await adminFetch("/api/admin/portfolio/seed", {
        method: "POST",
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        showToast("error", json?.error || "Could not seed portfolio data.");
        return;
      }
      setData({
        seeded: true,
        profile: json.profile || null,
        projects: Array.isArray(json.projects) ? json.projects : [],
        experience: Array.isArray(json.experience) ? json.experience : [],
        skills: Array.isArray(json.skills) ? json.skills : [],
        tech: Array.isArray(json.tech) ? json.tech : [],
      });
      await refreshPortfolio();
      showToast(
        "success",
        json.createdCount > 0
          ? `Imported ${json.createdCount} portfolio record${json.createdCount === 1 ? "" : "s"} into Firestore.`
          : "Firestore already contains your portfolio records."
      );
    } catch (error) {
      showToast("error", error?.message || "Seed operation failed.");
    } finally {
      setSeeding(false);
    }
  }

  const handleUploadFile = useCallback(
    async (file, kind) => {
      setFeedback(null);
      const formData = new FormData();
      formData.append("kind", kind);
      formData.append("file", file);

      const response = await adminFetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok || !json?.file) {
        throw new Error(json?.error || "File upload failed.");
      }

      if (json.file.url && json.file.previewUrl) {
        setPreviewUrls((prev) => ({
          ...prev,
          [json.file.url]: json.file.previewUrl,
        }));
      }

      showToast(
        "success",
        kind === "resume"
          ? "Resume uploaded. Save Profile & Education to publish it."
          : "Image uploaded. Save the project to publish it."
      );
      return json.file;
    },
    [adminFetch, showToast]
  );

  async function handleSaveProfile(payload) {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await adminFetch("/api/admin/portfolio/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        showToast("error", json?.error || "Could not save profile changes.");
        return false;
      }
      setData((prev) => ({ ...prev, seeded: true, profile: json.profile }));
      await refreshPortfolio();
      showToast("success", "Profile and education saved.");
      return true;
    } catch (error) {
      showToast("error", error?.message || "Could not save profile changes.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateItem(section, payload) {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await adminFetch(`/api/admin/portfolio/${section}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        showToast("error", json?.error || "Could not create record.");
        return false;
      }
      setData((prev) => ({
        ...prev,
        seeded: true,
        [section]: [...prev[section], json.item].sort(
          (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)
        ),
      }));
      await refreshPortfolio();
      showToast("success", "Record created and synced.");
      return true;
    } catch (error) {
      showToast("error", error?.message || "Could not create record.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateItem(section, id, payload) {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await adminFetch(`/api/admin/portfolio/${section}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        showToast("error", json?.error || "Could not update record.");
        return false;
      }
      setData((prev) => ({
        ...prev,
        seeded: true,
        [section]: prev[section]
          .map((item) => (item.id === id ? json.item : item))
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)),
      }));
      await refreshPortfolio();
      showToast("success", "Changes saved.");
      return true;
    } catch (error) {
      showToast("error", error?.message || "Could not update record.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteItem(section, id) {
    setSaving(true);
    setFeedback(null);
    try {
      const response = await adminFetch(`/api/admin/portfolio/${section}/${id}`, {
        method: "DELETE",
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.ok) {
        showToast("error", json?.error || "Could not delete record.");
        return false;
      }
      setData((prev) => ({
        ...prev,
        [section]: prev[section].filter((item) => item.id !== id),
      }));
      await refreshPortfolio();
      showToast("success", "Record deleted.");
      return true;
    } catch (error) {
      showToast("error", error?.message || "Could not delete record.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/admin");
    } finally {
      setSigningOut(false);
    }
  }

  if (loading || !isAuthenticated || !isAdmin) {
    return (
      <main className="architectural-grid min-h-screen flex items-center justify-center px-4 py-12">
        <div className="flex flex-col items-center gap-3 text-text-secondary">
          <div className="h-7 w-7 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <p className="text-sm">Verifying admin session…</p>
        </div>
      </main>
    );
  }

  const sectionCards = [
    {
      id: "profile",
      title: "Profile & Education",
      description: "Name, headline, links, resume, education, and certifications.",
      countLabel: data.profile ? "Synced in Firestore" : "Not seeded yet",
      icon: User,
    },
    {
      id: "projects",
      title: "Projects",
      description: "Manage project cards, featured flag, stacks, links, and images.",
      countLabel: `${data.projects.length} record${data.projects.length === 1 ? "" : "s"}`,
      icon: FolderKanban,
    },
    {
      id: "experience",
      title: "Experience",
      description: "Edit roles, durations, locations, bullets, and tech stacks.",
      countLabel: `${data.experience.length} record${data.experience.length === 1 ? "" : "s"}`,
      icon: BriefcaseBusiness,
    },
    {
      id: "skills",
      title: "Skills",
      description: "Add or update grouped technical skill categories and icons.",
      countLabel: `${data.skills.length} group${data.skills.length === 1 ? "" : "s"}`,
      icon: Layers,
    },
    {
      id: "tech",
      title: "Tech Ecosystem",
      description: "Maintain architecture layers shown in your stack diagram.",
      countLabel: `${data.tech.length} layer${data.tech.length === 1 ? "" : "s"}`,
      icon: Cpu,
    },
  ];

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold tracking-tight text-text">
                {data.profile?.shortName || "Portfolio Admin"}
              </p>
              <p className="text-xs text-text-muted">Admin dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Button
              href="/"
              variant="outline"
              size="sm"
              icon={ExternalLink}
              className="hidden sm:inline-flex"
            >
              View Portfolio
            </Button>
            <Button
              onClick={handleSignOut}
              loading={signingOut}
              variant="ghost"
              size="sm"
              icon={LogOut}
              iconPosition="left"
              className="text-danger hover:text-danger"
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8 sm:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs text-text-muted">
              Content management
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-text">
              Welcome back, Admin
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-text-secondary">
              Changes published here sync to Firestore through server-verified APIs and appear read-only on{" "}
              <Link href="/" className="font-medium text-accent hover:underline">
                /
              </Link>
              .
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={loadAdminPortfolio}
              variant="outline"
              size="sm"
              icon={RefreshCw}
              iconPosition="left"
              disabled={loadingData}
            >
              Refresh
            </Button>
            <Button
              href="/"
              variant="outline"
              size="sm"
              icon={ExternalLink}
              className="inline-flex sm:hidden"
            >
              Portfolio
            </Button>
          </div>
        </div>

        <nav
          aria-label="Admin sections"
          className="mb-8 flex gap-1 overflow-x-auto border-b border-border"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setFeedback(null);
                }}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap -mb-px ${
                  active
                    ? "border-accent text-accent"
                    : "border-transparent text-text-secondary hover:text-text hover:border-border-strong"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mb-6 flex items-center justify-between gap-3 rounded-xl border p-3.5 text-sm ${
              feedback.type === "error"
                ? "border-danger/30 bg-danger/10 text-danger"
                : "border-success/30 bg-success/10 text-success"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {feedback.type === "error" ? (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline opacity-80 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {!loadingData && !data.seeded && (
          <Card hover={false} className="mb-6 border-accent/40 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <Database className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-text">
                    Initialize Firestore with your current portfolio
                  </h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    Your Firestore database is currently empty. Click below to copy your existing profile, projects, experience, skills, and tech stack into Firestore so you can edit everything here.
                  </p>
                </div>
              </div>
              <Button
                onClick={handleSeed}
                loading={seeding}
                className="shrink-0 py-2.5 px-5 text-xs"
              >
                {seeding ? "Importing…" : "Seed Portfolio Data"}
              </Button>
            </div>
          </Card>
        )}

        {loadingData ? (
          <Card hover={false} className="flex items-center justify-center gap-3 p-12 text-sm text-text-secondary">
            <div className="h-5 w-5 rounded-full border-2 border-accent border-t-transparent animate-spin" />
            <span>Loading portfolio records…</span>
          </Card>
        ) : activeTab === "overview" ? (
          <div className="space-y-6">
            <Card hover={false} className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent font-display font-semibold text-base">
                    {(user?.email || "A").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-base font-medium text-text">
                      {user?.email}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
                      <span className="inline-flex items-center gap-1.5 text-success">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified Admin Session
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                        Token refreshes around {formatSessionTime(user?.exp)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="font-mono text-xs text-text-muted sm:text-right">
                  <p className="text-text-secondary">Role: Admin</p>
                  <p className="mt-0.5 truncate max-w-[220px]">UID: {user?.uid}</p>
                </div>
              </div>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sectionCards.map(({ id, title, description, countLabel, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg rounded-xl"
                >
                  <Card hover={true} className="h-full p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs text-text-muted tabular-nums">
                        {countLabel}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold tracking-tight text-text">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      {description}
                    </p>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        ) : activeTab === "profile" ? (
          <ProfileEditor
            initialProfile={data.profile}
            previewUrls={previewUrls}
            onUploadFile={handleUploadFile}
            onSave={handleSaveProfile}
            saving={saving}
          />
        ) : (
          <CollectionEditor
            section={activeTab}
            items={data[activeTab] || []}
            previewUrls={previewUrls}
            onUploadFile={handleUploadFile}
            onCreate={handleCreateItem}
            onUpdate={handleUpdateItem}
            onDelete={handleDeleteItem}
            saving={saving}
          />
        )}
      </main>
    </div>
  );
}
