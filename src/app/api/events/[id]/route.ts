import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { updateEventSchema } from "@/lib/validators/event";

type RouteContext = { params: Promise<{ id: string }> };

async function getOwnedEvent(eventId: string, organizationId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      ticketCategories: { orderBy: { sortOrder: "asc" } },
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  if (!event) {
    return {
      event: null,
      error: NextResponse.json({ error: "Event not found." }, { status: 404 }),
    };
  }

  if (event.organizationId !== organizationId) {
    return {
      event: null,
      error: NextResponse.json(
        { error: "Forbidden: you do not own this event." },
        { status: 403 }
      ),
    };
  }

  return { event, error: null };
}

export async function GET(_req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const { event, error } = await getOwnedEvent(id, organization.id);
  if (error) return error;

  return NextResponse.json({ event });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const { event, error } = await getOwnedEvent(id, organization.id);
  if (error || !event) return error!;

  try {
    const body = await req.json();
    const parsed = updateEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid update data.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.event.update({
      where: { id: event.id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.date !== undefined && { date: new Date(d.date) }),
        ...(d.startTime !== undefined && { startTime: d.startTime }),
        ...(d.endTime !== undefined && { endTime: d.endTime }),
        ...(d.mode !== undefined && { mode: d.mode }),
        ...(d.venue !== undefined && { venue: d.venue }),
        ...(d.organizerDetails !== undefined && { organizerDetails: d.organizerDetails }),
        ...(d.contactEmail !== undefined && { contactEmail: d.contactEmail }),
        ...(d.contactPhone !== undefined && { contactPhone: d.contactPhone }),
        ...(d.bannerUrl !== undefined && { bannerUrl: d.bannerUrl }),
        ...(d.logoUrl !== undefined && { logoUrl: d.logoUrl }),
        ...(d.galleryUrls !== undefined && {
          galleryUrls: d.galleryUrls as Prisma.InputJsonValue,
        }),
        ...(d.promoVideoUrl !== undefined && { promoVideoUrl: d.promoVideoUrl }),
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json(
      { error: "Failed to update event." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const { event, error } = await getOwnedEvent(id, organization.id);
  if (error || !event) return error!;

  await prisma.event.delete({ where: { id: event.id } });
  return NextResponse.json({ message: "Event deleted successfully." });
}
