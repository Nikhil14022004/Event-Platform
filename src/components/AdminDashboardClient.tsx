"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Calendar, Users, LogOut, ShieldAlert, CheckCircle2 } from "lucide-react";

interface OrgRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  _count: { events: number };
}

interface EventRow {
  id: string;
  name: string;
  slug: string;
  status: string;
  isTakenDown: boolean;
  organization: { name: string; email: string };
  _count: { registrations: number };
}

interface AdminDashboardClientProps {
  adminName: string;
  stats: {
    totalOrganizations: number;
    totalEvents: number;
    totalRegistrations: number;
  };
  initialOrgs: OrgRow[];
  initialEvents: EventRow[];
}

export function AdminDashboardClient({
  adminName,
  stats,
  initialOrgs,
  initialEvents,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [orgs, setOrgs] = useState(initialOrgs);
  const [events, setEvents] = useState(initialEvents);

  async function toggleOrg(id: string, nextActive: boolean) {
    const res = await fetch(`/api/admin/organizations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActive }),
    });
    if (res.ok) {
      setOrgs((prev) =>
        prev.map((o) => (o.id === id ? { ...o, isActive: nextActive } : o))
      );
    }
  }

  async function toggleEvent(id: string, nextTakenDown: boolean) {
    const res = await fetch(`/api/admin/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTakenDown: nextTakenDown }),
    });
    if (res.ok) {
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? { ...e, isTakenDown: nextTakenDown } : e))
      );
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="font-bold text-lg">EventHub Platform Admin ({adminName})</div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Platform Stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <Building2 className="h-8 w-8 text-indigo-600" />
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Organizations</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalOrganizations}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <Calendar className="h-8 w-8 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Events</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalEvents}</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
            <Users className="h-8 w-8 text-amber-600" />
            <div>
              <p className="text-xs text-slate-500 font-medium">Total Registrations</p>
              <p className="text-2xl font-bold text-slate-900">{stats.totalRegistrations}</p>
            </div>
          </div>
        </section>

        {/* Organizations Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-slate-900">Organizations</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Organization</th>
                <th className="py-3 px-4 font-semibold">Phone</th>
                <th className="py-3 px-4 font-semibold">Events</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orgs.map((org) => (
                <tr key={org.id}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{org.name}</p>
                    <p className="text-xs text-slate-500">{org.email}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{org.phone}</td>
                  <td className="py-3 px-4 text-xs font-semibold">{org._count.events}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        org.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {org.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => toggleOrg(org.id, !org.isActive)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                        org.isActive
                          ? "bg-red-50 text-red-700 hover:bg-red-100"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      {org.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Events Moderation Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-slate-900">All Events Moderation</h2>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Event</th>
                <th className="py-3 px-4 font-semibold">Organization</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Registrations</th>
                <th className="py-3 px-4 font-semibold text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{ev.name}</p>
                    <p className="text-xs font-mono text-slate-500">/event/{ev.slug}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{ev.organization.name}</td>
                  <td className="py-3 px-4">
                    {ev.isTakenDown ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Taken Down
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {ev.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold">{ev._count.registrations}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => toggleEvent(ev.id, !ev.isTakenDown)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer ${
                        ev.isTakenDown
                          ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          : "bg-red-50 text-red-700 hover:bg-red-100"
                      }`}
                    >
                      {ev.isTakenDown ? "Restore Event" : "Take Down"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}
