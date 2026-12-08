import Link from "next/link";
import { Calendar, Plus } from "lucide-react";
import { SafeOrganization } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

interface DashboardHeaderProps {
  organization: SafeOrganization;
}

export function DashboardHeader({ organization }: DashboardHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 font-bold text-lg text-slate-900 min-w-0"
        >
          {organization.logoUrl ? (
            <img
              src={organization.logoUrl}
              alt={organization.name}
              className="h-9 w-9 rounded-lg object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <span className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Calendar className="h-5 w-5" />
            </span>
          )}
          <span className="truncate">{organization.name}</span>
        </Link>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/dashboard/events/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Create Event</span>
            <span className="sm:hidden">New</span>
          </Link>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
