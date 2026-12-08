"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { FormField, FormFieldType } from "@/types/event";

interface FormBuilderProps {
  eventId: string;
  initialFields: FormField[];
}

const FIELD_TYPES: Array<{ value: FormFieldType; label: string }> = [
  { value: "short_text", label: "Short Text" },
  { value: "long_text", label: "Long Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio Buttons" },
  { value: "checkbox", label: "Checkboxes" },
  { value: "date", label: "Date" },
  { value: "file", label: "File Upload (Bonus)" },
];

const PRESET_FIELDS: Array<{ label: string; name: string; type: FormFieldType; options?: string[] }> = [
  { label: "College / University", name: "college", type: "short_text" },
  { label: "Course / Branch", name: "course", type: "short_text" },
  {
    label: "Year of Study",
    name: "yearOfStudy",
    type: "dropdown",
    options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"],
  },
  { label: "Company", name: "company", type: "short_text" },
  { label: "Designation", name: "designation", type: "short_text" },
  { label: "Age", name: "age", type: "number" },
  {
    label: "Gender",
    name: "gender",
    type: "radio",
    options: ["Male", "Female", "Non-binary", "Prefer not to say"],
  },
  { label: "Address", name: "address", type: "long_text" },
];

function toFieldName(label: string) {
  const clean = label
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "_");
  return clean || `field_${Date.now()}`;
}

