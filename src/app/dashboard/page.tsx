import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  CalendarCheck,
  Users,
  Plus,
  Clock,
  MapPin,
  Globe,
  ArrowUpRight,
  Inbox,
} from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { getOrganizationDashboardData } from "@/lib/dashboard";
import { DashboardHeader } from "@/components/DashboardHeader";

const STATUS_BADGE: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700 border-slate-200",
  PUBLISHED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-amber-50 text-amber-700 border-amber-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const organization = await getSessionOrganization();
  if (!organization) {
    redirect("/login");
  }

  const { stats, upcomingEvents, pastEvents, recentRegistrations } =
    await getOrganizationDashboardData(organization.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Top Welcome & Quick Action */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {organization.name} Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage your events, customize landing pages, and track participant registrations.
            </p>
          </div>
          <Link
            href="/dashboard/events/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition shadow-sm shrink-0"
          >
            <Plus className="h-4 w-4" />
            Create New Event
          </Link>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Events Created</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalEvents}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Active Events</p>
              <p className="text-2xl font-bold text-slate-900">{stats.activeEvents}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Registrations</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalRegistrations}</p>
            </div>
          </div>
        </section>

        {/* Upcoming Events */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Upcoming Events ({upcomingEvents.length})
            </h2>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
              <Calendar className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-900">No upcoming events yet</h3>
              <p className="mt-1 text-sm text-slate-500">
                Create your first event to build a landing page and start collecting registrations.
              </p>
              <Link
                href="/dashboard/events/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition"
              >
                <Plus className="h-4 w-4" />
                Create Event
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                        {ev.category}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE[ev.status] ?? STATUS_BADGE.DRAFT
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">{ev.name}</h3>
                    <div className="mt-2.5 space-y-1 text-sm text-slate-600">
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                        {formatDate(ev.date)} • {ev.startTime} – {ev.endTime}
                      </p>
                      <p className="flex items-center gap-2">
                        {ev.mode === "ONLINE" ? (
                          <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                        ) : (
                          <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                        )}
                        <span className="truncate">
                          {ev.mode} {ev.venue ? `• ${ev.venue}` : ""}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {ev._count.registrations} registered
                    </span>
                    <div className="flex items-center gap-3">
                      {ev.status === "PUBLISHED" && (
                        <Link
                          href={`/event/${ev.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-indigo-600 font-medium"
                        >
                          Public Page
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="font-semibold text-indigo-600 hover:text-indigo-700"
                      >
                        Manage →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Past Events */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Past Events ({pastEvents.length})
          </h2>

          {pastEvents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500 text-center">
              No past events yet.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{ev.name}</h3>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                          STATUS_BADGE[ev.status] ?? STATUS_BADGE.DRAFT
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatDate(ev.date)} • {ev._count.registrations} registrations
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/events/${ev.id}`}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View Details →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Registrations */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Registrations</h2>

          {recentRegistrations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
              <Inbox className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">No registrations yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Once participants register for your published events, they will appear here.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Participant</th>
                    <th className="py-3 px-4 font-semibold">Event</th>
                    <th className="py-3 px-4 font-semibold">Ticket</th>
                    <th className="py-3 px-4 font-semibold">Reg. ID</th>
                    <th className="py-3 px-4 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentRegistrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{reg.participantName}</p>
                        <p className="text-xs text-slate-500">{reg.participantEmail}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/dashboard/events/${reg.event.id}`}
                          className="text-indigo-600 hover:underline font-medium"
                        >
                          {reg.event.name}
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {reg.ticketCategory.name}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">
                        {reg.registrationCode}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {formatDate(reg.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
