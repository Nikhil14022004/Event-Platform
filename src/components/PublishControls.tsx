"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  AlertCircle,
  Lock,
  XCircle,
  EyeOff,
} from "lucide-react";

interface PublishControlsProps {
  eventId: string;
  slug: string;
  initialStatus: "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED";
}

export function PublishControls({
  eventId,
  slug,
  initialStatus,
}: PublishControlsProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const publicPath = `/event/${slug}`;

  async function copyLink() {
    const fullUrl = `${window.location.origin}${publicPath}`;
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function updateStatus(nextStatus: "DRAFT" | "PUBLISHED" | "CLOSED" | "CANCELLED") {
    setError(null);
    setLoadingStatus(nextStatus);
    try {
      const res = await fetch(`/api/events/${eventId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update status.");
        return;
      }
      setStatus(data.event.status);
      router.refresh();
    } catch {
      setError("Network error while updating status.");
    } finally {
      setLoadingStatus(null);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Publishing &amp; Public Link</h2>
          <p className="text-xs text-slate-500">
            Control whether your event is live, unpublished, or closed for registrations.
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800 w-fit">
          Status: {status}
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
        <span className="font-mono text-xs sm:text-sm text-slate-700 flex-1 truncate">
          {publicPath}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied!" : "Copy Link"}
          </button>
          {status !== "DRAFT" && (
            <Link
              href={publicPath}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Open Page
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {status !== "PUBLISHED" && (
          <button
            type="button"
            onClick={() => updateStatus("PUBLISHED")}
            disabled={loadingStatus !== null}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {loadingStatus === "PUBLISHED" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Globe className="h-4 w-4" />
            )}
            Publish Event
          </button>
        )}

        {status !== "DRAFT" && (
          <button
            type="button"
            onClick={() => updateStatus("DRAFT")}
            disabled={loadingStatus !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
          >
            {loadingStatus === "DRAFT" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
            Unpublish (Draft)
          </button>
        )}

        {status === "PUBLISHED" && (
          <button
            type="button"
            onClick={() => updateStatus("CLOSED")}
            disabled={loadingStatus !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
          >
            {loadingStatus === "CLOSED" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            Close Registrations
          </button>
        )}

        {status !== "CANCELLED" && (
          <button
            type="button"
            onClick={() => updateStatus("CANCELLED")}
            disabled={loadingStatus !== null}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60 cursor-pointer"
          >
            {loadingStatus === "CANCELLED" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            Cancel Event
          </button>
        )}
      </div>
    </div>
  );
}
