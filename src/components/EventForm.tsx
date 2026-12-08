"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2, AlertCircle, CheckCircle2, Trash2, ImagePlus } from "lucide-react";

export interface EventFormInitialData {
  id?: string;
  name: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  venue: string;
  organizerDetails: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl: string;
  logoUrl: string;
  promoVideoUrl: string;
  galleryUrls: string[];
}

interface EventFormProps {
  mode: "create" | "edit";
  initialData?: EventFormInitialData;
}

const CATEGORIES = [
  "Tech & Hackathon",
  "Workshop & Seminar",
  "Conference",
  "Cultural & Fest",
  "Sports & Esports",
  "Networking & Meetup",
  "Other",
];

export function EventForm({ mode, initialData }: EventFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [category, setCategory] = useState(initialData?.category ?? CATEGORIES[0]);
  const [date, setDate] = useState(initialData?.date ?? "");
  const [startTime, setStartTime] = useState(initialData?.startTime ?? "10:00");
  const [endTime, setEndTime] = useState(initialData?.endTime ?? "17:00");
  const [eventMode, setEventMode] = useState<"ONLINE" | "OFFLINE" | "HYBRID">(
    initialData?.mode ?? "OFFLINE"
  );
  const [venue, setVenue] = useState(initialData?.venue ?? "");
  const [organizerDetails, setOrganizerDetails] = useState(
    initialData?.organizerDetails ?? ""
  );
  const [contactEmail, setContactEmail] = useState(initialData?.contactEmail ?? "");
  const [contactPhone, setContactPhone] = useState(initialData?.contactPhone ?? "");
  const [bannerUrl, setBannerUrl] = useState(initialData?.bannerUrl ?? "");
  const [logoUrl, setLogoUrl] = useState(initialData?.logoUrl ?? "");
  const [promoVideoUrl, setPromoVideoUrl] = useState(initialData?.promoVideoUrl ?? "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(initialData?.galleryUrls ?? []);

  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function uploadImage(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Image upload failed.");
    }
    return data.url as string;
  }

  async function handleSingleUpload(
    e: ChangeEvent<HTMLInputElement>,
    target: "banner" | "logo"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingField(target);
    try {
      const url = await uploadImage(file);
      if (url) {
        if (target === "banner") setBannerUrl(url);
        else setLogoUrl(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleGalleryUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingField("gallery");
    try {
      const url = await uploadImage(file);
      if (url) setGalleryUrls((prev) => [...prev, url]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 3) {
      setError("Event name must be at least 3 characters.");
      return;
    }
    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters.");
      return;
    }
    if (!date) {
      setError("Please select an event date.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "create" ? "/api/events" : `/api/events/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          category,
          date,
          startTime,
          endTime,
          mode: eventMode,
          venue: venue.trim(),
          organizerDetails: organizerDetails.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
          bannerUrl,
          logoUrl,
          promoVideoUrl: promoVideoUrl.trim(),
          galleryUrls,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save event.");
        return;
      }

      if (mode === "create") {
        router.push(`/dashboard/events/${data.event.id}`);
        router.refresh();
      } else {
        setSuccess("Event details updated successfully.");
        router.refresh();
      }
    } catch {
      setError("Network error while saving event.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!initialData?.id) return;
    if (!confirm("Are you sure you want to delete this event? This cannot be undone.")) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/events/${initialData.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete event.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while deleting event.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Basic Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Basic Event Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Event Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TechFest 2027"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Event Mode <span className="text-red-500">*</span>
            </label>
            <select
              value={eventMode}
              onChange={(e) =>
                setEventMode(e.target.value as "ONLINE" | "OFFLINE" | "HYBRID")
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="OFFLINE">Offline (In-Person)</option>
              <option value="ONLINE">Online (Virtual)</option>
              <option value="HYBRID">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Event Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Start Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                End Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Venue / Location or Meeting Link
            </label>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder={
                eventMode === "ONLINE"
                  ? "e.g. Zoom / Google Meet link (shared on confirmation)"
                  : "e.g. Main Auditorium, IIT Campus, Mumbai"
              }
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your event is about, who should attend, and key highlights..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </div>

      {/* Organizer & Contact */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Organizer &amp; Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Organizer Details
            </label>
            <input
              type="text"
              value={organizerDetails}
              onChange={(e) => setOrganizerDetails(e.target.value)}
              placeholder="e.g. Hosted by Computer Science Society"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="contact@event.com"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Contact Phone
            </label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </div>

      {/* Media */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-900">Event Media</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Event Banner
            </label>
            {bannerUrl && (
              <img
                src={bannerUrl}
                alt="Event banner preview"
                className="mb-3 h-32 w-full rounded-xl object-cover border border-slate-200"
              />
            )}
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
              {uploadingField === "banner" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploadingField === "banner" ? "Uploading..." : "Upload Banner"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleSingleUpload(e, "banner")}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Event Logo
            </label>
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Event logo preview"
                className="mb-3 h-20 w-20 rounded-xl object-cover border border-slate-200"
              />
            )}
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
              {uploadingField === "logo" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>{uploadingField === "logo" ? "Uploading..." : "Upload Logo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => handleSingleUpload(e, "logo")}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Bonus: Gallery & Promo Video */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Promotional Video URL (optional)
            </label>
            <input
              type="url"
              value={promoVideoUrl}
              onChange={(e) => setPromoVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Additional Event Gallery Images (optional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {galleryUrls.map((url, idx) => (
                <div key={idx} className="relative group">
                  <img
                    src={url}
                    alt={`Gallery ${idx + 1}`}
                    className="h-20 w-24 rounded-lg object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
              <label className="cursor-pointer h-20 w-24 rounded-lg border border-dashed border-slate-300 flex flex-col items-center justify-center text-xs text-slate-500 hover:border-indigo-400 hover:text-indigo-600 transition">
                {uploadingField === "gallery" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-5 w-5 mb-1" />
                )}
                <span>Add Image</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {mode === "edit" ? (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting || submitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60 transition cursor-pointer"
          >
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Delete Event
          </button>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={submitting || uploadingField !== null}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting
            ? "Saving..."
            : mode === "create"
              ? "Create Event & Continue"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
