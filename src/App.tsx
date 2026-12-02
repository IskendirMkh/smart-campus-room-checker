import { useMemo, useState } from 'react';
import { Building2, CalendarClock, ShieldCheck } from 'lucide-react';
import TimeField from '@/components/TimeField';
import BookingList from '@/components/BookingList';
import ResultBanner from '@/components/ResultBanner';
import ExplanationBox from '@/components/ExplanationBox';
import { checkAvailability, CheckOutcome } from '@/lib/availability';
import { MockMode } from '@/lib/explain';
import { DEFAULT_BOOKINGS } from '@/lib/fixtures';
import { Booking, hhmmToMinutes, formatRange } from '@/lib/time';

const DEFAULT_START = '11:30';
const DEFAULT_END = '12:30';

function readMockMode(): MockMode {
  const param = new URLSearchParams(window.location.search).get('mock');
  if (param === 'timeout' || param === 'error' || param === 'nokey') {
    return param === 'nokey' ? 'no-key' : param;
  }
  return 'ok';
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [startStr, setStartStr] = useState(DEFAULT_START);
  const [endStr, setEndStr] = useState(DEFAULT_END);
  const [endOfDay, setEndOfDay] = useState(false);
  const [nowStr, setNowStr] = useState(nowHHMM());
  const [blocked, setBlocked] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(DEFAULT_BOOKINGS);
  const [outcome, setOutcome] = useState<CheckOutcome | null>(null);
  const [mockMode] = useState<MockMode>(() => readMockMode());

  const startMin = useMemo(() => hhmmToMinutes(startStr), [startStr]);
  const endMin = useMemo(() => (endOfDay ? 1440 : hhmmToMinutes(endStr)), [endOfDay, endStr]);
  const nowMin = useMemo(() => hhmmToMinutes(nowStr), [nowStr]);

  const startInvalid = startMin === null;
  const endInvalid = !endOfDay && endMin === null;
  const nowInvalid = nowMin === null;

  const handleCheck = () => {
    const missing: string[] = [];
    if (startMin === null) missing.push('Start time is required.');
    if (endMin === null) missing.push('End time is required.');
    if (nowMin === null) missing.push('Current time (now) is required.');
        if (startMin === null || endMin === null || nowMin === null) {
      setOutcome({ kind: 'invalid', errors: missing });
      return;
    }
    setOutcome(checkAvailability(startMin, endMin, nowMin, blocked, bookings));
  };

  const handleReset = () => {
    setStartStr(DEFAULT_START);
    setEndStr(DEFAULT_END);
    setEndOfDay(false);
    setNowStr(nowHHMM());
    setBlocked(false);
    setBookings(DEFAULT_BOOKINGS);
    setOutcome(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold leading-tight sm:text-2xl">
                Room Availability Checker
              </h1>
              <p className="text-sm text-slate-500">Smart Campus · Room R-204</p>
            </div>
          </div>
          <p className="text-sm text-slate-600">
            Check whether a single room is free for a requested time slot. This tool only checks
            availability — it does not create or modify bookings.
          </p>
        </header>

        {/* Request panel */}
        <section
          aria-label="Availability request"
          className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-4">
            <TimeField
              id="start"
              label="Start time"
              value={startStr}
              onChange={setStartStr}
              invalid={startInvalid}
              hint="Must be after the current time."
            />
            <TimeField
              id="end"
              label="End time"
              value={endStr}
              onChange={setEndStr}
              invalid={endInvalid}
              hint={endOfDay ? 'Set to end of day (24:00).' : 'Max 120 minutes after start.'}
              disabled={endOfDay}
              endOfDayOption
              endOfDay={endOfDay}
              onEndOfDayChange={setEndOfDay}
            />
          </div>

          <TimeField
            id="now"
            label="Current time (now)"
            value={nowStr}
            onChange={setNowStr}
            invalid={nowInvalid}
            hint="Used to verify the slot starts in the future."
          />

          {/* Room blocked toggle */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-800">Room blocked</p>
                <p className="text-xs text-slate-500">
                  Mark the room as unavailable for maintenance.
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={blocked}
              onClick={() => setBlocked((v) => !v)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                blocked ? 'bg-red-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  blocked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Preview line */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CalendarClock className="h-4 w-4" />
            {startMin !== null && endMin !== null ? (
              <span>
                Requested: {formatRange(startMin, endMin)} ·{' '}
                {endMin - startMin <= 0 ? 'invalid range' : `${endMin - startMin} min`}
              </span>
            ) : (
              <span>Enter valid start and end times.</span>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCheck}
              className="flex-1 rounded-xl bg-sky-600 px-4 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-sky-700 active:scale-[0.99]"
            >
              Check availability
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
        </section>

        {/* Result */}
        <section aria-live="polite">
          <ResultBanner outcome={outcome} />
        </section>

        <ExplanationBox outcome={outcome} mockMode={mockMode} />

        {/* Existing bookings */}
        <section
          aria-label="Existing bookings"
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <BookingList bookings={bookings} onChange={setBookings} />
          <p className="text-xs text-slate-400">
            Editing this list only affects the check below — no booking is ever created or stored.
          </p>
        </section>

        <footer className="text-center text-xs text-slate-400">
          Fictional sample data · checks availability only
        </footer>
      </div>
    </div>
  );
}
