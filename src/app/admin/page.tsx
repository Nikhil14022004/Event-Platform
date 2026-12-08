import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/admin-auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getSessionAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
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
        organization: { select: { name: true, email: true } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
      },
    }),
    prisma.registration.count({ where: { status: "CONFIRMED" } }),
  ]);

  return (
    <AdminDashboardClient
      adminName={admin.name}
      stats={{
        totalOrganizations: organizations.length,
        totalEvents: events.length,
        totalRegistrations,
      }}
      initialOrgs={organizations}
      initialEvents={events}
    />
  );
}
