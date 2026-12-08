import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganization, SafeOrganization } from "@/lib/auth";

export async function requireOwnedEvent(eventId: string): Promise<
  | {
      organization: SafeOrganization;
      event: NonNullable<Awaited<ReturnType<typeof prisma.event.findUnique>>>;
      errorResponse: null;
    }
  | {
      organization: null;
      event: null;
      errorResponse: NextResponse;
    }
> {
  const { organization, errorResponse } = await requireOrganization();
  if (errorResponse) {
    return { organization: null, event: null, errorResponse };
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    return {
      organization: null,
      event: null,
      errorResponse: NextResponse.json({ error: "Event not found." }, { status: 404 }),
    };
  }

  if (event.organizationId !== organization.id) {
    return {
      organization: null,
      event: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden: you do not own this event." },
        { status: 403 }
      ),
    };
  }

  return { organization, event, errorResponse: null };
}
