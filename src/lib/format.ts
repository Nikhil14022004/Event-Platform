export function formatEventDate(
  date: Date | string,
  options: { weekday?: boolean } = {}
): string {
  return new Date(date).toLocaleDateString("en-IN", {
    ...(options.weekday ? { weekday: "short" } : {}),
    day: "numeric",
    month: options.weekday ? "long" : "short",
    year: "numeric",
  });
}
