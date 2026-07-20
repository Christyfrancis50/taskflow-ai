type CalendarTask = {
  id: string;
  title: string;
  priority: string;
  status: string;
  due_date: string | null;
};

type CalendarDayProps = {
  day: number | null;
  isToday?: boolean;
  tasks?: CalendarTask[];
  onSelectDay?: () => void;
};

const getPriorityClass = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "bg-red-500";

    case "medium":
      return "bg-yellow-500";

    case "low":
      return "bg-green-500";

    default:
      return "bg-blue-500";
  }
};

export default function CalendarDay({
  day,
  isToday = false,
  tasks = [],
  onSelectDay,
}: CalendarDayProps) {
  if (day === null) {
    return (
      <div className="min-h-28 rounded-xl border border-transparent" />
    );
  }

  return (
    <button
      type="button"
      onClick={onSelectDay}
      className={`min-h-28 rounded-xl border p-2 text-left transition ${
        isToday
          ? "border-blue-500 bg-blue-500/15"
          : "border-slate-800 bg-slate-950/50 hover:border-blue-500 hover:bg-slate-800"
      }`}
    >
      <div className="mb-2 flex items-center justify-between">
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${
            isToday
              ? "bg-blue-600 text-white"
              : "text-slate-300"
          }`}
        >
          {day}
        </span>

        {tasks.length > 0 && (
          <span className="text-xs text-slate-500">
            {tasks.length}
          </span>
        )}
      </div>

      <div className="space-y-1">
        {tasks.slice(0, 3).map((task) => (
          <div
            key={task.id}
            className={`flex items-center gap-2 rounded-md px-2 py-1 text-xs ${
              task.status === "completed"
                ? "bg-green-500/10 text-green-300"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${getPriorityClass(
                task.priority
              )}`}
            />

            <span
              className={`truncate ${
                task.status === "completed"
                  ? "line-through opacity-70"
                  : ""
              }`}
            >
              {task.title}
            </span>
          </div>
        ))}

        {tasks.length > 3 && (
          <p className="px-2 text-xs text-slate-500">
            +{tasks.length - 3} more
          </p>
        )}
      </div>
    </button>
  );
}