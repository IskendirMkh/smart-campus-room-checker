import { Plus, Trash2 } from 'lucide-react';
import { Booking, formatRange, formatDuration, hhmmToMinutes, minutesToHHMM } from '@/lib/time';

interface BookingListProps {
  bookings: Booking[];
  onChange: (bookings: Booking[]) => void;
}

export default function BookingList({ bookings, onChange }: BookingListProps) {
  const add = () => {
    onChange([
      ...bookings,
      { id: crypto.randomUUID(), start: 14 * 60, end: 15 * 60, label: 'New booking' },
    ]);
  };

  const remove = (id: string) => {
    onChange(bookings.filter((b) => b.id !== id));
  };

  const update = (id: string, patch: Partial<Booking>) => {
    onChange(bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">
          Existing bookings ({bookings.length})
        </p>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-sm font-medium text-sky-700 transition hover:bg-sky-100 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Add booking
        </button>
      </div>

      <ul className="flex flex-col gap-2.5">
        {bookings.map((b) => (
          <li
            key={b.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={b.label}
                onChange={(e) => update(b.id, { label: e.target.value })}
                aria-label={`Label for booking`}
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              />
              <button
                type="button"
                onClick={() => remove(b.id)}
                aria-label="Remove booking"
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="time"
                value={minutesToHHMM(b.start)}
                onChange={(e) => {
                  const mins = hhmmToMinutes(e.target.value);
                  if (mins !== null) update(b.id, { start: mins });
                }}
                aria-label="Booking start"
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              />
              <span className="text-slate-400">–</span>
              <input
                type="time"
                value={minutesToHHMM(b.end)}
                onChange={(e) => {
                  const mins = hhmmToMinutes(e.target.value);
                  if (mins !== null) update(b.id, { end: mins });
                }}
                aria-label="Booking end"
                className="flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {formatRange(b.start, b.end)} · {formatDuration(b.start, b.end)}
            </p>
          </li>
        ))}
        {bookings.length === 0 && (
          <li className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">
            No existing bookings.
          </li>
        )}
      </ul>
    </div>
  );
}
