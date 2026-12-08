import { prisma } from "@/lib/prisma";

export async function getOrganizationDashboardData(organizationId: string) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [events, totalRegistrations, recentRegistrations] = await Promise.all([
    prisma.event.findMany({
      where: { organizationId },
      orderBy: { date: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        category: true,
        date: true,
        startTime: true,
        endTime: true,
        mode: true,
        venue: true,
        status: true,
        isTakenDown: true,
        bannerUrl: true,
        maxRegistrations: true,
        _count: {
          select: {
            registrations: {
              where: { status: "CONFIRMED" },
            },
          },
        },
        ticketCategories: {
          select: {
            quantity: true,
            registeredCount: true,
          },
        },
      },
    }),
    prisma.registration.count({
      where: {
        status: "CONFIRMED",
        event: { organizationId },
      },
    }),
    prisma.registration.findMany({
      where: {
        event: { organizationId },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        registrationCode: true,
        participantName: true,
        participantEmail: true,
        status: true,
        createdAt: true,
        event: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        ticketCategory: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
  ]);

  const upcomingEvents = events.filter((ev) => new Date(ev.date) >= startOfToday);
  const pastEvents = events
    .filter((ev) => new Date(ev.date) < startOfToday)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const activeEventsCount = events.filter(
    (ev) => ev.status === "PUBLISHED" && !ev.isTakenDown
  ).length;

  return {
    stats: {
      totalEvents: events.length,
      activeEvents: activeEventsCount,
      totalRegistrations,
    },
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  };
}
