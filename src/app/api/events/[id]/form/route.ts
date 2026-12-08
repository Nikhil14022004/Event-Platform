import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOwnedEvent } from "@/lib/event-guard";
import { updateFormSchemaPayload } from "@/lib/validators/form";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const { event, errorResponse } = await requireOwnedEvent(id);
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const parsed = updateFormSchemaPayload.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid form schema.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.event.update({
      where: { id: event.id },
      data: {
        formSchema: parsed.data.formSchema as unknown as Prisma.InputJsonValue,
      },
      select: {
        id: true,
        formSchema: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Form schema update error:", err);
    return NextResponse.json(
      { error: "Failed to save registration form." },
      { status: 500 }
    );
  }
}
