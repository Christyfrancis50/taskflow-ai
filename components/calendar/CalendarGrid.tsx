import CalendarDay from "./CalendarDay";

export type CalendarTask = {
  id: string;
  title: string;
  priority: string;
  status: string;
  due_date: string | null;
};

type CalendarGridProps = {
  currentDate: Date;
  tasks: CalendarTask[];
  onSelectDate: (
    date: Date,
    tasks: CalendarTask[]
  ) => void;
};

const weekDays = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

export default function CalendarGrid({
  currentDate,
  tasks,
  onSelectDate,
}: CalendarGridProps) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const today = new Date();

  const cells: (number | null)[] = [];

  for (let index = 0; index < firstDay; index++) {
    cells.push(null);
  }

  for (let day = 1; day <= totalDays; day++) {
    cells.push(day);
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const getTasksForDay = (
    day: number
  ): CalendarTask[] => {
    return tasks.filter((task) => {
      if (!task.due_date) {
        return false;
      }

      const taskDate = new Date(
        `${task.due_date}T00:00:00`
      );

      return (
        taskDate.getDate() === day &&
        taskDate.getMonth() === month &&
        taskDate.getFullYear() === year
      );
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="grid min-w-[700px] grid-cols-7 border-b border-slate-800 bg-slate-950/50">
        {weekDays.map((day) => (
          <div
            key={day}
            className="p-3 text-center text-sm font-semibold text-slate-400"
          >
            <span className="hidden sm:inline">
              {day}
            </span>

            <span className="sm:hidden">
              {day.charAt(0)}
            </span>
          </div>
        ))}
      </div>

      <div className="grid min-w-[700px] grid-cols-7 gap-2 p-4">
        {cells.map((day, index) => {
          const dayTasks = day
            ? getTasksForDay(day)
            : [];

          return (
            <CalendarDay
              key={`${day}-${index}`}
              day={day}
              tasks={dayTasks}
              isToday={
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear()
              }
              onSelectDay={
                day
                  ? () => {
                      const selectedDate = new Date(
                        year,
                        month,
                        day
                      );

                      onSelectDate(
                        selectedDate,
                        dayTasks
                      );
                    }
                  : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}