"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type CalendarHeaderProps = {
  currentDate: Date;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
};

export default function CalendarHeader({
  currentDate,
  onPreviousMonth,
  onNextMonth,
  onToday,
}: CalendarHeaderProps) {
  const safeDate =
    currentDate instanceof Date
      ? currentDate
      : new Date();

  const monthName = safeDate.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm text-blue-400">
          Task schedule
        </p>

        <h1 className="mt-1 text-3xl font-bold text-white">
          {monthName}
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          View tasks according to their due dates.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToday}
          className="rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:bg-slate-800 hover:text-white"
        >
          Today
        </button>

        <button
          type="button"
          aria-label="Previous month"
          onClick={onPreviousMonth}
          className="rounded-xl border border-slate-700 p-3 text-slate-300 transition hover:border-blue-500 hover:bg-slate-800 hover:text-white"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          aria-label="Next month"
          onClick={onNextMonth}
          className="rounded-xl border border-slate-700 p-3 text-slate-300 transition hover:border-blue-500 hover:bg-slate-800 hover:text-white"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}