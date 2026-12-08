import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOwnedEvent } from "@/lib/event-guard";
import { buildRegistrationWhereInput } from "@/lib/participants";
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
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const where = buildRegistrationWhereInput(event.id, searchParams);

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
