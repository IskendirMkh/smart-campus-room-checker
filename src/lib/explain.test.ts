import { describe, test, expect } from 'vitest';
import type { CheckOutcome } from './availability';
import {
  countSentences,
  explainAvailability,
  inferReasonCode,
  isPlausibleExplanation,
  minutesToSlotHHMM,
  mockLlmAdapter,
  toExplainInput,
  validateExplainInput,
  FALLBACK_EXPLANATION,
  ExplainInput,
} from './explain';

const baseInput: ExplainInput = {
  roomLabel: 'Room R-204',
  start: '11:30',
  end: '12:30',
  isAvailable: true,
  reasonCode: 'AVAILABLE',
};

const okOutcome: CheckOutcome = { kind: 'available', start: 690, end: 750, now: 540 };
const overlapOutcome: CheckOutcome = {
  kind: 'unavailable',
  reason: 'Overlaps existing booking "Intro to Algorithms" (600–660 min).',
  start: 690,
  end: 750,
  now: 540,
};
const blockedOutcome: CheckOutcome = {
  kind: 'unavailable',
  reason: 'The room is currently marked as blocked by the facilities team.',
  start: 690,
  end: 750,
  now: 540,
};
const pastTimeOutcome: CheckOutcome = {
  kind: 'invalid',
  errors: ['Start time must be strictly after the current time.'],
};
const tooLongOutcome: CheckOutcome = {
  kind: 'invalid',
  errors: ['Booking duration is 150 min. Maximum allowed is 120 minutes.'],
};
const badBookingOutcome: CheckOutcome = {
  kind: 'invalid',
  errors: ['An existing booking has an end time that is not after its start time.'],
};

describe('toExplainInput / inferReasonCode', () => {
  test('T01 available outcome maps to AVAILABLE', () => {
    const input = toExplainInput(okOutcome, 'Room R-204', '11:30', '12:30');
    expect(input.isAvailable).toBe(true);
    expect(input.reasonCode).toBe('AVAILABLE');
  });

  test('T02 overlap outcome maps to OVERLAP', () => {
    expect(toExplainInput(overlapOutcome, 'R', '11:30', '12:30').reasonCode).toBe('OVERLAP');
  });

  test('T03 blocked outcome maps to BLOCKED', () => {
    expect(toExplainInput(blockedOutcome, 'R', '11:30', '12:30').reasonCode).toBe('BLOCKED');
  });

  test('T04 past-time outcome maps to PAST_TIME', () => {
    expect(toExplainInput(pastTimeOutcome, 'R', '11:30', '12:30').reasonCode).toBe('PAST_TIME');
  });

  test('T05 too-long outcome maps to TOO_LONG', () => {
    expect(toExplainInput(tooLongOutcome, 'R', '11:30', '12:30').reasonCode).toBe('TOO_LONG');
  });

  test('T06 corrupt booking outcome maps to BAD_BOOKING', () => {
    expect(toExplainInput(badBookingOutcome, 'R', '11:30', '12:30').reasonCode).toBe('BAD_BOOKING');
  });

  test('T07 unknown messages default to INVALID_TIME', () => {
    const unknown: CheckOutcome = { kind: 'invalid', errors: ['Some future error.'] };
    expect(inferReasonCode(unknown)).toBe('INVALID_TIME');
  });
});

describe('validateExplainInput', () => {
  test('T08 accepts a well-formed input', () => {
    expect(validateExplainInput(baseInput)).toEqual([]);
  });

  test('T09 rejects empty fields and malformed times', () => {
    const errors = validateExplainInput({
      ...baseInput,
      roomLabel: '  ',
      start: '25:99',
      end: 'not-a-time',
    });
    expect(errors).toHaveLength(3);
  });

  test('T10 rejects roomLabel longer than 40 characters', () => {
    const errors = validateExplainInput({ ...baseInput, roomLabel: 'R'.repeat(41) });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/40/);
  });

  test('T11 rejects an unknown reason code', () => {
    const bad = { ...baseInput, reasonCode: 'WHATEVER' as ExplainInput['reasonCode'] };
    expect(validateExplainInput(bad)).toHaveLength(1);
  });
});

