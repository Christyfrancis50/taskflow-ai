"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  KanbanSquare,
  RefreshCw,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";

import BoardColumn from "@/components/board/BoardColumn";
import type {
  BoardTask,
  BoardTaskStatus,
} from "@/components/board/BoardTaskCard";
import { supabase } from "@/lib/supabase";

type BoardColumnData = {
  title: string;
  description: string;
  status: BoardTaskStatus;
};

const boardColumns: BoardColumnData[] = [
  {
    title: "To Do",
    description: "Tasks waiting to be started",
    status: "pending",
  },
  {
    title: "In Progress",
    description: "Tasks currently being worked on",
    status: "in_progress",
  },
  {
    title: "Completed",
    description: "Tasks successfully finished",
    status: "completed",
  },
];

const normalizeTaskStatus = (
  status: string | null
): BoardTaskStatus => {
  if (status === "completed") {
    return "completed";
  }

  if (status === "in_progress") {
    return "in_progress";
  }

  return "pending";
};

export default function BoardPage() {
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [draggingTask, setDraggingTask] =
    useState<BoardTask | null>(null);

  const [
    activeDropStatus,
    setActiveDropStatus,
  ] = useState<BoardTaskStatus | null>(null);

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
          "Please log in to view your board"
        );
        return;
      }

      const { data, error } = await supabase
        .from("tasks")
        .select(
          "id, title, description, priority, status, due_date"
        )
        .eq("user_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        throw error;
      }

      const normalizedTasks: BoardTask[] = (
        data ?? []
      ).map((task) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        priority: task.priority ?? "medium",
        status: normalizeTaskStatus(task.status),
        due_date: task.due_date,
      }));

      setTasks(normalizedTasks);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to load board tasks";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery =
      searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return tasks;
    }

    return tasks.filter((task) => {
      const titleMatches = task.title
        .toLowerCase()
        .includes(normalizedQuery);

      const descriptionMatches =
        task.description
          ?.toLowerCase()
          .includes(normalizedQuery) ?? false;

      const priorityMatches = task.priority
        .toLowerCase()
        .includes(normalizedQuery);

      return (
        titleMatches ||
        descriptionMatches ||
        priorityMatches
      );
    });
  }, [searchQuery, tasks]);

  const getTasksByStatus = (
    status: BoardTaskStatus
  ) => {
    return filteredTasks.filter(
      (task) => task.status === status
    );
  };

  const handleDragStart = (task: BoardTask) => {
    if (updating) {
      return;
    }

    setDraggingTask(task);
  };

  const handleDragEnd = () => {
    setDraggingTask(null);
    setActiveDropStatus(null);
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    status: BoardTaskStatus
  ) => {
    event.preventDefault();

    if (!draggingTask || updating) {
      return;
    }

    event.dataTransfer.dropEffect = "move";
    setActiveDropStatus(status);
  };

  const handleDragLeave = () => {
    setActiveDropStatus(null);
  };

  const handleDrop = async (
    event: React.DragEvent<HTMLDivElement>,
    newStatus: BoardTaskStatus
  ) => {
    event.preventDefault();

    setActiveDropStatus(null);

    if (!draggingTask || updating) {
      return;
    }

    if (draggingTask.status === newStatus) {
      setDraggingTask(null);
      return;
    }

    const originalStatus = draggingTask.status;
    const taskId = draggingTask.id;

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: newStatus,
            }
          : task
      )
    );

    setDraggingTask(null);

    try {
      setUpdating(true);

      const { error } = await supabase
        .from("tasks")
        .update({
          status: newStatus,
        })
        .eq("id", taskId);

      if (error) {
        throw error;
      }

      const statusLabel =
        newStatus === "pending"
          ? "To Do"
          : newStatus === "in_progress"
            ? "In Progress"
            : "Completed";

      toast.success(
        `Task moved to ${statusLabel}`
      );
    } catch (error) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                status: originalStatus,
              }
            : task
        )
      );

      const message =
        error instanceof Error
          ? error.message
          : "Unable to update task status";

      toast.error(message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
            <KanbanSquare size={25} />
          </div>

          <div>
            <p className="text-sm font-medium text-blue-400">
              Workflow management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-white">
              Kanban Board
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Drag tasks between columns to update
              their progress.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchTasks}
          disabled={loading || updating}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 transition hover:border-blue-500 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="search"
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            placeholder="Search board tasks..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
          />
        </div>
      </section>

      {updating && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-400">
          Updating task status...
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[500px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />

            <p className="mt-4 text-slate-400">
              Loading board tasks...
            </p>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-3">
          {boardColumns.map((column) => (
            <BoardColumn
              key={column.status}
              title={column.title}
              description={column.description}
              status={column.status}
              tasks={getTasksByStatus(
                column.status
              )}
              draggingTaskId={
                draggingTask?.id ?? null
              }
              activeDropStatus={
                activeDropStatus
              }
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            />
          ))}
        </div>
      )}
    </div>
  );
}