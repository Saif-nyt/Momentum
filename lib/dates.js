const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function toDateKey(date = new Date()) {
  const value = date instanceof Date ? date : new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function isDateKey(value) {
  if (typeof value !== "string" || !DATE_KEY_PATTERN.test(value)) return false;
  return toDateKey(fromDateKey(value)) === value;
}

export function addDaysKey(dateKey, amount) {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function getLastNDates(count, endDateKey = toDateKey()) {
  return Array.from({ length: count }, (_, index) =>
    addDaysKey(endDateKey, index - (count - 1))
  );
}

export function formatLongDate(dateKey, includeYear = true) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

export function formatHeaderDate(date = new Date()) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function formatDayNumber(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", { day: "numeric" });
}

export function formatWeekday(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", { weekday: "short" });
}

export function formatMonthYear(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
