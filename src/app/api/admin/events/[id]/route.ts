import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> };

const toggleEventSchema = z.object({
  isTakenDown: z.boolean(),
});

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = toggleEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const updated = await prisma.event.update({
    where: { id },
    data: { isTakenDown: parsed.data.isTakenDown },
    select: { id: true, name: true, isTakenDown: true },
  });

  return NextResponse.json({ event: updated });
}
