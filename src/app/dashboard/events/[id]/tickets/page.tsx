import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/DashboardHeader";
import { TicketManager } from "@/components/TicketManager";
import { PublishControls } from "@/components/PublishControls";
import { EventWorkspaceNav } from "@/components/EventWorkspaceNav";

function toLocalDatetimeInput(dt: Date | null): string {
  if (!dt) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}

export default async function EventTicketsPage({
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
    include: {
      ticketCategories: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!event || event.organizationId !== organization.id) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {event.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Ticket Categories &amp; Capacity
          </h1>
          <p className="text-sm text-slate-600">
            Configure free ticket tiers, seat quantities, overall event capacity, and
            registration start/end dates.
          </p>
        </div>

        <EventWorkspaceNav eventId={event.id} activeTab="tickets" />

        <PublishControls
          eventId={event.id}
          slug={event.slug}
          initialStatus={event.status}
        />

        <TicketManager
          eventId={event.id}
          initialMaxRegistrations={event.maxRegistrations}
          initialRegStart={toLocalDatetimeInput(event.registrationStart)}
          initialRegEnd={toLocalDatetimeInput(event.registrationEnd)}
          initialCategories={event.ticketCategories.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description ?? "",
            quantity: c.quantity,
            registeredCount: c.registeredCount,
          }))}
        />
      </main>
    </div>
  );
}
