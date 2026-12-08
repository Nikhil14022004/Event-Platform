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

  const { id } = await context.params;
  const body = await req.json();
  const parsed = toggleOrgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const updated = await prisma.organization.update({
    where: { id },
    data: { isActive: parsed.data.isActive },
    select: { id: true, name: true, isActive: true },
  });

  return NextResponse.json({ organization: updated });
}
