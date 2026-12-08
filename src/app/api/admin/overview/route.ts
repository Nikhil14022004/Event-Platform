import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
    }),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        isTakenDown: true,
        date: true,
        organization: { select: { name: true, email: true } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
      },
    }),
    prisma.registration.count({ where: { status: "CONFIRMED" } }),
  ]);

  return NextResponse.json({
    stats: {
      totalOrganizations: organizations.length,
      totalEvents: events.length,
      totalRegistrations,
    },
    organizations,
    events,
  });
}
