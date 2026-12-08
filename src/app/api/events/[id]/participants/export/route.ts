import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { createDefaultFormSchema, FormField } from "@/types/event";

type RouteContext = { params: Promise<{ id: string }> };

function escapeCsvCell(value: unknown): string {
  let str = Array.isArray(value)
    ? value.join("; ")
    : value === null || value === undefined
      ? ""
      : String(value);

  // Prevent CSV formula injection in Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: {
      id: true,
      slug: true,
      organizationId: true,
      formSchema: true,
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
      ticketCategory: { select: { name: true } },
    },
  });

  const fields =
    (event.formSchema as unknown as FormField[] | null) ?? createDefaultFormSchema();
  const sortedFields = [...fields].sort((a, b) => a.order - b.order);

  const headers = [
    "Registration ID",
    "Participant Name",
    "Email",
    "Phone",
    "Ticket Category",
    "Status",
    "Registered At",
    ...sortedFields.map((f) => f.label),
  ];

  const rows = registrations.map((reg) => {
    const formData = (reg.formData as Record<string, unknown>) ?? {};
    return [
      reg.registrationCode,
      reg.participantName,
      reg.participantEmail,
      reg.participantPhone ?? "",
      reg.ticketCategory.name,
      reg.status,
      new Date(reg.createdAt).toISOString(),
      ...sortedFields.map((f) => formData[f.name]),
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csv = [headers.map(escapeCsvCell).join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
    },
  });
}
