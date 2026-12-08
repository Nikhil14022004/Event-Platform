import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { computeEventAvailability } from "@/lib/tickets";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      ticketCategories: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (event.organizationId !== organization.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search")?.trim() || "";
  const ticketCategoryId = searchParams.get("ticketCategoryId")?.trim() || "";
  const dateStr = searchParams.get("date")?.trim() || "";

  const where: Prisma.RegistrationWhereInput = {
    eventId: event.id,
    ...(ticketCategoryId ? { ticketCategoryId } : {}),
    ...(search
      ? {
          OR: [
            { participantName: { contains: search, mode: "insensitive" } },
            { participantEmail: { contains: search, mode: "insensitive" } },
            { participantPhone: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  if (dateStr && !Number.isNaN(Date.parse(dateStr))) {
    const start = new Date(`${dateStr}T00:00:00.000Z`);
    const end = new Date(`${dateStr}T23:59:59.999Z`);
    where.createdAt = { gte: start, lte: end };
  }

  const registrations = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategory: { select: { id: true, name: true } },
    },
  });

  const availability = computeEventAvailability(event, event.ticketCategories);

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
