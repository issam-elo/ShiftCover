import { DayKey, TimezoneMode, WorkingDayOption } from '../types/shift';

export const IANA_TIMEZONES: Record<TimezoneMode, string> = {
  morocco: 'Africa/Casablanca',
  canada: 'America/Toronto',
};

export const TIMEZONE_LABELS: Record<TimezoneMode, string> = {
  morocco: 'Morocco time',
  canada: 'Canada · ET',
};

export const WORKING_DAY_KEYS: DayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
}

function getZonedParts(utcMs: number, ianaZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: ianaZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  });

  const parts = formatter.formatToParts(new Date(utcMs));
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const rawHour = Number(map.hour);
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(map.minute),
    second: Number(map.second),
    weekday: map.weekday,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Converts a wall-clock date (YYYY-MM-DD) and time (HH:mm) in the given
 * TimezoneMode (Africa/Casablanca or America/Toronto) into UTC epoch ms.
 * Uses Intl.DateTimeFormat so DST and Morocco's Ramadan UTC+0 shifts
 * are handled accurately without hardcoded offsets.
 */
export function wallClockToUtcMs(
  dateIso: string,
  hour: number,
  minute: number,
  zoneMode: TimezoneMode
): number {
  const [yearStr, monthStr, dayStr] = dateIso.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const ianaZone = IANA_TIMEZONES[zoneMode];

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  // Two-pass refinement handles DST/Ramadan transition boundaries accurately
  let candidate = targetAsUtc;
  for (let i = 0; i < 3; i++) {
    const observed = getZonedParts(candidate, ianaZone);
    const observedAsUtc = Date.UTC(
      observed.year,
      observed.month - 1,
      observed.day,
      observed.hour,
      observed.minute,
      observed.second,
      0
    );
    const delta = targetAsUtc - observedAsUtc;
    if (delta === 0) break;
    candidate += delta;
  }

  return candidate;
}

/**
 * Computes canonical startUtcMs and endUtcMs from a shift posted on dateIso
 * in inputZoneMode. If end clock time is <= start clock time, the shift
 * wraps onto the next calendar day (+1d) in inputZoneMode.
 */
export function buildShiftUtcRange(
  dateIso: string,
  startHour: number,
  startMinute: number,
  endHour: number,
  endMinute: number,
  inputZoneMode: TimezoneMode
): { startUtcMs: number; endUtcMs: number } {
  const startUtcMs = wallClockToUtcMs(dateIso, startHour, startMinute, inputZoneMode);

  const startMinutesTotal = startHour * 60 + startMinute;
  const endMinutesTotal = endHour * 60 + endMinute;

  let endDateIso = dateIso;
  if (endMinutesTotal <= startMinutesTotal) {
    endDateIso = addDaysToIsoDate(dateIso, 1);
  }

  const endUtcMs = wallClockToUtcMs(endDateIso, endHour, endMinute, inputZoneMode);
  return { startUtcMs, endUtcMs };
}

export function addDaysToIsoDate(dateIso: string, days: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

export function formatDurationLabel(durationHours: number): string {
  const roundedMinutes = Math.round(durationHours * 60);
  const h = Math.floor(roundedMinutes / 60);
  const m = roundedMinutes % 60;
  if (m === 0) return `${h}h`;
  return `${h}h${pad2(m)}`;
}

export interface FormattedShiftWindow {
  dayLabel: string; // e.g. "Thu 10 Dec"
  weekday: string; // e.g. "Thu"
  timeRange: string; // e.g. "23:00–07:00"
  startTime: string; // e.g. "23:00"
  endTime: string; // e.g. "07:00"
  zoneLabel: string; // "Morocco time" or "Canada · ET"
  endsNextDay: boolean;
  durationHours: number;
  durationLabel: string;
}

export function formatShiftInZone(
  startUtcMs: number,
  endUtcMs: number,
  zoneMode: TimezoneMode
): FormattedShiftWindow {
  const ianaZone = IANA_TIMEZONES[zoneMode];
  const start = getZonedParts(startUtcMs, ianaZone);
  const end = getZonedParts(endUtcMs, ianaZone);

  const startDateKey = `${start.year}-${pad2(start.month)}-${pad2(start.day)}`;
  const endDateKey = `${end.year}-${pad2(end.month)}-${pad2(end.day)}`;

  const startTime = `${pad2(start.hour)}:${pad2(start.minute)}`;
  const endTime = `${pad2(end.hour)}:${pad2(end.minute)}`;
  const durationHours = (endUtcMs - startUtcMs) / 3_600_000;

  return {
    dayLabel: `${start.weekday} ${start.day} ${MONTHS_SHORT[start.month - 1]}`,
    weekday: start.weekday,
    timeRange: `${startTime}–${endTime}`,
    startTime,
    endTime,
    zoneLabel: TIMEZONE_LABELS[zoneMode],
    endsNextDay: endDateKey !== startDateKey,
    durationHours,
    durationLabel: formatDurationLabel(durationHours),
  };
}

/**
 * Returns the 6 Mon–Sat working days for the active/upcoming work week.
 * Sunday is always OFF and never included.
 */
export function getWorkingDays(
  referenceNowMs: number = Date.now(),
  zoneMode: TimezoneMode = 'morocco'
): WorkingDayOption[] {
  const ianaZone = IANA_TIMEZONES[zoneMode];
  const today = getZonedParts(referenceNowMs, ianaZone);
  const todayIso = `${today.year}-${pad2(today.month)}-${pad2(today.day)}`;

  const weekdayToOffset: Record<string, number> = {
    Mon: 0,
    Tue: 1,
    Wed: 2,
    Thu: 3,
    Fri: 4,
    Sat: 5,
    Sun: 6,
  };

  const dowIndex = weekdayToOffset[today.weekday] ?? 0;
  // On Mon–Wed show current work week's Mon–Sat; on Thu–Sun show upcoming Mon–Sat
  const daysToMonday = dowIndex <= 2 ? -dowIndex : 7 - dowIndex;
  const mondayIso = addDaysToIsoDate(todayIso, daysToMonday);

  return WORKING_DAY_KEYS.map((dayKey, idx) => {
    const dateIso = addDaysToIsoDate(mondayIso, idx);
    const [, monthStr, dayStr] = dateIso.split('-');
    const dayNum = String(Number(dayStr));
    const monthShort = MONTHS_SHORT[Number(monthStr) - 1];
    return {
      dateIso,
      dayKey,
      dayNumber: dayNum,
      monthShort,
      fullLabel: `${dayKey} ${dayNum} ${monthShort}`,
    };
  });
}

export function formatRelativePosted(createdAtMs: number, nowMs: number = Date.now()): string {
  const diffMin = Math.max(0, Math.floor((nowMs - createdAtMs) / 60_000));
  if (diffMin < 1) return 'Posted just now';
  if (diffMin < 60) return `Posted ${diffMin} m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Posted ${diffHours} h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `Posted ${diffDays} d ago`;
}
