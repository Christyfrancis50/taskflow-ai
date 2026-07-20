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
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CircleDashed,
  ClipboardList,
  Flame,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { supabase } from "@/lib/supabase";

type TaskStatus = "pending" | "completed";
type TaskPriority = "low" | "medium" | "high";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
};

type DailyActivity = {
  date: string;
  label: string;
  created: number;
  completed: number;
};

export default function AnalyticsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", {
        ascending: true,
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

  const completedTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.status === "completed"
      ).length,
    [tasks]
  );

  const pendingTasks = useMemo(
    () =>
      tasks.filter(
        (task) => task.status === "pending"
      ).length,
    [tasks]
  );

  const highPriorityTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.priority === "high" &&
          task.status === "pending"
      ).length,
    [tasks]
  );

  const overdueTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks.filter((task) => {
      if (
        !task.due_date ||
        task.status === "completed"
      ) {
        return false;
      }

      const dueDate = new Date(
        `${task.due_date}T00:00:00`
      );

      return dueDate < today;
    }).length;
  }, [tasks]);

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round(
          (completedTasks / tasks.length) * 100
        );

  const statusChartData = useMemo(
    () => [
      {
        name: "Completed",
        value: completedTasks,
      },
      {
        name: "Pending",
        value: pendingTasks,
      },
    ],
    [completedTasks, pendingTasks]
  );

  const priorityChartData = useMemo(
    () => [
      {
        name: "Low",
        tasks: tasks.filter(
          (task) => task.priority === "low"
        ).length,
      },
      {
        name: "Medium",
        tasks: tasks.filter(
          (task) => task.priority === "medium"
        ).length,
      },
      {
        name: "High",
        tasks: tasks.filter(
          (task) => task.priority === "high"
        ).length,
      },
    ],
    [tasks]
  );

  const weeklyActivity = useMemo<DailyActivity[]>(() => {
    const result: DailyActivity[] = [];

    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - index);
      date.setHours(0, 0, 0, 0);

      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const created = tasks.filter((task) => {
        const createdAt = new Date(task.created_at);

        return (
          createdAt >= date &&
          createdAt < nextDate
        );
      }).length;

      /*
        Your current tasks table does not have
        completed_at, so this value represents tasks
        currently completed that were created that day.
      */
      const completed = tasks.filter((task) => {
        const createdAt = new Date(task.created_at);

        return (
          task.status === "completed" &&
          createdAt >= date &&
          createdAt < nextDate
        );
      }).length;

      result.push({
        date: date.toISOString(),
        label: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        created,
        completed,
      });
    }

    return result;
  }, [tasks]);

  const productivityMessage = useMemo(() => {
    if (tasks.length === 0) {
      return "Create your first task to begin tracking productivity.";
    }

    if (completionRate >= 80) {
      return "Excellent work. You are completing most of your assigned tasks.";
    }

    if (completionRate >= 50) {
      return "Good progress. Keep completing your pending tasks.";
    }

    if (overdueTasks > 0) {
      return `You have ${overdueTasks} overdue task${
        overdueTasks === 1 ? "" : "s"
      } that need attention.`;
    }

    return "You have several pending tasks. Focus on one task at a time.";
  }, [
    tasks.length,
    completionRate,
    overdueTasks,
  ]);

  const pieColors = ["#22c55e", "#f59e0b"];

  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 pb-8 pt-4 sm:px-6">
        <div className="h-48 animate-pulse rounded-3xl bg-slate-900" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-slate-900"
            />
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="h-96 animate-pulse rounded-2xl bg-slate-900" />

          <div className="h-96 animate-pulse rounded-2xl bg-slate-900" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-6 px-4 pb-8 pt-4 sm:px-6">
      {/* Analytics banner */}

      <motion.section
        initial={{
          opacity: 0,
          y: 16,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.4,
        }}
        className="overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-slate-900 to-purple-600/10 p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-400">
              <TrendingUp size={18} />
              Productivity analytics
            </div>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Understand your task performance.
            </h1>

            <p className="mt-3 max-w-2xl text-slate-400">
              Review your completion rate, task
              priorities, overdue work and weekly
              activity.
            </p>

            <div className="mt-5 rounded-xl border border-slate-700/70 bg-slate-950/50 p-4">
              <p className="text-sm text-slate-300">
                {productivityMessage}
              </p>
            </div>
          </div>

          <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-full border-[10px] border-blue-500/20 bg-slate-950">
            <div className="text-center">
              <p className="text-4xl font-bold">
                {completionRate}%
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Completion rate
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Summary cards */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: tasks.length,
            icon: ClipboardList,
            description: "All created tasks",
          },
          {
            label: "Completed",
            value: completedTasks,
            icon: CheckCircle2,
            description: "Finished tasks",
          },
          {
            label: "Pending",
            value: pendingTasks,
            icon: CircleDashed,
            description: "Tasks still in progress",
          },
          {
            label: "Overdue",
            value: overdueTasks,
            icon: AlertTriangle,
            description: "Tasks past due date",
          },
        ].map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.article
              key={stat.label}
              initial={{
                opacity: 0,
                y: 14,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: index * 0.08,
              }}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {stat.value}
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.description}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
                  <Icon size={22} />
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* Status and priority charts */}

      <section className="grid gap-6 xl:grid-cols-2">
        <motion.article
          initial={{
            opacity: 0,
            x: -15,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              Task Status
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Completed tasks compared with pending
              tasks.
            </p>
          </div>

          {tasks.length === 0 ? (
            <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-slate-700">
              <p className="text-sm text-slate-400">
                No task data available.
              </p>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {statusChartData.map(
                      (entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            pieColors[
                              index % pieColors.length
                            ]
                          }
                        />
                      )
                    )}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid #334155",
                      borderRadius: "12px",
                    }}
                  />

                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.article>

        <motion.article
          initial={{
            opacity: 0,
            x: 15,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              Priority Distribution
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Number of low, medium and high-priority
              tasks.
            </p>
          </div>

          <div className="h-72">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart data={priorityChartData}>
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
                  cursor={{
                    fill: "rgba(51, 65, 85, 0.25)",
                  }}
                  contentStyle={{
                    background: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                />

                <Bar
                  dataKey="tasks"
                  fill="#3b82f6"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.article>
      </section>

      {/* Weekly activity */}

      <motion.section
        initial={{
          opacity: 0,
          y: 16,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
      >
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              Weekly Activity
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Tasks created during the last seven days.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-300">
            <BarChart3
              size={17}
              className="text-blue-400"
            />

            Last 7 days
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart data={weeklyActivity}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#334155"
              />

              <XAxis
                dataKey="label"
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
                contentStyle={{
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                }}
              />

              <Legend />

              <Line
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                }}
              />

              <Line
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#22c55e"
                strokeWidth={3}
                dot={{
                  r: 4,
                }}
                activeDot={{
                  r: 6,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.section>

      {/* Productivity details */}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <CheckCircle2 className="text-green-400" />

          <p className="mt-4 text-sm text-slate-400">
            Completion rate
          </p>

          <p className="mt-1 text-2xl font-bold">
            {completionRate}%
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <CircleDashed className="text-yellow-400" />

          <p className="mt-4 text-sm text-slate-400">
            Pending workload
          </p>

          <p className="mt-1 text-2xl font-bold">
            {pendingTasks}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <Flame className="text-red-400" />

          <p className="mt-4 text-sm text-slate-400">
            High-priority pending
          </p>

          <p className="mt-1 text-2xl font-bold">
            {highPriorityTasks}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <AlertTriangle className="text-orange-400" />

          <p className="mt-4 text-sm text-slate-400">
            Overdue tasks
          </p>

          <p className="mt-1 text-2xl font-bold">
            {overdueTasks}
          </p>
        </div>
      </section>
    </div>
  );
}