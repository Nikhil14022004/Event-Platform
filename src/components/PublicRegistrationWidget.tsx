"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Ticket, Loader2, AlertCircle, Lock } from "lucide-react";
import { FormField } from "@/types/event";
import { validateFormAnswers } from "@/lib/validators/form";

interface PublicTicket {
  id: string;
  name: string;
  description: string | null;
  remainingSeats: number;
  isSoldOut: boolean;
}

interface PublicRegistrationWidgetProps {
  slug: string;
  primaryColor: string;
  isOpen: boolean;
  closedReason: string | null;
  categories: PublicTicket[];
  formFields: FormField[];
}

export function PublicRegistrationWidget({
  slug,
  primaryColor,
  isOpen,
  closedReason,
  categories,
  formFields,
}: PublicRegistrationWidgetProps) {
  const router = useRouter();
  const firstAvailable = categories.find((c) => !c.isSoldOut)?.id ?? "";
  const [selectedTicketId, setSelectedTicketId] = useState(firstAvailable);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sortedFields = [...formFields].sort((a, b) => a.order - b.order);

  function updateAnswer(name: string, value: unknown) {
    setAnswers((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  }

  function toggleCheckbox(name: string, option: string) {
    const current = Array.isArray(answers[name]) ? (answers[name] as string[]) : [];
    const next = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    updateAnswer(name, next);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!selectedTicketId) {
      setError("Please select a ticket category.");
      return;
    }

    const clientErrors = validateFormAnswers(sortedFields, answers);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setError("Please fix the highlighted fields below.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCategoryId: selectedTicketId,
          formData: answers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setError(data.error || "Registration failed.");
        return;
      }

      router.push(`/event/${slug}/confirmation/${data.registration.registrationCode}`);
    } catch {
      setError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm sticky top-6 space-y-5">
      <div className="flex items-center gap-2">
        <Ticket className="h-5 w-5" style={{ color: primaryColor }} />
        <h2 className="text-lg font-bold text-slate-900">Register for Event</h2>
      </div>

      {/* Ticket Categories List */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Select Free Ticket
        </p>
        {categories.map((cat) => (
          <label
            key={cat.id}
            className={`block rounded-xl border p-3 cursor-pointer transition ${
              cat.isSoldOut
                ? "border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed"
                : selectedTicketId === cat.id
                  ? "border-indigo-600 bg-indigo-50/40"
                  : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="ticketCategory"
                  value={cat.id}
                  disabled={!isOpen || cat.isSoldOut}
                  checked={selectedTicketId === cat.id}
                  onChange={() => setSelectedTicketId(cat.id)}
                />
                <span className="font-semibold text-sm text-slate-900">{cat.name}</span>
              </div>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  cat.isSoldOut
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {cat.isSoldOut ? "Sold Out" : `${cat.remainingSeats} left`}
              </span>
            </div>
            {cat.description && (
              <p className="text-xs text-slate-500 mt-1 pl-6">{cat.description}</p>
            )}
          </label>
        ))}
      </div>

      {!isOpen ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 flex items-start gap-2.5">
          <Lock className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{closedReason || "Registrations are currently closed."}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-slate-100">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {sortedFields.map((field) => (
            <div key={field.id}>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {field.label}
                {field.required && <span className="text-red-500 ml-0.5">*</span>}
              </label>

              {field.type === "long_text" ? (
                <textarea
                  rows={3}
                  value={(answers[field.name] as string) ?? ""}
                  onChange={(e) => updateAnswer(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              ) : field.type === "dropdown" ? (
                <select
                  value={(answers[field.name] as string) ?? ""}
                  onChange={(e) => updateAnswer(field.name, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Select...</option>
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.type === "radio" ? (
                <div className="space-y-1.5">
                  {(field.options ?? []).map((opt) => (
                    <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="radio"
                        name={field.name}
                        value={opt}
                        checked={answers[field.name] === opt}
                        onChange={() => updateAnswer(field.name, opt)}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              ) : field.type === "checkbox" ? (
                <div className="space-y-1.5">
                  {(field.options ?? []).map((opt) => {
                    const selected = Array.isArray(answers[field.name])
                      ? (answers[field.name] as string[]).includes(opt)
                      : false;
                    return (
                      <label key={opt} className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleCheckbox(field.name, opt)}
                        />
                        {opt}
                      </label>
                    );
                  })}
                </div>
              ) : (
                <input
                  type={
                    field.type === "email"
                      ? "email"
                      : field.type === "number"
                        ? "number"
                        : field.type === "date"
                          ? "date"
                          : "text"
                  }
                  value={(answers[field.name] as string) ?? ""}
                  onChange={(e) => updateAnswer(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              )}

              {fieldErrors[field.name] && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors[field.name]}</p>
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={submitting}
            style={{ backgroundColor: primaryColor }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 transition cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? "Completing Registration..." : "Complete Free Registration"}
          </button>
        </form>
      )}
    </div>
  );
}
