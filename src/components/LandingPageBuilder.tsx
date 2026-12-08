"use client";

import { useState, ChangeEvent } from "react";
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Eye,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Palette,
  Layout,
  Layers,
} from "lucide-react";
import {
  LandingPageConfig,
  LandingSection,
  LandingTemplateId,
  SectionType,
} from "@/types/event";
import { LandingPageRenderer } from "@/components/LandingPageRenderer";

interface LandingPageBuilderProps {
  eventId: string;
  eventMeta: {
    name: string;
    category: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: "ONLINE" | "OFFLINE" | "HYBRID";
    venue: string | null;
    bannerUrl: string | null;
    logoUrl: string | null;
    organizationName: string;
  };
  initialConfig: LandingPageConfig;
}

const SECTION_LABELS: Record<SectionType, string> = {
  about: "About the Event",
  schedule: "Event Schedule",
  speakers: "Speakers / Guests",
  sponsors: "Sponsors",
  venue: "Venue Details",
  faqs: "FAQs",
  contact: "Contact Information",
};

export function LandingPageBuilder({
  eventId,
  eventMeta,
  initialConfig,
}: LandingPageBuilderProps) {
  const [config, setConfig] = useState<LandingPageConfig>(initialConfig);
  const [bannerUrl, setBannerUrl] = useState<string | null>(eventMeta.bannerUrl);
  const [activeTab, setActiveTab] = useState<"theme" | "hero" | "sections">("theme");
  const [previewFull, setPreviewFull] = useState(false);
  const [highlightInput, setHighlightInput] = useState("");
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function handleBannerUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Banner upload failed.");
        return;
      }
      setBannerUrl(data.url);
    } catch {
      setError("Network error while uploading banner.");
    } finally {
      setUploadingBanner(false);
    }
  }

  function addHighlight() {
    const val = highlightInput.trim();
    if (!val) return;
    setConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        highlights: [...prev.hero.highlights, val],
      },
    }));
    setHighlightInput("");
  }

  function removeHighlight(idx: number) {
    setConfig((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        highlights: prev.hero.highlights.filter((_, i) => i !== idx),
      },
    }));
  }

  function moveSection(index: number, direction: -1 | 1) {
    const sorted = [...config.sections].sort((a, b) => a.order - b.order);
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[targetIdx];
    sorted[targetIdx] = temp;
    const reordered = sorted.map((s, i) => ({ ...s, order: i }));
    setConfig((prev) => ({ ...prev, sections: reordered }));
  }

  function updateSection(id: string, patch: Partial<LandingSection>) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }

  function addSection(type: SectionType) {
    const newSec: LandingSection = {
      id: `sec-${type}-${Date.now()}`,
      type,
      title: SECTION_LABELS[type],
      enabled: true,
      order: config.sections.length,
      content: "",
      items: ["schedule", "speakers", "sponsors", "faqs"].includes(type) ? [] : undefined,
    };
    setConfig((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec],
    }));
  }

  function removeSection(id: string) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections
        .filter((s) => s.id !== id)
        .map((s, idx) => ({ ...s, order: idx })),
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/events/${eventId}/landing-page`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landingPageConfig: config,
          bannerUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save landing page.");
        return;
      }
      setSavedMsg("Landing page saved! Your changes are reflected in the preview.");
    } catch {
      setError("Network error while saving landing page.");
    } finally {
      setSaving(false);
    }
  }

  const sortedSections = [...config.sections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewFull(!previewFull)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <Eye className="h-4 w-4" />
            {previewFull ? "Back to Editor" : "Full-Width Preview"}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Landing Page"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      {previewFull ? (
        <div className="rounded-2xl border border-slate-300 overflow-hidden shadow-md bg-white">
          <LandingPageRenderer
            event={{ ...eventMeta, bannerUrl }}
            config={config}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Editor Panel */}
          <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("theme")}
                className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === "theme"
                    ? "bg-white text-indigo-600 border-b-2 border-indigo-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Palette className="h-4 w-4" />
                Theme
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("hero")}
                className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === "hero"
                    ? "bg-white text-indigo-600 border-b-2 border-indigo-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layout className="h-4 w-4" />
                Hero &amp; Banner
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sections")}
                className={`py-3 flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === "sections"
                    ? "bg-white text-indigo-600 border-b-2 border-indigo-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers className="h-4 w-4" />
                Sections
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {activeTab === "theme" && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Layout Template
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["modern", "classic", "minimal"] as LandingTemplateId[]).map((tpl) => (
                        <button
                          key={tpl}
                          type="button"
                          onClick={() => setConfig((p) => ({ ...p, templateId: tpl }))}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-semibold capitalize cursor-pointer transition ${
                            config.templateId === tpl
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {tpl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Font Style
                    </label>
                    <select
                      value={config.theme.fontFamily}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          theme: {
                            ...p.theme,
                            fontFamily: e.target.value as "sans" | "serif" | "mono",
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="sans">Modern Sans-Serif</option>
                      <option value="serif">Editorial Serif</option>
                      <option value="mono">Tech Monospace</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {(
                      [
                        ["primaryColor", "Primary Color"],
                        ["accentColor", "Accent Color"],
                        ["backgroundColor", "Background"],
                        ["textColor", "Text Color"],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          {label}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={config.theme[key]}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                theme: { ...p.theme, [key]: e.target.value },
                              }))
                            }
                            className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                          />
                          <span className="text-xs font-mono text-slate-600">
                            {config.theme[key]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === "hero" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Hero Heading
                    </label>
                    <input
                      type="text"
                      value={config.hero.heading}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, heading: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Subheading / Tagline
                    </label>
                    <textarea
                      rows={3}
                      value={config.hero.subheading}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: { ...p.hero, subheading: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Custom Banner Image
                    </label>
                    {bannerUrl && (
                      <img
                        src={bannerUrl}
                        alt="Banner"
                        className="mb-2 h-28 w-full rounded-lg object-cover border border-slate-200"
                      />
                    )}
                    <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      {uploadingBanner ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>{uploadingBanner ? "Uploading..." : "Upload Banner"}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleBannerUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Highlights Badges
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={highlightInput}
                        onChange={(e) => setHighlightInput(e.target.value)}
                        placeholder="e.g. Free Swag, Certificate"
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                      <button
                        type="button"
                        onClick={addHighlight}
                        className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {config.hero.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700"
                        >
                          {h}
                          <button
                            type="button"
                            onClick={() => removeHighlight(i)}
                            className="text-indigo-500 hover:text-indigo-900 cursor-pointer"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "sections" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(SECTION_LABELS) as SectionType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => addSection(type)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                        {SECTION_LABELS[type]}
                      </button>
                    ))}
                  </div>

                  {sortedSections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <input
                            type="checkbox"
                            checked={sec.enabled}
                            onChange={(e) =>
                              updateSection(sec.id, { enabled: e.target.checked })
                            }
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          {sec.title}
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === sortedSections.length - 1}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(sec.id)}
                            className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Remove Section"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => updateSection(sec.id, { title: e.target.value })}
                        placeholder="Section title"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />

                      <textarea
                        rows={2}
                        value={sec.content}
                        onChange={(e) => updateSection(sec.id, { content: e.target.value })}
                        placeholder="Section description or details..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                      />

                      {sec.items !== undefined && (
                        <div className="space-y-2 pt-2 border-t border-slate-200">
                          {sec.items.map((item, itemIdx) => (
                            <div
                              key={itemIdx}
                              className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1.5"
                            >
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) => {
                                    const next = [...(sec.items ?? [])];
                                    next[itemIdx] = { ...item, title: e.target.value };
                                    updateSection(sec.id, { items: next });
                                  }}
                                  placeholder={
                                    sec.type === "faqs"
                                      ? "Question"
                                      : sec.type === "speakers"
                                        ? "Speaker Name"
                                        : "Title"
                                  }
                                  className="flex-1 rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                                {sec.type === "schedule" && (
                                  <input
                                    type="text"
                                    value={item.time ?? ""}
                                    onChange={(e) => {
                                      const next = [...(sec.items ?? [])];
                                      next[itemIdx] = { ...item, time: e.target.value };
                                      updateSection(sec.id, { items: next });
                                    }}
                                    placeholder="10:00 AM"
                                    className="w-24 rounded border border-slate-300 px-2 py-1 text-xs"
                                  />
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = (sec.items ?? []).filter(
                                      (_, i) => i !== itemIdx
                                    );
                                    updateSection(sec.id, { items: next });
                                  }}
                                  className="text-red-500 text-xs px-1 cursor-pointer"
                                >
                                  ×
                                </button>
                              </div>
                              <input
                                type="text"
                                value={item.description ?? ""}
                                onChange={(e) => {
                                  const next = [...(sec.items ?? [])];
                                  next[itemIdx] = { ...item, description: e.target.value };
                                  updateSection(sec.id, { items: next });
                                }}
                                placeholder={
                                  sec.type === "faqs" ? "Answer" : "Short description / role"
                                }
                                className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const next = [
                                ...(sec.items ?? []),
                                { title: "", description: "", time: "" },
                              ];
                              updateSection(sec.id, { items: next });
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Item
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Live Preview Panel */}
          <div className="xl:col-span-7 rounded-2xl border border-slate-300 overflow-hidden shadow-sm bg-white">
            <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Live Page Preview ({config.templateId} template)</span>
              <span>Updates in real time</span>
            </div>
            <div className="max-h-[75vh] overflow-y-auto">
              <LandingPageRenderer
                event={{ ...eventMeta, bannerUrl }}
                config={config}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
