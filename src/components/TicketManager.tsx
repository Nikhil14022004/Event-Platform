"use client";

import { useState } from "react";
import { Plus, Trash2, Save, Loader2, CheckCircle2, AlertCircle, Ticket } from "lucide-react";

export interface TicketCategoryItem {
  id?: string;
  name: string;
  description: string;
  quantity: number;
  registeredCount: number;
}

interface TicketManagerProps {
  eventId: string;
  initialMaxRegistrations: number | null;
  initialRegStart: string;
  initialRegEnd: string;
  initialCategories: TicketCategoryItem[];
}

export function TicketManager({
  eventId,
  initialMaxRegistrations,
  initialRegStart,
  initialRegEnd,
  initialCategories,
}: TicketManagerProps) {
  const [maxRegistrations, setMaxRegistrations] = useState<string>(
    initialMaxRegistrations !== null ? String(initialMaxRegistrations) : ""
  );
  const [regStart, setRegStart] = useState(initialRegStart);
  const [regEnd, setRegEnd] = useState(initialRegEnd);
  const [categories, setCategories] = useState<TicketCategoryItem[]>(
    initialCategories.length > 0
      ? initialCategories
      : [{ name: "General", description: "Free general admission", quantity: 100, registeredCount: 0 }]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function addCategory() {
    setCategories((prev) => [
      ...prev,
      { name: "", description: "", quantity: 50, registeredCount: 0 },
    ]);
  }

  function updateCategory(idx: number, patch: Partial<TicketCategoryItem>) {
    setCategories((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, ...patch } : c))
    );
  }

  function removeCategory(idx: number) {
    const target = categories[idx];
    if (target.registeredCount > 0) {
      setError(`Cannot remove "${target.name}" because it already has registrations.`);
      return;
    }
    setCategories((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave() {
    setError(null);
    setSavedMsg(null);

    if (categories.length === 0) {
      setError("Please add at least one ticket category.");
      return;
    }
    if (categories.some((c) => !c.name.trim() || c.quantity < 1)) {
      setError("Every ticket category needs a name and quantity >= 1.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/tickets`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maxRegistrations: maxRegistrations ? Number(maxRegistrations) : null,
          registrationStart: regStart ? new Date(regStart).toISOString() : null,
          registrationEnd: regEnd ? new Date(regEnd).toISOString() : null,
          categories: categories.map((c, idx) => ({
            id: c.id,
            name: c.name.trim(),
            description: c.description.trim(),
            quantity: Number(c.quantity),
            sortOrder: idx,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save ticket categories.");
        return;
      }

      setCategories(
        data.event.ticketCategories.map((c: TicketCategoryItem) => ({
          id: c.id,
          name: c.name,
          description: c.description ?? "",
          quantity: c.quantity,
          registeredCount: c.registeredCount,
        }))
      );
      setSavedMsg("Ticket categories and capacity settings saved.");
    } catch {
      setError("Network error while saving ticket settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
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

      {/* Event Capacity & Window */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Event Capacity &amp; Registration Window
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Max Total Registrations (optional)
            </label>
            <input
              type="number"
              min={1}
              value={maxRegistrations}
              onChange={(e) => setMaxRegistrations(e.target.value)}
              placeholder="Unlimited (uses sum of tickets)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Registration Opens (optional)
            </label>
            <input
              type="datetime-local"
              value={regStart}
              onChange={(e) => setRegStart(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Registration Closes (optional)
            </label>
            <input
              type="datetime-local"
              value={regEnd}
              onChange={(e) => setRegEnd(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Ticket Categories */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Free Ticket Categories</h2>
            <p className="text-xs text-slate-500">
              All registrations are free. Create tiers like General, Student Pass, or VIP.
            </p>
          </div>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Ticket Tier
          </button>
        </div>

        <div className="space-y-3">
          {categories.map((cat, idx) => (
            <div
              key={cat.id ?? idx}
              className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Ticket className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => updateCategory(idx, { name: e.target.value })}
                    placeholder="e.g. Student Pass"
                    className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={cat.description}
                  onChange={(e) => updateCategory(idx, { description: e.target.value })}
                  placeholder="Valid student ID required"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Seats ({cat.registeredCount} used)
                </label>
                <input
                  type="number"
                  min={Math.max(1, cat.registeredCount)}
                  value={cat.quantity}
                  onChange={(e) =>
                    updateCategory(idx, { quantity: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeCategory(idx)}
                  disabled={cat.registeredCount > 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving..." : "Save Ticket Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
