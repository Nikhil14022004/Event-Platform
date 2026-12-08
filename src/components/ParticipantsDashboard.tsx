"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Download,
  Users,
  Ticket,
  Eye,
  X,
  Loader2,
  Inbox,
} from "lucide-react";

interface CategoryStat {
  id: string;
  name: string;
  quantity: number;
  registeredCount: number;
  remainingSeats: number;
}

interface RegistrationRow {
  id: string;
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  participantPhone: string | null;
  formData: Record<string, unknown>;
  status: string;
  createdAt: string;
  ticketCategory: { id: string; name: string };
}

interface ParticipantsDashboardProps {
  eventId: string;
}

export function ParticipantsDashboard({ eventId }: ParticipantsDashboardProps) {
  const [search, setSearch] = useState("");
  const [ticketCategoryId, setTicketCategoryId] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalRegistrations: number;
    seatsRemaining: number;
    categories: CategoryStat[];
    registrationsOverTime: Array<{ date: string; count: number }>;
  } | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [selectedParticipant, setSelectedParticipant] =
    useState<RegistrationRow | null>(null);

  const fetchParticipants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (ticketCategoryId) params.set("ticketCategoryId", ticketCategoryId);
      if (dateFilter) params.set("date", dateFilter);

      const res = await fetch(
        `/api/events/${eventId}/participants?${params.toString()}`
      );
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
        setRegistrations(data.registrations);
      }
    } finally {
      setLoading(false);
    }
  }, [eventId, search, ticketCategoryId, dateFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchParticipants();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchParticipants]);

  function getExportUrl() {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (ticketCategoryId) params.set("ticketCategoryId", ticketCategoryId);
    if (dateFilter) params.set("date", dateFilter);
    return `/api/events/${eventId}/participants/export?${params.toString()}`;
  }

  const maxChartCount = Math.max(
    1,
    ...(stats?.registrationsOverTime.map((d) => d.count) ?? [1])
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Registrations</p>
            <p className="text-2xl font-bold text-slate-900">
              {stats?.totalRegistrations ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Seats Remaining</p>
            <p className="text-2xl font-bold text-slate-900">
              {stats?.seatsRemaining ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500 mb-2">By Ticket Category</p>
          <div className="space-y-1.5">
            {(stats?.categories ?? []).map((cat) => (
              <div key={cat.id} className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 truncate">{cat.name}</span>
                <span className="font-semibold text-slate-900">
                  {cat.registeredCount} / {cat.quantity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bonus: Registrations Over Time Chart */}
      {stats && stats.registrationsOverTime.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">
            Registrations Over Time
          </h3>
          <div className="flex items-end gap-3 h-32 pt-4">
            {stats.registrationsOverTime.map((pt) => (
              <div key={pt.date} className="flex-1 flex flex-col items-center gap-1 min-w-[40px]">
                <span className="text-xs font-semibold text-indigo-700">{pt.count}</span>
                <div
                  className="w-full max-w-[44px] rounded-t-lg bg-indigo-500 transition-all"
                  style={{
                    height: `${Math.max(12, (pt.count / maxChartCount) * 80)}px`,
                  }}
                />
                <span className="text-[10px] text-slate-500">{pt.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search, Filter & Export Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <select
          value={ticketCategoryId}
          onChange={(e) => setTicketCategoryId(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All Ticket Categories</option>
          {(stats?.categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <a
          href={getExportUrl()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition shrink-0"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </a>
      </div>

      {/* Participants Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading participants...
          </div>
        ) : registrations.length === 0 ? (
          <div className="p-10 text-center">
            <Inbox className="h-9 w-9 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-700">No matching participants found</p>
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Reg. ID</th>
                <th className="py-3 px-4 font-semibold">Participant</th>
                <th className="py-3 px-4 font-semibold">Phone</th>
                <th className="py-3 px-4 font-semibold">Ticket</th>
                <th className="py-3 px-4 font-semibold">Registered On</th>
                <th className="py-3 px-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">
                    {reg.registrationCode}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{reg.participantName}</p>
                    <p className="text-xs text-slate-500">{reg.participantEmail}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {reg.participantPhone || "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {reg.ticketCategory.name}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {new Date(reg.createdAt).toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedParticipant(reg)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedParticipant.participantName}
                </h3>
                <p className="text-xs font-mono text-slate-500">
                  {selectedParticipant.registrationCode} •{" "}
                  {selectedParticipant.ticketCategory.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedParticipant(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {Object.entries(selectedParticipant.formData ?? {}).map(([key, val]) => (
                <div key={key} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {key}
                  </p>
                  <p className="text-sm text-slate-900 mt-0.5">
                    {Array.isArray(val) ? val.join(", ") : String(val ?? "—")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