export function FormBuilder({ eventId, initialFields }: FormBuilderProps) {
  const [fields, setFields] = useState<FormField[]>(
    [...initialFields].sort((a, b) => a.order - b.order)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  function addCustomField(type: FormFieldType = "short_text") {
    const id = `field-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newField: FormField = {
      id,
      label: "New Field",
      name: `custom_${Date.now()}`,
      type,
      required: false,
      placeholder: "",
      options: ["dropdown", "radio", "checkbox"].includes(type)
        ? ["Option 1", "Option 2"]
        : undefined,
      order: fields.length,
    };
    setFields((prev) => [...prev, newField]);
  }

  function addPreset(preset: (typeof PRESET_FIELDS)[number]) {
    if (fields.some((f) => f.name === preset.name)) {
      setError(`"${preset.label}" is already in your form.`);
      return;
    }
    setError(null);
    const newField: FormField = {
      id: `field-${preset.name}-${Date.now()}`,
      label: preset.label,
      name: preset.name,
      type: preset.type,
      required: false,
      placeholder: `Enter ${preset.label.toLowerCase()}`,
      options: preset.options,
      order: fields.length,
    };
    setFields((prev) => [...prev, newField]);
  }

  function updateField(id: string, patch: Partial<FormField>) {
    setFields((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const updated = { ...f, ...patch };
        if (
          patch.type &&
          ["dropdown", "radio", "checkbox"].includes(patch.type) &&
          (!updated.options || updated.options.length === 0)
        ) {
          updated.options = ["Option 1", "Option 2"];
        }
        return updated;
      })
    );
  }

  function removeField(id: string) {
    setFields((prev) =>
      prev.filter((f) => f.id !== id).map((f, idx) => ({ ...f, order: idx }))
    );
  }

  function moveField(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const copy = [...fields];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setFields(copy.map((f, i) => ({ ...f, order: i })));
  }

  async function handleSave() {
    setError(null);
    setSavedMsg(null);
    if (fields.length === 0) {
      setError("Your registration form must have at least one field.");
      return;
    }

    const normalized = fields.map((f, idx) => ({
      ...f,
      name: f.name || toFieldName(f.label),
      order: idx,
    }));

    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}/form`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formSchema: normalized }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save form.");
        return;
      }
      setSavedMsg("Registration form saved! It will appear automatically on your public page.");
    } catch {
      setError("Network error while saving form.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => addCustomField("short_text")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Custom Field
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Form"}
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

      {/* Quick Add Presets */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
          Quick-Add Participant Fields
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_FIELDS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => addPreset(preset)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Field Editor */}
        <div className="lg:col-span-7 space-y-3">
          {fields.map((field, idx) => (
            <div
              key={field.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-400">
                  Field #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveField(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveField(idx, 1)}
                    disabled={idx === fields.length - 1}
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeField(field.id)}
                    className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Field Label
                  </label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(field.id, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Field Type
                  </label>
                  <select
                    value={field.type}
                    onChange={(e) =>
                      updateField(field.id, { type: e.target.value as FormFieldType })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={field.placeholder ?? ""}
                  onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                  placeholder="Placeholder text (optional)"
                  className="flex-1 min-w-[180px] rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />

                <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(field.id, { required: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Required
                </label>
              </div>

              {/* Options for dropdown / radio / checkbox */}
              {["dropdown", "radio", "checkbox"].includes(field.type) && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <label className="block text-xs font-semibold text-slate-600">
                    Options
                  </label>
                  {(field.options ?? []).map((opt, optIdx) => (
                    <div key={optIdx} className="flex gap-2">
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const next = [...(field.options ?? [])];
                          next[optIdx] = e.target.value;
                          updateField(field.id, { options: next });
                        }}
                        className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = (field.options ?? []).filter((_, i) => i !== optIdx);
                          updateField(field.id, { options: next });
                        }}
                        className="text-red-500 text-xs px-2 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateField(field.id, {
                        options: [...(field.options ?? []), `Option ${(field.options?.length ?? 0) + 1}`],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Option
                  </button>
                </div>
              )}

              {/* Bonus validation rules */}
              {(field.type === "short_text" || field.type === "long_text") && (
                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Min Length</label>
                    <input
                      type="number"
                      min={0}
                      value={field.validation?.minLength ?? ""}
                      onChange={(e) =>
                        updateField(field.id, {
                          validation: {
                            ...field.validation,
                            minLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Max Length</label>
                    <input
                      type="number"
                      min={1}
                      value={field.validation?.maxLength ?? ""}
                      onChange={(e) =>
                        updateField(field.id, {
                          validation: {
                            ...field.validation,
                            maxLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
              )}

              {field.type === "number" && (
                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Min Value</label>
                    <input
                      type="number"
                      value={field.validation?.min ?? ""}
                      onChange={(e) =>
                        updateField(field.id, {
                          validation: {
                            ...field.validation,
                            min: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Max Value</label>
                    <input
                      type="number"
                      value={field.validation?.max ?? ""}
                      onChange={(e) =>
                        updateField(field.id, {
                          validation: {
                            ...field.validation,
                            max: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded border border-slate-300 px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Live Form Preview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm sticky top-20">
          <h3 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">
            Live Registration Form Preview
          </h3>
          <div className="space-y-4">
            {fields.map((field) => (
              <div key={field.id}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>

                {field.type === "long_text" ? (
                  <textarea
                    disabled
                    rows={2}
                    placeholder={field.placeholder}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                ) : field.type === "dropdown" ? (
                  <select
                    disabled
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <option>Select an option...</option>
                    {(field.options ?? []).map((o, i) => (
                      <option key={i}>{o}</option>
                    ))}
                  </select>
                ) : field.type === "radio" ? (
                  <div className="space-y-1">
                    {(field.options ?? []).map((o, i) => (
                      <label key={i} className="flex items-center gap-2 text-xs text-slate-600">
                        <input type="radio" disabled name={field.id} />
                        {o}
                      </label>
                    ))}
                  </div>
                ) : field.type === "checkbox" ? (
                  <div className="space-y-1">
                    {(field.options ?? []).map((o, i) => (
                      <label key={i} className="flex items-center gap-2 text-xs text-slate-600">
                        <input type="checkbox" disabled />
                        {o}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    type={field.type === "file" ? "file" : field.type === "date" ? "date" : "text"}
                    disabled
                    placeholder={field.placeholder}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
