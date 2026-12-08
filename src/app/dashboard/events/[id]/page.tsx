import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/DashboardHeader";
import { EventForm } from "@/components/EventForm";
import { EventWorkspaceNav } from "@/components/EventWorkspaceNav";

export default async function ManageEventPage({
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
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  if (!event || event.organizationId !== organization.id) {
    notFound();
  }

  const formattedDate = new Date(event.date).toISOString().split("T")[0];
  const galleryUrls = Array.isArray(event.galleryUrls)
    ? (event.galleryUrls as string[])
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900">{event.name}</h1>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                {event.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Slug: <span className="font-mono text-slate-700">/event/{event.slug}</span> •{" "}
              {event._count.registrations} confirmed registrations
            </p>
          </div>

          {event.status === "PUBLISHED" && (
            <Link
              href={`/event/${event.slug}`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              View Public Page
              <ExternalLink className="h-4 w-4" />
            </Link>
          )}
        </div>

        <EventWorkspaceNav eventId={event.id} activeTab="details" />

        <EventForm
          mode="edit"
          initialData={{
            id: event.id,
            name: event.name,
            description: event.description,
            category: event.category,
            date: formattedDate,
            startTime: event.startTime,
            endTime: event.endTime,
            mode: event.mode,
            venue: event.venue ?? "",
            organizerDetails: event.organizerDetails ?? "",
            contactEmail: event.contactEmail ?? "",
            contactPhone: event.contactPhone ?? "",
            bannerUrl: event.bannerUrl ?? "",
            logoUrl: event.logoUrl ?? "",
            promoVideoUrl: event.promoVideoUrl ?? "",
            galleryUrls,
          }}
        />
      </main>
    </div>
  );
}
