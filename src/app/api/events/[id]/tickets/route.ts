import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";

type RouteContext = { params: Promise<{ id: string }> };

const ticketCategoryInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Ticket name is required").max(80),
  description: z
    .string()
    .trim()
    .max(300)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(100000),
  sortOrder: z.number().int().min(0).default(0),
});

const updateTicketsPayloadSchema = z.object({
  maxRegistrations: z
    .number()
    .int()
    .min(1, "Max registrations must be at least 1")
    .nullable()
    .optional(),
  registrationStart: z.string().nullable().optional(),
  registrationEnd: z.string().nullable().optional(),
  categories: z
    .array(ticketCategoryInputSchema)
    .min(1, "At least one ticket category is required"),
});

export async function GET(_req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: {
      id: true,
      organizationId: true,
      maxRegistrations: true,
      registrationStart: true,
      registrationEnd: true,
      ticketCategories: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (event.organizationId !== organization.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({ event });
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    include: { ticketCategories: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (event.organizationId !== organization.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = updateTicketsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid ticket configuration.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { maxRegistrations, registrationStart, registrationEnd, categories } = parsed.data;

    const startDt = registrationStart ? new Date(registrationStart) : null;
    const endDt = registrationEnd ? new Date(registrationEnd) : null;

    if (startDt && Number.isNaN(startDt.getTime())) {
      return NextResponse.json({ error: "Invalid registration start date." }, { status: 400 });
    }
    if (endDt && Number.isNaN(endDt.getTime())) {
      return NextResponse.json({ error: "Invalid registration end date." }, { status: 400 });
    }
    if (startDt && endDt && endDt <= startDt) {
      return NextResponse.json(
        { error: "Registration end date must be after start date." },
        { status: 400 }
      );
    }

    const existingMap = new Map(event.ticketCategories.map((c) => [c.id, c]));
    const incomingIds = new Set(
      categories.map((c) => c.id).filter((cid): cid is string => Boolean(cid))
    );

    // Ensure no category with existing registrations is deleted or reduced below registeredCount
    for (const existing of event.ticketCategories) {
      if (!incomingIds.has(existing.id) && existing.registeredCount > 0) {
        return NextResponse.json(
          {
            error: `Cannot delete "${existing.name}" because it already has ${existing.registeredCount} registrations.`,
          },
          { status: 400 }
        );
      }
    }

    for (const cat of categories) {
      if (cat.id && existingMap.has(cat.id)) {
        const existing = existingMap.get(cat.id)!;
        if (cat.quantity < existing.registeredCount) {
          return NextResponse.json(
            {
              error: `"${cat.name}" quantity cannot be less than existing registrations (${existing.registeredCount}).`,
            },
            { status: 400 }
          );
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Delete removed categories
      const toDeleteIds = event.ticketCategories
        .filter((c) => !incomingIds.has(c.id))
        .map((c) => c.id);

      if (toDeleteIds.length > 0) {
        await tx.ticketCategory.deleteMany({
          where: { id: { in: toDeleteIds }, eventId: event.id },
        });
      }

      // Upsert incoming categories
      for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        if (cat.id && existingMap.has(cat.id)) {
          await tx.ticketCategory.update({
            where: { id: cat.id },
            data: {
              name: cat.name,
              description: cat.description ?? null,
              quantity: cat.quantity,
              sortOrder: i,
            },
          });
        } else {
          await tx.ticketCategory.create({
            data: {
              eventId: event.id,
              name: cat.name,
              description: cat.description ?? null,
              quantity: cat.quantity,
              sortOrder: i,
            },
          });
        }
      }

      return tx.event.update({
        where: { id: event.id },
        data: {
          maxRegistrations: maxRegistrations ?? null,
          registrationStart: startDt,
          registrationEnd: endDt,
        },
        include: {
          ticketCategories: { orderBy: { sortOrder: "asc" } },
        },
      });
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Update tickets error:", err);
    return NextResponse.json(
      { error: "Failed to update ticket categories." },
      { status: 500 }
    );
  }
}
