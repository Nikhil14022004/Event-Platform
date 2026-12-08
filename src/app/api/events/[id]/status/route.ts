import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOwnedEvent } from "@/lib/event-guard";

type RouteContext = { params: Promise<{ id: string }> };

const statusSchema = z.object({
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED", "CANCELLED"]),
});

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  const ticketCount = await prisma.ticketCategory.count({
    where: { eventId: event.id },
  });

  try {
    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event status." }, { status: 400 });
    }

    const nextStatus = parsed.data.status;

    if (nextStatus === "PUBLISHED" && ticketCount === 0) {
      return NextResponse.json(
        { error: "Please add at least one ticket category before publishing." },
        { status: 400 }
      );
    }

    const updated = await prisma.event.update({
      where: { id: event.id },
      data: {
        status: nextStatus,
        ...(nextStatus === "PUBLISHED" && !event.publishedAt
          ? { publishedAt: new Date() }
          : {}),
      },
      select: {
        id: true,
        slug: true,
        status: true,
        publishedAt: true,
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Update status error:", err);
    return NextResponse.json({ error: "Failed to update event status." }, { status: 500 });
  }
}
