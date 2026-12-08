import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnedEvent } from "@/lib/event-guard";
import { computeEventAvailability } from "@/lib/tickets";
import { buildRegistrationWhereInput } from "@/lib/participants";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  const ticketCategories = await prisma.ticketCategory.findMany({
    where: { eventId: event.id },
    orderBy: { sortOrder: "asc" },
  });

  const { searchParams } = new URL(req.url);
  const where = buildRegistrationWhereInput(event.id, searchParams);

  const registrations = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategory: { select: { id: true, name: true } },
    },
  });

  const availability = computeEventAvailability(event, ticketCategories);

  // Build registrations-over-time series (bonus)
  const byDayMap = new Map<string, number>();
  for (const reg of registrations) {
    const day = new Date(reg.createdAt).toISOString().split("T")[0];
    byDayMap.set(day, (byDayMap.get(day) ?? 0) + 1);
  }
  const registrationsOverTime = Array.from(byDayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  return NextResponse.json({
    stats: {
      totalRegistrations: availability.totalRegistered,
      seatsRemaining: availability.eventRemainingSeats,
      categories: availability.categories,
      registrationsOverTime,
    },
    registrations,
  });
}
