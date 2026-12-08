import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSessionOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardHeader } from "@/components/DashboardHeader";
import { LandingPageBuilder } from "@/components/LandingPageBuilder";
import { EventWorkspaceNav } from "@/components/EventWorkspaceNav";
import { createDefaultLandingPageConfig, LandingPageConfig } from "@/types/event";

export default async function EventLandingBuilderPage({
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
  });

  if (!event || event.organizationId !== organization.id) {
    notFound();
  }

  const initialConfig =
    (event.landingPageConfig as unknown as LandingPageConfig | null) ??
    createDefaultLandingPageConfig({
      name: event.name,
      description: event.description,
      venue: event.venue,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader organization={organization} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <Link
            href={`/dashboard/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {event.name}
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Landing Page Builder
          </h1>
          <p className="text-sm text-slate-600">
            Customize templates, theme colors, hero banner, and reorderable sections with live
            preview.
          </p>
        </div>

        <EventWorkspaceNav eventId={event.id} activeTab="landing" />

        <LandingPageBuilder
          eventId={event.id}
          eventMeta={{
            name: event.name,
            category: event.category,
            date: event.date.toISOString(),
            startTime: event.startTime,
            endTime: event.endTime,
            mode: event.mode,
            venue: event.venue,
            bannerUrl: event.bannerUrl,
            logoUrl: event.logoUrl,
            organizationName: organization.name,
          }}
          initialConfig={initialConfig}
        />
      </main>
    </div>
  );
}
