import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { computeEventAvailability } from "@/lib/tickets";
import { LandingPageRenderer } from "@/components/LandingPageRenderer";
import { PublicRegistrationWidget } from "@/components/PublicRegistrationWidget";
import {
  createDefaultFormSchema,
  createDefaultLandingPageConfig,
  FormField,
  LandingPageConfig,
} from "@/types/event";

export const dynamic = "force-dynamic";

export default async function PublicEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organization: {
        select: { name: true, logoUrl: true, isActive: true },
      },
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (
    !event ||
    event.status === "DRAFT" ||
    event.isTakenDown ||
    !event.organization.isActive
  ) {
    notFound();
  }

  const landingConfig =
    (event.landingPageConfig as unknown as LandingPageConfig | null) ??
    createDefaultLandingPageConfig({
      name: event.name,
      description: event.description,
      venue: event.venue,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
    });

  const formFields =
    (event.formSchema as unknown as FormField[] | null) ?? createDefaultFormSchema();

  const availability = computeEventAvailability(event, event.ticketCategories);

  return (
    <LandingPageRenderer
      event={{
        name: event.name,
        category: event.category,
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        mode: event.mode,
        venue: event.venue,
        bannerUrl: event.bannerUrl,
        logoUrl: event.logoUrl,
        organizationName: event.organization.name,
      }}
      config={landingConfig}
      registrationSlot={
        <PublicRegistrationWidget
          slug={event.slug}
          primaryColor={landingConfig.theme.primaryColor}
          isOpen={availability.isOpen}
          closedReason={availability.closedReason}
          categories={availability.categories}
          formFields={formFields}
        />
      }
    />
  );
}
