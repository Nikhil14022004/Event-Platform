import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOwnedEvent } from "@/lib/event-guard";
import { updateEventSchema } from "@/lib/validators/event";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  const fullEvent = await prisma.event.findUnique({
    where: { id: event.id },
    include: {
      ticketCategories: { orderBy: { sortOrder: "asc" } },
      _count: {
        select: { registrations: { where: { status: "CONFIRMED" } } },
      },
    },
  });

  return NextResponse.json({ event: fullEvent });
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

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
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  await prisma.event.delete({ where: { id: event.id } });
  return NextResponse.json({ message: "Event deleted successfully." });
}
