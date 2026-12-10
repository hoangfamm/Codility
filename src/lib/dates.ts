import { format, parseISO } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { vi } from "date-fns/locale";

export const TZ = "Asia/Saigon";

export function nowInSaigon() {
  return toZonedTime(new Date(), TZ);
}

export function todayDateString() {
  return format(nowInSaigon(), "yyyy-MM-dd");
}

/** Normalize DATE values from Postgres/PGlite (Date | string) to yyyy-MM-dd. */
export function toDateString(value: string | Date | null | undefined): string {
  if (!value) return todayDateString();
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return todayDateString();
    return format(value, "yyyy-MM-dd");
  }
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) return format(parsed, "yyyy-MM-dd");
  return todayDateString();
}

export function journalTitleForDate(dayDate: string) {
  const d = parseISO(toDateString(dayDate));
  return `Nhật ký ngày ${format(d, "dd/MM/yyyy")}`;
}

export function formatViDate(dayDate: string) {
  return format(parseISO(toDateString(dayDate)), "EEEE, dd/MM/yyyy", {
    locale: vi,
  });
}

export function formatViShort(dayDate: string) {
  return format(parseISO(toDateString(dayDate)), "dd/MM/yyyy");
}
