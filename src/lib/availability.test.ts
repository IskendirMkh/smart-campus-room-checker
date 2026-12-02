import { test, expect } from 'vitest';
import { checkAvailability } from './availability';
import type { Booking } from './time';
import { DEFAULT_BOOKINGS } from '@/lib/fixtures';

// Fixed clock: now = 09:00 (540). Default booking 10:00–11:00 (600–660).
// Fresh fixture for every test, so tests cannot affect each other.
const NOW = 540;
const fresh = (): Booking[] => [
  { id: 'b-1', start: 600, end: 660, label: 'Intro to Algorithms' },
];

type Kind = 'available' | 'unavailable' | 'invalid';

// Every test asserts the exact outcome AND that bookings are unchanged (AC5).
function check(
  id: string,
  name: string,
  start: number,
  end: number,
  expected: Kind,
  opts: { blocked?: boolean; bookings?: Booking[] } = {}
) {
  test(`${id} ${name}`, () => {
    const bookings = opts.bookings ?? fresh();
    const before = JSON.stringify(bookings);
    const result = checkAvailability(start, end, NOW, opts.blocked ?? false, bookings);
    expect(result.kind).toBe(expected);
    expect(JSON.stringify(bookings)).toBe(before);
  });
}

// --- Boundaries (AC1, AC2, AC4) ---
check('T01', 'AC4: 660–720 touching after -> available',    660,  720,  'available');
check('T02', 'AC1: 540–570 starts exactly now -> invalid',  540,  570,  'invalid');
check('T03', 'AC1: 720–720 zero duration -> invalid',       720,  720,  'invalid');
check('T04', 'AC1: 750–720 reversed -> invalid',            750,  720,  'invalid');
check('T05', 'AC1: 1380–1441 past day end -> invalid',      1380, 1441, 'invalid');
check('T06', 'AC2: 720–840 exactly 120 min -> available',   720,  840,  'available');
check('T07', 'AC2: 720–841 121 min -> invalid',             720,  841,  'invalid');

// --- Overlap and state (AC3, AC4) ---
check('T08', 'AC4: 570–600 touching before -> available',   570, 600, 'available');
check('T09', 'AC4: 630–690 partial overlap -> unavailable', 630, 690, 'unavailable');
check('T10', 'AC4: 570–690 contains booking -> unavailable',570, 690, 'unavailable');
check('T11', 'AC4: 615–645 inside booking -> unavailable',  615, 645, 'unavailable');
check('T12', 'AC4: 600–660 identical -> unavailable',       600, 660, 'unavailable');
check('T13', 'AC3: 660–720 blocked room -> unavailable',    660, 720, 'unavailable', { blocked: true });
check('T14', 'AC4: 630–690 no bookings -> available',       630, 690, 'available',   { bookings: [] });

// --- AC5: data preservation with two bookings given out of order ---
check('T15', 'AC5: 660–720 with unsorted bookings -> available, array unchanged', 660, 720, 'available', {
  bookings: [
    { id: 'b-2', start: 840, end: 930, label: 'Physics Lab' },
    { id: 'b-1', start: 600, end: 660, label: 'Intro to Algorithms' },
  ],
});

// --- Own justified cases ---
// T16: AC1 allows end <= 1440, so a slot ending exactly at midnight is valid.
check('T16', 'AC1: 1320–1440 ends exactly at day end -> available', 1320, 1440, 'available');
// T17: AC1 requires start AFTER now; one minute after now is the smallest valid start.
check('T17', 'AC1: 541–571 one minute after now -> available',      541,  571,  'available');

// T18: the overlap reason must still name the conflicting booking (visible text).
test('T18 AC4: overlap reason names the conflicting booking', () => {
  expect(checkAvailability(630, 690, NOW, false, fresh())).toEqual({
    kind: 'unavailable',
    reason: 'Overlaps existing booking "Intro to Algorithms" (600–660 min).',
    start: 630,
    end: 690,
    now: NOW,
  });
});

// T19 AC1: a start clearly before the current time is rejected.
check('T19', 'AC1: 500–560 starts before now -> invalid', 500, 560, 'invalid');

// T20 AC4: a slot that exactly fills a gap between two bookings is allowed.
test('T20 AC4: 660–720 touches bookings on both sides -> available', () => {
  const bookings: Booking[] = [
    { id: 'b-1', start: 600, end: 660, label: 'Intro to Algorithms' },
    { id: 'b-2', start: 720, end: 780, label: 'Physics Lab' },
  ];
  const before = structuredClone(bookings);
  expect(checkAvailability(660, 720, NOW, false, bookings).kind).toBe('available');
  expect(bookings).toEqual(before);
});

// T21 AC5: the shared fixture is deep-equal before and after each outcome type.
test('T21 AC5: DEFAULT_BOOKINGS is deep-equal before and after checks', () => {
  const before = structuredClone(DEFAULT_BOOKINGS);
  checkAvailability(660, 720, NOW, false, DEFAULT_BOOKINGS);
  checkAvailability(630, 690, NOW, false, DEFAULT_BOOKINGS);
  checkAvailability(660, 720, NOW, true, DEFAULT_BOOKINGS);
  checkAvailability(500, 560, NOW, false, DEFAULT_BOOKINGS);
  expect(DEFAULT_BOOKINGS).toEqual(before);
});
// T22 R3 regression: an existing booking with end before start must not let a request through.
check('T22', 'R3: reversed existing booking 720–600 -> invalid', 630, 690, 'invalid', {
  bookings: [{ id: 'b-x', start: 720, end: 600, label: 'Reversed booking' }],
});
// T23 Issue #2: 121 minutes is rejected with the clear message, 120 minutes is still allowed.
test('T23 #2: 121 min shows the clear duration message; 120 min is allowed', () => {
  const tooLong = checkAvailability(720, 841, NOW, false, fresh());
  expect(tooLong.kind).toBe('invalid');
  if (tooLong.kind === 'invalid') {
    expect(tooLong.errors).toEqual([
      'This booking is 121 minutes long, which is too long. Please pick a shorter time slot. Maximum allowed is 120 minutes.',
    ]);
  }
  expect(checkAvailability(720, 840, NOW, false, fresh()).kind).toBe('available');
});
