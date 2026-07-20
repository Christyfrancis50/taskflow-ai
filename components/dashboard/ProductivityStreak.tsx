"use client";

import { motion } from "motion/react";
import { Flame, Trophy } from "lucide-react";

import AnimatedCounter from "./AnimatedCounter";

type ProductivityStreakProps = {
  streak: number;
};

export default function ProductivityStreak({
  streak,
}: ProductivityStreakProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      whileHover={{
        y: -5,
        scale: 1.02,
      }}
      className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/15 via-slate-900 to-red-500/10 p-6"
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange-500/10 blur-3xl" />

      <div className="relative">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm text-orange-400">
              Productivity
            </p>

            <h3 className="mt-1 text-xl font-bold">
              Streak
            </h3>
          </div>

          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              rotate: [0, 8, -8, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
            className="rounded-xl bg-orange-500/20 p-3"
          >
            <Flame className="text-orange-400" />
          </motion.div>
        </div>

        <div className="mb-3 flex items-end gap-2">
          <p className="text-5xl font-bold">
            <AnimatedCounter value={streak} />
          </p>

          <span className="pb-2 text-slate-400">
            Days
          </span>
        </div>

        <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            initial={{
              width: 0,
            }}
            animate={{
              width: `${Math.min(streak * 10, 100)}%`,
            }}
            transition={{
              duration: 1,
            }}
            className="h-full rounded-full bg-gradient-to-r from-orange-400 to-red-500"
          />
        </div>

        <div className="flex items-center gap-2 text-yellow-400">
          <Trophy size={18} />

          <span className="text-sm font-medium">
            Keep completing tasks every day!
          </span>
        </div>
      </div>
    </motion.div>
  );
}