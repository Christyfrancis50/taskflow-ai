"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { motion } from "motion/react";
import { Search, X } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { supabase } from "@/lib/supabase";
import AnimatedCounter from "@/components/dashboard/AnimatedCounter";
import StatsCards from "@/components/dashboard/StatsCards";
import ProgressRing from "@/components/dashboard/ProgressRing";
import ProductivityStreak from "@/components/dashboard/ProductivityStreak";
import QuickActions from "@/components/dashboard/QuickActions";

type TaskStatus = "pending" | "completed";
type TaskPriority = "low" | "medium" | "high";
type StatusFilter = "all" | TaskStatus;
type PriorityFilter = "all" | TaskPriority;

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  // const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<TaskPriority>("medium");
  const [editDueDate, setEditDueDate] = useState("");

  const fetchTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    setTasks((data as Task[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session?.user) {
        await supabase.auth.signOut({ scope: "local" });
        toast.error("Please login to access the dashboard");
        router.replace("/login");
        return;
      }

      setUserId(session.user.id);
      setUserEmail(session.user.email ?? "");
      await fetchTasks();
    };

    loadDashboard();
  }, [fetchTasks, router]);

  const handleCreateTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!userId) {
      toast.error("User session not found");
      return;
    }

    setCreating(true);

    const { error } = await supabase.from("tasks").insert({
      user_id: userId,
      title: title.trim(),
      description: description.trim() || null,
      priority,
      due_date: dueDate || null,
      status: "pending",
    });

    setCreating(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Task created successfully");
    setTitle("");
    setDescription("");
    setPriority("medium");
    setDueDate("");
    await fetchTasks();
  };

  const handleDeleteTask = async (taskId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      toast.error(error.message);
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId),
    );

    toast.success("Task deleted");
  };

  const handleToggleStatus = async (task: Task) => {
    const nextStatus: TaskStatus =
      task.status === "completed" ? "pending" : "completed";

    const { error } = await supabase
      .from("tasks")
      .update({ status: nextStatus })
      .eq("id", task.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((currentTask) =>
        currentTask.id === task.id
          ? { ...currentTask, status: nextStatus }
          : currentTask,
      ),
    );

    toast.success(
      nextStatus === "completed" ? "Task completed" : "Task marked as pending",
    );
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

  const handleUpdateTask = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingTask) return;

    if (!editTitle.trim()) {
      toast.error("Task title is required");
      return;
    }

    setUpdating(true);

    const updatedTask = {
      title: editTitle.trim(),
      description: editDescription.trim() || null,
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
        task.id === editingTask.id ? { ...task, ...updatedTask } : task,
      ),
    );

    toast.success("Task updated successfully");
    closeEditModal();
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Logged out successfully");
    router.replace("/login");
  };

  const handleQuickCreate = () => {
    document.getElementById("title")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    (document.getElementById("title") as HTMLInputElement | null)?.focus();
  };

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(normalizedSearch) ||
        (task.description ?? "").toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  const completedTasks = tasks.filter(
    (task) => task.status === "completed",
  ).length;

  const pendingTasks = tasks.filter((task) => task.status === "pending").length;

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "high" && task.status === "pending",
  ).length;

  const completionRate =
    tasks.length === 0 ? 0 : Math.round((completedTasks / tasks.length) * 100);
  const productivityStreak = completedTasks;

  const chartData = useMemo(
    () => [
      { name: "Total", tasks: tasks.length },
      { name: "Pending", tasks: pendingTasks },
      { name: "Completed", tasks: completedTasks },
      { name: "High", tasks: highPriorityTasks },
    ],
    [tasks.length, pendingTasks, completedTasks, highPriorityTasks],
  );

  const isOverdue = (task: Task) => {
    if (!task.due_date || task.status === "completed") {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskDate = new Date(`${task.due_date}T00:00:00`);

    return taskDate < today;
  };

  const isDueToday = (task: Task) => {
    if (!task.due_date || task.status === "completed") {
      return false;
    }

    const today = new Date();
    const taskDate = new Date(`${task.due_date}T00:00:00`);

    return (
      taskDate.getFullYear() === today.getFullYear() &&
      taskDate.getMonth() === today.getMonth() &&
      taskDate.getDate() === today.getDate()
    );
  };

  const getPriorityClasses = (taskPriority: TaskPriority) => {
    if (taskPriority === "high") {
      return "border-red-500/30 bg-red-500/15 text-red-400";
    }

    if (taskPriority === "medium") {
      return "border-yellow-500/30 bg-yellow-500/15 text-yellow-400";
    }

    return "border-green-500/30 bg-green-500/15 text-green-400";
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 pb-6 pt-4 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-slate-900 to-purple-600/10 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-400">
              Productivity overview
            </p>
            <h2 className="text-3xl font-bold">
              Keep your work moving forward.
            </h2>
            <p className="mt-3 max-w-xl text-slate-400">
              You have {pendingTasks} pending task
              {pendingTasks === 1 ? "" : "s"} and {highPriorityTasks}{" "}
              high-priority task
              {highPriorityTasks === 1 ? "" : "s"}.
            </p>
          </div>

          <div className="rounded-full bg-slate-950/70 p-2 shadow-2xl shadow-blue-950/40">
            <ProgressRing value={completionRate} />
          </div>
        </div>
      </motion.section>

      <StatsCards
        totalTasks={tasks.length}
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        highPriorityTasks={highPriorityTasks}
      />

      <ProductivityStreak streak={productivityStreak} />

      <QuickActions onCreateTask={handleQuickCreate} />

      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
      >
        <div className="mb-6">
          <h2 className="text-xl font-bold">Task Overview</h2>
          <p className="mt-1 text-sm text-slate-400">
            A summary of your current workload.
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#334155"
              />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                stroke="#94a3b8"
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                stroke="#94a3b8"
              />
              <Tooltip
                cursor={{ fill: "rgba(51, 65, 85, 0.25)" }}
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                }}
              />
              <Bar dataKey="tasks" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <motion.aside
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="h-fit rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="text-2xl font-bold">Create Task</h2>
          <p className="mb-6 mt-1 text-sm text-slate-400">
            Add a new task to your workspace.
          </p>

          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-medium">
                Task title
              </label>
              <input
                id="title"
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Enter task description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="priority"
                className="mb-2 block text-sm font-medium"
              >
                Priority
              </label>
              <select
                id="priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as TaskPriority)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="dueDate"
                className="mb-2 block text-sm font-medium"
              >
                Due date
              </label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create Task"}
            </button>
          </form>
        </motion.aside>

        <motion.section
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Your Tasks</h2>
            <p className="mt-1 text-sm text-slate-400">
              Showing {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>

          <div className="mb-6 grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-10 pr-3 outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value as PriorityFilter)
              }
              className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
            >
              <option value="all">All priorities</option>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-32 animate-pulse rounded-xl bg-slate-800"
                />
              ))}
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
              <h3 className="text-lg font-semibold">No tasks found</h3>
              <p className="mt-2 text-sm text-slate-400">
                Create a task or change your filters.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map((task, index) => {
                const overdue = isOverdue(task);
                const dueToday = isDueToday(task);

                return (
                  <motion.article
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className={`rounded-xl border p-5 transition ${
                      overdue
                        ? "border-red-500/40 bg-red-500/5"
                        : dueToday
                          ? "border-yellow-500/40 bg-yellow-500/5"
                          : "border-slate-800 bg-slate-950"
                    }`}
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0">
                        <h3
                          className={`break-words text-lg font-semibold ${
                            task.status === "completed"
                              ? "text-slate-500 line-through"
                              : "text-white"
                          }`}
                        >
                          {task.title}
                        </h3>

                        {task.description && (
                          <p className="mt-2 break-words text-sm text-slate-400">
                            {task.description}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap gap-2 text-xs">
                          <span
                            className={`rounded-full border px-3 py-1 capitalize ${getPriorityClasses(
                              task.priority,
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
                                `${task.due_date}T00:00:00`,
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(task)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium transition hover:bg-blue-700"
                        >
                          {task.status === "completed" ? "Undo" : "Complete"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          className="rounded-lg bg-slate-700 px-3 py-2 text-sm font-medium transition hover:bg-slate-600"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          className="rounded-lg bg-red-500 px-3 py-2 text-sm font-medium transition hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </motion.section>
      </section>

      {editingTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Edit Task</h2>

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

            <form onSubmit={handleUpdateTask} className="space-y-4">
              <input
                type="text"
                placeholder="Task title"
                value={editTitle}
                onChange={(event) => setEditTitle(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              />

              <textarea
                rows={4}
                placeholder="Description"
                value={editDescription}
                onChange={(event) => setEditDescription(event.target.value)}
                className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              />

              <select
                value={editPriority}
                onChange={(event) =>
                  setEditPriority(event.target.value as TaskPriority)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>

              <input
                type="date"
                value={editDueDate}
                onChange={(event) => setEditDueDate(event.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
              />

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
                  {updating ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
