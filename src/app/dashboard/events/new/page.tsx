import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { DashboardHeader } from "@/components/DashboardHeader";
import { EventForm } from "@/components/EventForm";

export default async function NewEventPage() {
  const organization = await getSessionOrganization();
  if (!organization) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Create New Event</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your event details and media. Next, you can customize the landing page,
            registration form, and ticket categories.
          </p>
        </div>

        <EventForm
          mode="create"
          initialData={{
            name: "",
            description: "",
            category: "Tech & Hackathon",
            date: "",
            startTime: "10:00",
            endTime: "17:00",
            mode: "OFFLINE",
            venue: "",
            organizerDetails: organization.name,
            contactEmail: organization.email,
            contactPhone: organization.phone,
            bannerUrl: "",
            logoUrl: "",
            promoVideoUrl: "",
            galleryUrls: [],
          }}
        />
      </main>
    </div>
  );
}
