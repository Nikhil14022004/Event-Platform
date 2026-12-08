import { NextResponse } from "next/server";
import { requireOrganization } from "@/lib/auth";
import { getOrganizationDashboardData } from "@/lib/dashboard";

export async function GET() {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const data = await getOrganizationDashboardData(organization.id);
  return NextResponse.json({
    organization,
    ...data,
  });
}
