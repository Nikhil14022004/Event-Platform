import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/DashboardHeader";
import { ParticipantsDashboard } from "@/components/ParticipantsDashboard";
import { EventWorkspaceNav } from "@/components/EventWorkspaceNav";

export default async function EventParticipantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const organization = await getSessionOrganization();
  if (!organization) {
    redirect("/login");
  }

  const { id } = await params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, name: true, organizationId: true },
  });

  if (!event || event.organizationId !== organization.id) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {event.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Event Management &amp; Participants
          </h1>
          <p className="text-sm text-slate-600">
            Track registration stats, search and filter attendees, inspect full responses, and
            export to CSV.
          </p>
        </div>

        <EventWorkspaceNav eventId={event.id} activeTab="participants" />

        <ParticipantsDashboard eventId={event.id} />
      </main>
    </div>
  );
}
