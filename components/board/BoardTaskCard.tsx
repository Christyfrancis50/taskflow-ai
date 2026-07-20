"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  GripVertical,
} from "lucide-react";

export type BoardTaskStatus =
  | "pending"
  | "in_progress"
  | "completed";

export type BoardTask = {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: BoardTaskStatus;
  due_date: string | null;
};

type BoardTaskCardProps = {
  task: BoardTask;
  dragging: boolean;
  onDragStart: (task: BoardTask) => void;
  onDragEnd: () => void;
};

const getPriorityClass = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "border-red-500/30 bg-red-500/10 text-red-400";

    case "medium":
      return "border-yellow-500/30 bg-yellow-500/10 text-yellow-400";

    case "low":
      return "border-green-500/30 bg-green-500/10 text-green-400";

    default:
      return "border-blue-500/30 bg-blue-500/10 text-blue-400";
  }
};

const formatDueDate = (dueDate: string | null) => {
  if (!dueDate) {
    return "No due date";
  }

  const date = new Date(`${dueDate}T00:00:00`);

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const isTaskOverdue = (task: BoardTask) => {
  if (!task.due_date || task.status === "completed") {
    return false;
  }

  const dueDate = new Date(`${task.due_date}T23:59:59`);
  const today = new Date();

  return dueDate.getTime() < today.getTime();
};

export default function BoardTaskCard({
  task,
  dragging,
  onDragStart,
  onDragEnd,
}: BoardTaskCardProps) {
  const overdue = isTaskOverdue(task);

  return (
    <article
      draggable
      onDragStart={() => onDragStart(task)}
      onDragEnd={onDragEnd}
      className={`cursor-grab rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-lg transition active:cursor-grabbing ${
        dragging
          ? "scale-[0.98] opacity-50"
          : "hover:-translate-y-0.5 hover:border-blue-500/60"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3
            className={`font-semibold ${
              task.status === "completed"
                ? "text-slate-500 line-through"
                : "text-white"
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
              {task.description}
            </p>
          )}
        </div>

        <GripVertical
          size={18}
          className="shrink-0 text-slate-600"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${getPriorityClass(
            task.priority
          )}`}
        >
          {task.priority} priority
        </span>

        {task.status === "completed" && (
          <span className="flex items-center gap-1 rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-xs font-medium text-green-400">
            <CheckCircle2 size={13} />
            Done
          </span>
        )}
      </div>

      <div
        className={`mt-4 flex items-center gap-2 border-t border-slate-800 pt-3 text-xs ${
          overdue ? "text-red-400" : "text-slate-500"
        }`}
      >
        {overdue ? (
          <Clock3 size={14} />
        ) : (
          <CalendarDays size={14} />
        )}

        <span>
          {overdue ? "Overdue: " : "Due: "}
          {formatDueDate(task.due_date)}
        </span>
      </div>
    </article>
  );
}