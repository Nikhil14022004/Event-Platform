import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> };

const toggleOrgSchema = z.object({
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = toggleOrgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
    }

    const existing = await prisma.organization.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Organization not found." }, { status: 404 });
    }

    const updated = await prisma.organization.update({
      where: { id },
      data: { isActive: parsed.data.isActive },
      select: { id: true, name: true, isActive: true },
    });

    return NextResponse.json({ organization: updated });
  } catch (err) {
    console.error("Admin toggle organization error:", err);
    return NextResponse.json(
      { error: "Failed to update organization status." },
      { status: 400 }
    );
  }
}
