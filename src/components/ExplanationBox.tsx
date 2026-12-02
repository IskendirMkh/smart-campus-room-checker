import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { CheckOutcome } from '@/lib/availability';
import {
  ExplainInput,
  MockMode,
  explainAvailability,
  minutesToSlotHHMM,
  toExplainInput,
} from '@/lib/explain';

interface ExplanationBoxProps {
  outcome: CheckOutcome | null;
  mockMode: MockMode;
}

export default function ExplanationBox({ outcome, mockMode }: ExplanationBoxProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Snapshot of the times that were actually checked, captured when the outcome arrives.
  const [checkedStart, setCheckedStart] = useState<string | null>(null);
  const [checkedEnd, setCheckedEnd] = useState<string | null>(null);

  useEffect(() => {
    setExplanation(null);
    setLoading(false);
    if (!outcome) {
      setCheckedStart(null);
      setCheckedEnd(null);
    } else if (outcome.kind !== 'invalid') {
      setCheckedStart(minutesToSlotHHMM(outcome.start));
      setCheckedEnd(minutesToSlotHHMM(outcome.end));
    } else {
      setCheckedStart(null);
      setCheckedEnd(null);
    }
  }, [outcome]);

  if (!outcome) return null;

  const handleExplain = async () => {
    if (loading) return;
    if (checkedStart === null || checkedEnd === null) return;
    const input: ExplainInput = toExplainInput(outcome, 'R-204', checkedStart, checkedEnd);
    setLoading(true);
    const text = await explainAvailability(input, mockMode);
    setExplanation(text);
    setLoading(false);
  };

  return (
    <section aria-label="AI explanation" className="flex flex-col gap-3">
      <button
        type="button"
        onClick={handleExplain}
        disabled={loading}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Sparkles className="h-4 w-4 text-slate-500" />
        {loading ? 'Generating explanation…' : 'Explain availability'}
      </button>

      {explanation !== null && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
          <p className="text-xs font-medium text-slate-500">
            AI-generated explanation (mock). The status above is the confirmed result.
          </p>
          <p className="mt-1.5 text-sm text-slate-700">{explanation}</p>
        </div>
      )}
    </section>
  );
}
