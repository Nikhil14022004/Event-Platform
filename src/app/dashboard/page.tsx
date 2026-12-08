import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Building2, Mail, Phone } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";

export default async function DashboardPage() {
  const organization = await getSessionOrganization();

  if (!organization) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-lg text-slate-900">
            {organization.logoUrl ? (
              <img
                src={organization.logoUrl}
                alt={organization.name}
                className="h-9 w-9 rounded-lg object-cover border border-slate-200"
              />
            ) : (
              <span className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <Calendar className="h-5 w-5" />
              </span>
            )}
            <span>{organization.name}</span>
          </Link>

          <LogoutButton />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {organization.logoUrl ? (
              <img
                src={organization.logoUrl}
                alt={organization.name}
                className="h-16 w-16 rounded-xl object-cover border border-slate-200"
              />
            ) : (
              <div className="h-16 w-16 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Building2 className="h-8 w-8" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Welcome, {organization.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {organization.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-slate-400" />
                  {organization.phone}
                </span>
              </div>
              {organization.description && (
                <p className="mt-2 text-sm text-slate-600">{organization.description}</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
