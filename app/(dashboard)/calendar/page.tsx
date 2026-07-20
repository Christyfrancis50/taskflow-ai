"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";

import AddCalendarTaskModal from "@/components/calendar/AddCalendarTaskModal";
import CalendarGrid, {
  CalendarTask,
} from "@/components/calendar/CalendarGrid";
import CalendarHeader from "@/components/calendar/CalendarHeader";
import SelectedDayTasks from "@/components/calendar/SelectedDayTasks";
import { supabase } from "@/lib/supabase";

type CreateCalendarTaskData = {
  title: string;
  description: string;
  priority: string;
  dueDate: string;
};

const getTasksForSelectedDate = (
  tasks: CalendarTask[],
  selectedDate: Date
) => {
  return tasks.filter((task) => {
    if (!task.due_date) {
      return false;
    }

    const taskDate = new Date(
      `${task.due_date}T00:00:00`
    );

    return (
      taskDate.getDate() === selectedDate.getDate() &&
      taskDate.getMonth() === selectedDate.getMonth() &&
      taskDate.getFullYear() ===
        selectedDate.getFullYear()
    );
  });
};

export default function CalendarPage() {
  const selectedDaySectionRef =
    useRef<HTMLDivElement | null>(null);

  const [currentDate, setCurrentDate] =
    useState<Date>(new Date());

  const [tasks, setTasks] = useState<
    CalendarTask[]
  >([]);

  const [selectedDate, setSelectedDate] =
    useState<Date | null>(null);

  const [selectedTasks, setSelectedTasks] =
    useState<CalendarTask[]>([]);

  const [loading, setLoading] =
    useState<boolean>(true);

  const [creating, setCreating] =
    useState<boolean>(false);

  const [taskModalOpen, setTaskModalOpen] =
    useState<boolean>(false);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        toast.error(
          "Please log in to view your calendar"
        );

        return;
      }

      const { data, error } = await supabase
        .from("tasks")
        .select(
          "id, title, priority, status, due_date"
        )
        .eq("user_id", user.id)
        .not("due_date", "is", null)
        .order("due_date", {
          ascending: true,
        });

      if (error) {
        throw error;
      }

      const calendarTasks =
        (data as CalendarTask[] | null) ?? [];

      setTasks(calendarTasks);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load calendar tasks";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (!selectedDate) {
      setSelectedTasks([]);
      return;
    }

    setSelectedTasks(
      getTasksForSelectedDate(tasks, selectedDate)
    );
  }, [tasks, selectedDate]);

  const previousMonth = () => {
    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() - 1,
        1
      );
    });

    setSelectedDate(null);
    setSelectedTasks([]);
    setTaskModalOpen(false);
  };

  const nextMonth = () => {
    setCurrentDate((previousDate) => {
      return new Date(
        previousDate.getFullYear(),
        previousDate.getMonth() + 1,
        1
      );
    });

    setSelectedDate(null);
    setSelectedTasks([]);
    setTaskModalOpen(false);
  };

  const goToToday = () => {
    const today = new Date();

    setCurrentDate(today);
    setSelectedDate(today);

    setSelectedTasks(
      getTasksForSelectedDate(tasks, today)
    );

    window.setTimeout(() => {
      selectedDaySectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleSelectDate = (
    date: Date,
    dateTasks: CalendarTask[]
  ) => {
    setSelectedDate(date);
    setSelectedTasks(dateTasks);

    /*
     * Automatically open the Add Task modal
     * whenever a calendar date is clicked.
     */
    setTaskModalOpen(true);

    /*
     * Also scroll toward the selected-day section.
     * This remains useful after the modal is closed.
     */
    window.setTimeout(() => {
      selectedDaySectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const openTaskModal = () => {
    if (!selectedDate) {
      toast.error("Please select a date first");
      return;
    }

    setTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    if (creating) {
      return;
    }

    setTaskModalOpen(false);

    window.setTimeout(() => {
      selectedDaySectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleCreateTask = async ({
    title,
    description,
    priority,
    dueDate,
  }: CreateCalendarTaskData): Promise<boolean> => {
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();

    if (!cleanTitle) {
      toast.error("Task title is required");
      return false;
    }

    if (!dueDate) {
      toast.error("Due date is required");
      return false;
    }

    try {
      setCreating(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        toast.error(
          "Please log in before creating a task"
        );

        return false;
      }

      const { data, error } = await supabase
        .from("tasks")
        .insert({
          title: cleanTitle,
          description: cleanDescription,
          priority,
          status: "pending",
          due_date: dueDate,
          user_id: user.id,
        })
        .select(
          "id, title, priority, status, due_date"
        )
        .single();

      if (error) {
        throw error;
      }

      const createdTask = data as CalendarTask;

      setTasks((currentTasks) => {
        return [...currentTasks, createdTask].sort(
          (firstTask, secondTask) => {
            const firstDate =
              firstTask.due_date ?? "";

            const secondDate =
              secondTask.due_date ?? "";

            return firstDate.localeCompare(secondDate);
          }
        );
      });

      toast.success("Task created successfully");

      setTaskModalOpen(false);

      window.setTimeout(() => {
        selectedDaySectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);

      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to create task";

      toast.error(message);

      return false;
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="space-y-6">
        <CalendarHeader
          currentDate={currentDate}
          onPreviousMonth={previousMonth}
          onNextMonth={nextMonth}
          onToday={goToToday}
        />

        {loading ? (
          <div className="flex min-h-96 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />

              <p className="mt-4 text-slate-400">
                Loading calendar tasks...
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <CalendarGrid
                currentDate={currentDate}
                tasks={tasks}
                onSelectDate={handleSelectDate}
              />
            </div>

            <div
              ref={selectedDaySectionRef}
              className="scroll-mt-6"
            >
              <SelectedDayTasks
                selectedDate={selectedDate}
                tasks={selectedTasks}
                onAddTask={openTaskModal}
              />
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-sm">
          <div className="flex items-center gap-2 text-slate-400">
            <span className="h-3 w-3 rounded-full bg-red-500" />
            High priority
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="h-3 w-3 rounded-full bg-yellow-500" />
            Medium priority
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="h-3 w-3 rounded-full bg-green-500" />
            Low priority
          </div>
        </div>
      </div>

      <AddCalendarTaskModal
        open={taskModalOpen}
        selectedDate={selectedDate}
        creating={creating}
        onClose={closeTaskModal}
        onCreateTask={handleCreateTask}
      />
    </>
  );
}