describe('explainAvailability and output validation', () => {
  test('T12 ok mode returns a mock explanation built from the input', async () => {
    const text = await explainAvailability(baseInput, 'ok');
    expect(text).toContain('MOCK');
    expect(text).toContain('Room R-204');
    expect(text).toContain('11:30');
    expect(text).not.toBe(FALLBACK_EXPLANATION);
  });

  test('T13 timeout mode falls back within 3s', async () => {
    const text = await explainAvailability(baseInput, 'timeout');
    expect(text).toBe(FALLBACK_EXPLANATION);
  }, 5000);

  test('T14 error mode falls back', async () => {
    const text = await explainAvailability(baseInput, 'error');
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T15 no-key mode falls back', async () => {
    const text = await explainAvailability(baseInput, 'no-key');
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T16 invalid input falls back without calling the adapter', async () => {
    let called = false;
    const spy = async () => {
      called = true;
      return 'MOCK explanation: x.';
    };
    const text = await explainAvailability({ ...baseInput, start: 'bad' }, 'ok', spy);
    expect(called).toBe(false);
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T17 output that contradicts the status is rejected', async () => {
    const contradicted = {
      ...baseInput,
      isAvailable: false,
      reasonCode: 'OVERLAP' as const,
    };
    const text = await explainAvailability(contradicted, 'ok', async () =>
      'MOCK explanation: Room R-204 is free. Enjoy your slot.'
    );
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T18 output longer than 280 characters is rejected', async () => {
    const long = `MOCK explanation: ${'a'.repeat(300)}.`;
    const text = await explainAvailability(baseInput, 'ok', async () => long);
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T19 output with more than two sentences is rejected', async () => {
    const text = await explainAvailability(baseInput, 'ok', async () =>
      'MOCK: one. two. three.'
    );
    expect(text).toBe(FALLBACK_EXPLANATION);
  });

  test('T20 an empty output is rejected', async () => {
    const text = await explainAvailability(baseInput, 'ok', async () => '   ');
    expect(text).toBe(FALLBACK_EXPLANATION);
  });
});

describe('helpers', () => {
  test('T21 countSentences splits on . ! ? plus space or end', () => {
    expect(countSentences('One. Two? Three!')).toBe(3);
    expect(countSentences('One.')).toBe(1);
    expect(countSentences('')).toBe(0);
  });

  test('T22 isPlausibleExplanation accepts matching status', () => {
    expect(isPlausibleExplanation('MOCK: it is free.', true)).toBe(true);
    expect(isPlausibleExplanation('MOCK: it is not available.', false)).toBe(true);
    expect(isPlausibleExplanation('MOCK: it is not available.', true)).toBe(false);
    expect(isPlausibleExplanation('MOCK: it is free.', false)).toBe(false);
  });

  test('T23 mockLlmAdapter modes reject or resolve as expected', async () => {
    await expect(mockLlmAdapter(baseInput, 'error')).rejects.toThrow();
    await expect(mockLlmAdapter(baseInput, 'no-key')).rejects.toThrow(/key/i);
    await expect(mockLlmAdapter(baseInput, 'ok')).resolves.toContain('MOCK');
  });

  test('T24 minutesToSlotHHMM renders 1440 as "24:00" and keeps normal times', () => {
    expect(minutesToSlotHHMM(1440)).toBe('24:00');
    expect(minutesToSlotHHMM(0)).toBe('00:00');
    expect(minutesToSlotHHMM(690)).toBe('11:30');
    expect(minutesToSlotHHMM(1439)).toBe('23:59');
  });

  test('T25 times past 24:00 are rejected; exactly "24:00" is allowed', () => {
    expect(validateExplainInput({ ...baseInput, end: '24:00' })).toEqual([]);
    expect(validateExplainInput({ ...baseInput, end: '24:30' })).toContain(
      'End time must be in HH:MM format.'
    );
    expect(validateExplainInput({ ...baseInput, end: '24:01' })).toHaveLength(1);
    expect(validateExplainInput({ ...baseInput, start: '24:00' })).toEqual([]);
  });

  test('T26 label "R-204" appears once as "Room R-204" in the explanation', async () => {
    const text = await explainAvailability({ ...baseInput, roomLabel: 'R-204' }, 'ok');
    expect(text.match(/Room R-204/g)).toHaveLength(1);
    expect(text).not.toContain('Room Room');
  });
});
