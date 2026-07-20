"use client";

import { motion } from "motion/react";
import {
  CheckCircle2,
  CircleDashed,
  ClipboardList,
  Flame,
} from "lucide-react";

import AnimatedCounter from "./AnimatedCounter";

type StatsCardsProps = {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  highPriorityTasks: number;
};

export default function StatsCards({
  totalTasks,
  completedTasks,
  pendingTasks,
  highPriorityTasks,
}: StatsCardsProps) {
  const stats = [
    {
      label: "Total Tasks",
      value: totalTasks,
      icon: ClipboardList,
      description: "All tasks in your workspace",
      iconClasses: "bg-blue-500/10 text-blue-400",
      glowClasses: "bg-blue-500/10",
      lineClasses: "from-blue-500 to-cyan-500",
    },
    {
      label: "Completed",
      value: completedTasks,
      icon: CheckCircle2,
      description: "Tasks successfully completed",
      iconClasses: "bg-green-500/10 text-green-400",
      glowClasses: "bg-green-500/10",
      lineClasses: "from-green-500 to-emerald-500",
    },
    {
      label: "Pending",
      value: pendingTasks,
      icon: CircleDashed,
      description: "Tasks waiting for completion",
      iconClasses: "bg-yellow-500/10 text-yellow-400",
      glowClasses: "bg-yellow-500/10",
      lineClasses: "from-yellow-500 to-orange-500",
    },
    {
      label: "High Priority",
      value: highPriorityTasks,
      icon: Flame,
      description: "Important pending tasks",
      iconClasses: "bg-red-500/10 text-red-400",
      glowClasses: "bg-red-500/10",
      lineClasses: "from-red-500 to-pink-500",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <motion.article
            key={stat.label}
            initial={{
              opacity: 0,
              y: 20,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            transition={{
              duration: 0.4,
              delay: index * 0.08,
            }}
            whileHover={{
              y: -5,
              scale: 1.02,
            }}
            className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-5 transition-shadow duration-300 hover:border-slate-700 hover:shadow-xl hover:shadow-black/20"
          >
            <div
              className={`absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl transition duration-300 group-hover:scale-125 ${stat.glowClasses}`}
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-400">
                  {stat.label}
                </p>

                <p className="mt-2 text-3xl font-bold text-white">
                  <AnimatedCounter value={stat.value} />
                </p>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {stat.description}
                </p>
              </div>

              <motion.div
                whileHover={{
                  rotate: 8,
                  scale: 1.08,
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                }}
                className={`shrink-0 rounded-xl p-3 ${stat.iconClasses}`}
              >
                <Icon size={22} />
              </motion.div>
            </div>

            <div
              className={`absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r transition-all duration-300 group-hover:w-full ${stat.lineClasses}`}
            />
          </motion.article>
        );
      })}
    </section>
  );
}