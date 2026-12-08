import Link from "next/link";
import { Settings, Layout, FileText, Ticket, Users } from "lucide-react";

type WorkspaceTab = "details" | "landing" | "form" | "tickets" | "participants";

interface EventWorkspaceNavProps {
  eventId: string;
  activeTab: WorkspaceTab;
}

const TABS: Array<{
  id: WorkspaceTab;
  label: string;
  href: (id: string) => string;
  icon: typeof Settings;
}> = [
  { id: "details", label: "Event Details", href: (id) => `/dashboard/events/${id}`, icon: Settings },
  {
    id: "landing",
    label: "Landing Page Builder",
    href: (id) => `/dashboard/events/${id}/landing-builder`,
    icon: Layout,
  },
  {
    id: "form",
    label: "Registration Form",
    href: (id) => `/dashboard/events/${id}/form-builder`,
    icon: FileText,
  },
  {
    id: "tickets",
    label: "Tickets & Publishing",
    href: (id) => `/dashboard/events/${id}/tickets`,
    icon: Ticket,
  },
  {
    id: "participants",
    label: "Participants",
    href: (id) => `/dashboard/events/${id}/participants`,
    icon: Users,
  },
];

export function EventWorkspaceNav({ eventId, activeTab }: EventWorkspaceNavProps) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = tab.id === activeTab;
        return (
          <Link
            key={tab.id}
            href={tab.href(eventId)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm transition ${
              isActive
                ? "bg-indigo-600 font-semibold text-white"
                : "bg-white border border-slate-200 font-medium text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
