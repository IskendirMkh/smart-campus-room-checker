export const MIN_IN_DAY = 1440;

export interface Booking {
  id: string;
  start: number;
  end: number;
  label: string;
}

export function hhmmToMinutes(hhmm: string): number | null {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function minutesToHHMM(min: number): string {
  const clamped = ((min % MIN_IN_DAY) + MIN_IN_DAY) % MIN_IN_DAY;
  const h = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function formatRange(start: number, end: number): string {
  return `${minutesToHHMM(start)} – ${minutesToHHMM(end)}`;
}

export function formatDuration(start: number, end: number): string {
  const mins = end - start;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}
