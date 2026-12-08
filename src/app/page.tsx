import Link from "next/link";
import { Calendar, Layout, Users, Ticket, ArrowRight, ShieldCheck } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";

export default async function HomePage() {
  const organization = await getSessionOrganization();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
            <span className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Calendar className="h-5 w-5" />
            </span>
            <span>EventHub</span>
          </Link>

          <nav className="flex items-center gap-3">
            {organization ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-6">
            <ShieldCheck className="h-4 w-4" />
            All-in-One Event &amp; Registration Platform
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 max-w-3xl mx-auto leading-tight">
            Launch stunning event pages and collect registrations in minutes.
          </h1>
          <p className="mt-5 text-lg text-slate-600 max-w-2xl mx-auto">
            Built for organizations, colleges, and communities. Design custom event landing pages,
            configure dynamic registration forms, manage free ticket categories, and export
            attendee data from one clean dashboard.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            {organization ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
              >
                Open {organization.name} Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition shadow-sm"
                >
                  Create Organization Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition"
                >
                  Sign In to Dashboard
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-11 w-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Layout className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">No-Code Landing Builder</h3>
              <p className="mt-2 text-sm text-slate-600">
                Customize sections, themes, speakers, schedules, and FAQs with live preview before
                publishing your public event URL.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Ticket className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">Ticket Categories &amp; Caps</h3>
              <p className="mt-2 text-sm text-slate-600">
                Create multiple free ticket tiers with real-time seat tracking and automatic closure
                when capacity or deadlines are reached.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg text-slate-900">Participant Management</h3>
              <p className="mt-2 text-sm text-slate-600">
                Search, filter by ticket type or date, inspect full dynamic form responses, and
                export attendees to CSV anytime.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
