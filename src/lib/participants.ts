import { Prisma } from "@prisma/client";

export function buildRegistrationWhereInput(
  eventId: string,
  searchParams: URLSearchParams
): Prisma.RegistrationWhereInput {
  const search = searchParams.get("search")?.trim() || "";
  const ticketCategoryId = searchParams.get("ticketCategoryId")?.trim() || "";
  const dateStr = searchParams.get("date")?.trim() || "";

  const where: Prisma.RegistrationWhereInput = {
    eventId,
    ...(ticketCategoryId ? { ticketCategoryId } : {}),
    ...(search
      ? {
          OR: [
            { participantName: { contains: search, mode: "insensitive" } },
            { participantEmail: { contains: search, mode: "insensitive" } },
            { participantPhone: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  if (dateStr && !Number.isNaN(Date.parse(dateStr))) {
    const start = new Date(`${dateStr}T00:00:00.000Z`);
    const end = new Date(`${dateStr}T23:59:59.999Z`);
    where.createdAt = { gte: start, lte: end };
  }

  return where;
}
