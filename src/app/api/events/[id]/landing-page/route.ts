import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireOrganization } from "@/lib/auth";
import { updateLandingPagePayloadSchema } from "@/lib/validators/landing";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const event = await prisma.event.findUnique({
    where: { id },
    select: { id: true, organizationId: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (event.organizationId !== organization.id) {
    return NextResponse.json(
      { error: "Forbidden: you do not own this event." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = updateLandingPagePayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid landing page configuration.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { landingPageConfig, bannerUrl } = parsed.data;

    const updated = await prisma.event.update({
      where: { id: event.id },
      data: {
        landingPageConfig: landingPageConfig as unknown as Prisma.InputJsonValue,
        ...(bannerUrl !== undefined && { bannerUrl }),
      },
      select: {
        id: true,
        landingPageConfig: true,
        bannerUrl: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ event: updated });
  } catch (err) {
    console.error("Landing page update error:", err);
    return NextResponse.json(
      { error: "Failed to save landing page configuration." },
      { status: 500 }
    );
  }
}
