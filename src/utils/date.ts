const TIMEZONE = "Asia/Jayapura";

export interface WitDateParts {
  fullDate: string; // Contoh: Senin, 30 November 2026
  shortDate: string; // Contoh: 30 November 2026
  time: string; // Contoh: 08:15:42
  hhmm: string; // Contoh: 08:15
  isoDate: string; // Contoh: 2026-11-30
  monthYear: string; // Contoh: November 2026
}

export function getWitDateParts(date: Date = new Date()): WitDateParts {
  const fullDate = new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  const shortDate = new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  const monthYear = new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    month: "long",
    year: "numeric",
  }).format(date);

  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const getPart = (type: string) =>
    timeParts.find((p) => p.type === type)?.value ?? "00";

  const hour = getPart("hour");
  const minute = getPart("minute");
  const second = getPart("second");

  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = dateParts.find((p) => p.type === "year")?.value ?? "2026";
  const month = dateParts.find((p) => p.type === "month")?.value ?? "01";
  const day = dateParts.find((p) => p.type === "day")?.value ?? "01";

  return {
    fullDate,
    shortDate,
    time: `${hour}:${minute}:${second}`,
    hhmm: `${hour}:${minute}`,
    isoDate: `${year}-${month}-${day}`,
    monthYear,
  };
}
