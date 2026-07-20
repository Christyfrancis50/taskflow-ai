"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
} from "lucide-react";

import type { CalendarTask } from "./CalendarGrid";

type SelectedDayTasksProps = {
  selectedDate: Date | null;
  tasks: CalendarTask[];
  onAddTask: () => void;
};

const getPriorityBadgeClass = (
  priority: string
) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "bg-red-500/15 text-red-400";

    case "medium":
      return "bg-yellow-500/15 text-yellow-400";

    case "low":
      return "bg-green-500/15 text-green-400";

    default:
      return "bg-blue-500/15 text-blue-400";
  }
};

export default function SelectedDayTasks({
  selectedDate,
  tasks,
  onAddTask,
}: SelectedDayTasksProps) {
  if (!selectedDate) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
            <CalendarDays size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Select a date
            </h2>

            <p className="text-sm text-slate-400">
              Click any calendar day to view or add tasks.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const formattedDate =
    selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-blue-400">
            Selected date
          </p>

          <h2 className="mt-1 text-xl font-bold text-white">
            {formattedDate}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {tasks.length}{" "}
            {tasks.length === 1 ? "task" : "tasks"}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:from-blue-500 hover:to-indigo-500"
        >
          <Plus size={17} />
          Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
          <CalendarDays className="mx-auto text-slate-500" />

          <p className="mt-3 font-medium text-slate-300">
            No tasks scheduled
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Add a task for this selected date.
          </p>

          <button
            type="button"
            onClick={onAddTask}
            className="mx-auto mt-5 flex items-center gap-2 rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
          >
            <Plus size={16} />
            Create first task
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const completed =
              task.status === "completed";

            return (
              <div
                key={task.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3
                    className={`font-semibold ${
                      completed
                        ? "text-slate-500 line-through"
                        : "text-white"
                    }`}
                  >
                    {task.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getPriorityBadgeClass(
                        task.priority
                      )}`}
                    >
                      {task.priority} priority
                    </span>
                  </div>
                </div>

                <div
                  className={`flex w-fit shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
                    completed
                      ? "bg-green-500/15 text-green-400"
                      : "bg-yellow-500/15 text-yellow-400"
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <Clock size={14} />
                  )}

                  {completed ? "Completed" : "Pending"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}