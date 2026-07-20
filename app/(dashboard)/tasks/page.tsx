"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { supabase } from "@/lib/supabase";

type TaskStatus = "pending" | "completed";
type TaskPriority = "low" | "medium" | "high";

type StatusFilter = "all" | TaskStatus;
type PriorityFilter = "all" | TaskPriority;
type SortOption =
  | "newest"
  | "oldest"
  | "due-date"
  | "priority";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
};

const priorityOrder: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("all");
  const [sortOption, setSortOption] =
    useState<SortOption>("newest");

  const [editingTask, setEditingTask] =
    useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] =
    useState("");
  const [editPriority, setEditPriority] =
    useState<TaskPriority>("medium");
  const [editDueDate, setEditDueDate] = useState("");

  const fetchTasks = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    setTasks((data as Task[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchQuery
      .trim()
      .toLowerCase();

    const result = tasks.filter((task) => {
      const matchesSearch =
        task.title
          .toLowerCase()
          .includes(normalizedSearch) ||
        (task.description ?? "")
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });

    return [...result].sort((firstTask, secondTask) => {
      if (sortOption === "oldest") {
        return (
          new Date(firstTask.created_at).getTime() -
          new Date(secondTask.created_at).getTime()
        );
      }

      if (sortOption === "due-date") {
        if (!firstTask.due_date) return 1;
        if (!secondTask.due_date) return -1;

        return (
          new Date(firstTask.due_date).getTime() -
          new Date(secondTask.due_date).getTime()
        );
      }

      if (sortOption === "priority") {
        return (
          priorityOrder[secondTask.priority] -
          priorityOrder[firstTask.priority]
        );
      }

      return (
        new Date(secondTask.created_at).getTime() -
        new Date(firstTask.created_at).getTime()
      );
    });
  }, [
    tasks,
    searchQuery,
    statusFilter,
    priorityFilter,
    sortOption,
  ]);

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "pending"
  ).length;

  const clearFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
    setSortOption("newest");
  };

  const handleToggleStatus = async (task: Task) => {
    const nextStatus: TaskStatus =
      task.status === "completed"
        ? "pending"
        : "completed";

    const { error } = await supabase
      .from("tasks")
      .update({
        status: nextStatus,
      })
      .eq("id", task.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((currentTask) =>
        currentTask.id === task.id
          ? {
              ...currentTask,
              status: nextStatus,
            }
          : currentTask
      )
    );

    toast.success(
      nextStatus === "completed"
        ? "Task completed"
        : "Task moved back to pending"
    );
  };

  const handleDeleteTask = async (taskId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", taskId);

    if (error) {
      toast.error(error.message);
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.filter(
        (task) => task.id !== taskId
      )
    );

    toast.success("Task deleted");
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description ?? "");
    setEditPriority(task.priority);
    setEditDueDate(task.due_date ?? "");
  };

  const closeEditModal = () => {
    setEditingTask(null);
    setEditTitle("");
    setEditDescription("");
    setEditPriority("medium");
    setEditDueDate("");
  };

  const handleUpdateTask = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingTask) return;

    if (!editTitle.trim()) {
      toast.error("Task title is required");
      return;
    }

    setUpdating(true);

    const updatedTask = {
      title: editTitle.trim(),
      description:
        editDescription.trim() || null,
      priority: editPriority,
      due_date: editDueDate || null,
    };

    const { error } = await supabase
      .from("tasks")
      .update(updatedTask)
      .eq("id", editingTask.id);

    setUpdating(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === editingTask.id
          ? {
              ...task,
              ...updatedTask,
            }
          : task
      )
    );

    toast.success("Task updated successfully");
    closeEditModal();
  };

  const isOverdue = (task: Task) => {
    if (
      !task.due_date ||
      task.status === "completed"
    ) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskDate = new Date(
      `${task.due_date}T00:00:00`
    );

    return taskDate < today;
  };

  const isDueToday = (task: Task) => {
    if (
      !task.due_date ||
      task.status === "completed"
    ) {
      return false;
    }

    const today = new Date();
    const taskDate = new Date(
      `${task.due_date}T00:00:00`
    );

    return (
      taskDate.getFullYear() ===
        today.getFullYear() &&
      taskDate.getMonth() === today.getMonth() &&
      taskDate.getDate() === today.getDate()
    );
  };

  const getPriorityClasses = (
    priority: TaskPriority
  ) => {
    if (priority === "high") {
      return "border-red-500/30 bg-red-500/15 text-red-400";
    }

    if (priority === "medium") {
      return "border-yellow-500/30 bg-yellow-500/15 text-yellow-400";
    }

    return "border-green-500/30 bg-green-500/15 text-green-400";
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 pb-8 pt-4 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-400">
              Task workspace
            </p>

            <h1 className="mt-1 text-3xl font-bold">
              My Tasks
            </h1>

            <p className="mt-2 text-slate-400">
              Search, organize and manage all your
              tasks from one place.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center">
              <p className="text-2xl font-bold">
                {tasks.length}
              </p>
              <p className="text-xs text-slate-400">
                Total
              </p>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center">
              <p className="text-2xl font-bold text-yellow-400">
                {pendingTasks}
              </p>
              <p className="text-xs text-slate-400">
                Pending
              </p>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center">
              <p className="text-2xl font-bold text-green-400">
                {completedTasks}
              </p>
              <p className="text-xs text-slate-400">
                Done
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <div className="grid gap-3 lg:grid-cols-[1fr_190px_190px_190px_auto]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              placeholder="Search by title or description..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-10 pr-3 outline-none transition focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as StatusFilter
              )
            }
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          >
            <option value="all">
              All statuses
            </option>
            <option value="pending">Pending</option>
            <option value="completed">
              Completed
            </option>
          </select>

          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(
                event.target.value as PriorityFilter
              )
            }
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          >
            <option value="all">
              All priorities
            </option>
            <option value="low">Low priority</option>
            <option value="medium">
              Medium priority
            </option>
            <option value="high">
              High priority
            </option>
          </select>

          <select
            value={sortOption}
            onChange={(event) =>
              setSortOption(
                event.target.value as SortOption
              )
            }
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          >
            <option value="newest">
              Newest first
            </option>
            <option value="oldest">
              Oldest first
            </option>
            <option value="due-date">
              Due date
            </option>
            <option value="priority">
              Priority
            </option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            Clear
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-5">
          <p className="text-sm text-slate-400">
            Showing {filteredTasks.length} of{" "}
            {tasks.length} tasks
          </p>

          <button
            type="button"
            onClick={fetchTasks}
            className="text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Refresh
          </button>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900"
            />
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-700 bg-slate-900 p-12 text-center">
          <ClipboardList
            size={42}
            className="mx-auto text-slate-500"
          />

          <h2 className="mt-4 text-xl font-semibold">
            No tasks found
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Create a task from the dashboard or change
            your current filters.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTasks.map((task, index) => {
            const overdue = isOverdue(task);
            const dueToday = isDueToday(task);

            return (
              <motion.article
                key={task.id}
                initial={{
                  opacity: 0,
                  y: 12,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: index * 0.04,
                }}
                className={`flex min-h-64 flex-col rounded-2xl border p-5 ${
                  overdue
                    ? "border-red-500/40 bg-red-500/5"
                    : dueToday
                      ? "border-yellow-500/40 bg-yellow-500/5"
                      : "border-slate-800 bg-slate-900"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    aria-label="Change task status"
                    onClick={() =>
                      handleToggleStatus(task)
                    }
                    className="mt-1 shrink-0 text-blue-400 transition hover:text-blue-300"
                  >
                    {task.status === "completed" ? (
                      <CheckCircle2 size={23} />
                    ) : (
                      <Circle size={23} />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h2
                      className={`break-words text-lg font-semibold ${
                        task.status === "completed"
                          ? "text-slate-500 line-through"
                          : "text-white"
                      }`}
                    >
                      {task.title}
                    </h2>

                    {task.description && (
                      <p className="mt-2 break-words text-sm text-slate-400">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 text-xs">
                  <span
                    className={`rounded-full border px-3 py-1 capitalize ${getPriorityClasses(
                      task.priority
                    )}`}
                  >
                    {task.priority} priority
                  </span>

                  <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 capitalize text-slate-300">
                    {task.status}
                  </span>

                  {task.due_date && (
                    <span
                      className={`rounded-full border px-3 py-1 ${
                        overdue
                          ? "border-red-500/30 bg-red-500/15 text-red-400"
                          : dueToday
                            ? "border-yellow-500/30 bg-yellow-500/15 text-yellow-400"
                            : "border-slate-700 bg-slate-800 text-slate-300"
                      }`}
                    >
                      {overdue
                        ? "Overdue: "
                        : dueToday
                          ? "Due today: "
                          : "Due: "}

                      {new Date(
                        `${task.due_date}T00:00:00`
                      ).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex gap-2 border-t border-slate-800 pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleStatus(task)
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium transition hover:bg-blue-700"
                  >
                    <CheckCircle2 size={16} />

                    {task.status === "completed"
                      ? "Undo"
                      : "Complete"}
                  </button>

                  <button
                    type="button"
                    aria-label="Edit task"
                    onClick={() =>
                      openEditModal(task)
                    }
                    className="rounded-lg bg-slate-700 p-2.5 transition hover:bg-slate-600"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    type="button"
                    aria-label="Delete task"
                    onClick={() =>
                      handleDeleteTask(task.id)
                    }
                    className="rounded-lg bg-red-500/15 p-2.5 text-red-400 transition hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </section>
      )}

      {editingTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4">
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  Edit Task
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Update the selected task.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close edit modal"
                onClick={closeEditModal}
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleUpdateTask}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-2 block text-sm font-medium"
                >
                  Task title
                </label>

                <input
                  id="edit-title"
                  type="text"
                  value={editTitle}
                  onChange={(event) =>
                    setEditTitle(event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-2 block text-sm font-medium"
                >
                  Description
                </label>

                <textarea
                  id="edit-description"
                  rows={4}
                  value={editDescription}
                  onChange={(event) =>
                    setEditDescription(
                      event.target.value
                    )
                  }
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-priority"
                  className="mb-2 block text-sm font-medium"
                >
                  Priority
                </label>

                <select
                  id="edit-priority"
                  value={editPriority}
                  onChange={(event) =>
                    setEditPriority(
                      event.target
                        .value as TaskPriority
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">
                    Medium
                  </option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-due-date"
                  className="mb-2 block text-sm font-medium"
                >
                  Due date
                </label>

                <input
                  id="edit-due-date"
                  type="date"
                  value={editDueDate}
                  onChange={(event) =>
                    setEditDueDate(
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="w-full rounded-lg bg-slate-700 py-3 font-semibold transition hover:bg-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updating
                    ? "Updating..."
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}