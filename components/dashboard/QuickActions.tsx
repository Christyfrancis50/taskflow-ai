"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Calendar,
  ClipboardList,
  Plus,
  BarChart3,
} from "lucide-react";

type QuickActionsProps = {
  onCreateTask: () => void;
};

const actions = [
  {
    title: "Analytics",
    description: "View reports",
    href: "/analytics",
    icon: BarChart3,
    color: "from-blue-500 to-cyan-500",
  },
  {
    title: "Calendar",
    description: "Upcoming tasks",
    href: "/calendar",
    icon: Calendar,
    color: "from-purple-500 to-pink-500",
  },
  {
    title: "Board",
    description: "Kanban board",
    href: "/board",
    icon: ClipboardList,
    color: "from-orange-500 to-red-500",
  },
];

export default function QuickActions({
  onCreateTask,
}: QuickActionsProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-6">
        <p className="text-sm text-blue-400">
          Productivity
        </p>

        <h2 className="text-2xl font-bold">
          Quick Actions
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.button
          whileHover={{ y: -4, scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCreateTask}
          className="rounded-xl border border-slate-700 bg-slate-800 p-5 text-left transition hover:border-blue-500"
        >
          <div className="mb-4 inline-flex rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 p-3">
            <Plus className="text-white" />
          </div>

          <h3 className="font-semibold">
            New Task
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Create a new task instantly
          </p>
        </motion.button>

        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <motion.div
              key={action.title}
              whileHover={{ y: -4, scale: 1.03 }}
            >
              <Link
                href={action.href}
                className="block rounded-xl border border-slate-700 bg-slate-800 p-5 transition hover:border-blue-500"
              >
                <div
                  className={`mb-4 inline-flex rounded-xl bg-gradient-to-r ${action.color} p-3`}
                >
                  <Icon className="text-white" />
                </div>

                <h3 className="font-semibold">
                  {action.title}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {action.description}
                </p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}