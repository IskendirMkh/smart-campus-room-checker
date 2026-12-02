import { Booking, MIN_IN_DAY } from './time';

export type CheckOutcome =
  | { kind: 'available'; start: number; end: number; now: number }
  | { kind: 'unavailable'; reason: string; start: number; end: number; now: number }
  | { kind: 'invalid'; errors: string[] };

export function checkAvailability(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  bookings: Booking[]
): CheckOutcome {
  const errors: string[] = [];

  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isFinite(now)) {
    return { kind: 'invalid', errors: ['Please enter valid times for start, end, and now.'] };
  }

  if (start < 0 || start > MIN_IN_DAY) {
    errors.push('Start time must be between 00:00 and 24:00.');
  }
  if (end < 0 || end > MIN_IN_DAY) {
    errors.push('End time must be between 00:00 and 24:00.');
  }
  if (now < 0 || now > MIN_IN_DAY) {
    errors.push('Current time must be between 00:00 and 24:00.');
  }

  if (errors.length === 0 && !(start < end)) {
    errors.push('Start time must be strictly before the end time.');
  }

  if (errors.length === 0 && start <= now) {
    errors.push('Start time must be strictly after the current time.');
  }

  const duration = end - start;
  if (errors.length === 0 && duration > 120) {
        errors.push(`This booking is ${duration} minutes long, which is too long. Please pick a shorter time slot. Maximum allowed is 120 minutes.`);
  }

  if (errors.length > 0) {
    return { kind: 'invalid', errors };
  }

  // R3: a stored booking that ends before it starts is corrupt data; refuse rather than guess.
  if (bookings.some((b) => b.end <= b.start)) {
    return {
      kind: 'invalid',
      errors: ['An existing booking has an end time that is not after its start time.'],
    };
  }

  if (blocked) {
    return {
      kind: 'unavailable',
      reason: 'The room is currently marked as blocked by the facilities team.',
      start,
      end,
      now,
    };
  }

  // AC4: overlap when start < bEnd AND bStart < end. Touching endpoints OK.
  const conflict = bookings.find((b) => overlapsExisting(start, end, [b]));
  if (conflict) {
    return {
      kind: 'unavailable',
      reason: `Overlaps existing booking "${conflict.label}" (${conflict.start}–${conflict.end} min).`,
      start,
      end,
      now,
    };
  }

  return { kind: 'available', start, end, now };
}

export function overlapsExisting(
  start: number,
  end: number,
  bookings: Booking[]
): boolean {
  return bookings.some((b) => start < b.end && b.start < end);
}
