import { addDaysToDateString, type RecurrenceFreq } from "@schedule-app/shared";

const MAX_HORIZON_DAYS = 366;

const FREQ_LABEL: Record<RecurrenceFreq, string> = { daily: "매일", weekly: "매주", monthly: "매월" };

interface EventRecurrenceFieldsProps {
  startDate: string;
  freq: RecurrenceFreq | "none";
  until: string;
  onFreqChange: (freq: RecurrenceFreq | "none") => void;
  onUntilChange: (until: string) => void;
}

/** CAL-09: repeat frequency + end date, shown only when creating a new event. */
export function EventRecurrenceFields({ startDate, freq, until, onFreqChange, onUntilChange }: EventRecurrenceFieldsProps) {
  const maxUntil = addDaysToDateString(startDate, MAX_HORIZON_DAYS);

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-gray-600">반복</span>
      <select
        value={freq}
        onChange={(e) => onFreqChange(e.target.value as RecurrenceFreq | "none")}
        className="rounded border border-gray-300 px-2 py-1.5 text-sm"
      >
        <option value="none">안함</option>
        {(Object.keys(FREQ_LABEL) as RecurrenceFreq[]).map((f) => (
          <option key={f} value={f}>
            {FREQ_LABEL[f]}
          </option>
        ))}
      </select>
      {freq !== "none" && (
        <>
          <span className="text-gray-400">~</span>
          <input
            type="date"
            value={until}
            min={startDate}
            max={maxUntil}
            onChange={(e) => onUntilChange(e.target.value)}
            className="rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
          <span className="text-xs text-gray-400">까지 (최대 1년)</span>
        </>
      )}
    </div>
  );
}
