import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { createEventSchema, generateUniqueSlug } from "@/lib/validators/event";
import {
  createDefaultFormSchema,
  createDefaultLandingPageConfig,
} from "@/types/event";

export async function GET() {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const events = await prisma.event.findMany({
    where: { organizationId: organization.id },
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
      },
      _count: {
        select: {
          registrations: { where: { status: "CONFIRMED" } },
        },
      },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid event data.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = await generateUniqueSlug(data.name);

    const defaultLanding = createDefaultLandingPageConfig({
      name: data.name,
      description: data.description,
      venue: data.venue,
      contactEmail: data.contactEmail || organization.email,
      contactPhone: data.contactPhone || organization.phone,
    });

    const defaultForm = createDefaultFormSchema();

    const event = await prisma.event.create({
      data: {
        organizationId: organization.id,
        slug,
        name: data.name,
        description: data.description,
        category: data.category,
        date: new Date(data.date),
        startTime: data.startTime,
        endTime: data.endTime,
        mode: data.mode,
        venue: data.venue,
        organizerDetails: data.organizerDetails || organization.name,
        contactEmail: data.contactEmail || organization.email,
        contactPhone: data.contactPhone || organization.phone,
        bannerUrl: data.bannerUrl,
        logoUrl: data.logoUrl,
        galleryUrls: data.galleryUrls
          ? (data.galleryUrls as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        promoVideoUrl: data.promoVideoUrl,
        landingPageConfig: defaultLanding as unknown as Prisma.InputJsonValue,
        formSchema: defaultForm as unknown as Prisma.InputJsonValue,
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    console.error("Create event error:", error);
    return NextResponse.json(
      { error: "Failed to create event. Please try again." },
      { status: 500 }
    );
  }
}
