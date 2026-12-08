export interface TicketCategoryLike {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  registeredCount: number;
  sortOrder: number;
}

export interface EventCapacityLike {
  status: string;
  isTakenDown: boolean;
  maxRegistrations: number | null;
  registrationStart: Date | string | null;
  registrationEnd: Date | string | null;
}

export function computeEventAvailability(
  event: EventCapacityLike,
  categories: TicketCategoryLike[],
  now = new Date()
) {
  const totalRegistered = categories.reduce((sum, c) => sum + c.registeredCount, 0);
  const totalCategoryCapacity = categories.reduce((sum, c) => sum + c.quantity, 0);

  const eventRemaining =
    event.maxRegistrations !== null
      ? Math.max(0, event.maxRegistrations - totalRegistered)
      : Math.max(0, totalCategoryCapacity - totalRegistered);

  const start = event.registrationStart ? new Date(event.registrationStart) : null;
  const end = event.registrationEnd ? new Date(event.registrationEnd) : null;

  let closedReason: string | null = null;
  if (event.isTakenDown) {
    closedReason = "This event is currently unavailable.";
  } else if (event.status !== "PUBLISHED") {
    closedReason =
      event.status === "CLOSED"
        ? "Registrations are closed."
        : event.status === "CANCELLED"
          ? "This event has been cancelled."
          : "This event is not accepting registrations yet.";
  } else if (start && now < start) {
    closedReason = `Registrations open on ${start.toLocaleString("en-IN")}.`;
  } else if (end && now > end) {
    closedReason = "Registration deadline has passed.";
  } else if (categories.length === 0) {
    closedReason = "No ticket categories configured.";
  } else if (event.maxRegistrations !== null && totalRegistered >= event.maxRegistrations) {
    closedReason = "Maximum event capacity reached.";
  } else if (!categories.some((c) => c.quantity - c.registeredCount > 0)) {
    closedReason = "All tickets are sold out.";
  }

  const enrichedCategories = categories.map((c) => {
    const catRemaining = Math.max(0, c.quantity - c.registeredCount);
    const effectiveRemaining =
      event.maxRegistrations !== null
        ? Math.min(catRemaining, eventRemaining)
        : catRemaining;

    return {
      ...c,
      remainingSeats: effectiveRemaining,
      isSoldOut: effectiveRemaining <= 0,
    };
  });

  return {
    isOpen: closedReason === null,
    closedReason,
    totalRegistered,
    eventRemainingSeats: eventRemaining,
    categories: enrichedCategories,
  };
}
