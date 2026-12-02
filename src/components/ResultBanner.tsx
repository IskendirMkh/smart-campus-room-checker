import { CheckCircle2, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { CheckOutcome } from '@/lib/availability';
import { formatRange, formatDuration } from '@/lib/time';

interface ResultBannerProps {
  outcome: CheckOutcome | null;
}

export default function ResultBanner({ outcome }: ResultBannerProps) {
  if (!outcome) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-500">
        <Clock className="h-5 w-5 text-slate-400" />
        Enter a time range and tap “Check availability”.
      </div>
    );
  }

  if (outcome.kind === 'invalid') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
        <div className="flex items-center gap-2 font-semibold text-amber-800">
          <AlertTriangle className="h-5 w-5" />
          Please fix the following
        </div>
        <ul className="mt-2 list-disc pl-6 text-sm text-amber-800">
          {outcome.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>
    );
  }

  if (outcome.kind === 'available') {
    return (
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-6 w-6 text-emerald-600" />
          <div>
            <p className="text-lg font-semibold text-emerald-900">Available</p>
            <p className="text-sm text-emerald-800">
              {formatRange(outcome.start, outcome.end)} · {formatDuration(outcome.start, outcome.end)}
            </p>
          </div>
        </div>
        <p className="mt-2 text-sm text-emerald-800">
          This slot is free, within the 120-minute limit, and does not overlap any existing booking.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-4">
      <div className="flex items-center gap-2.5">
        <XCircle className="h-6 w-6 text-red-600" />
        <div>
          <p className="text-lg font-semibold text-red-900">Unavailable</p>
          <p className="text-sm text-red-800">{outcome.reason}</p>
        </div>
      </div>
    </div>
  );
}
