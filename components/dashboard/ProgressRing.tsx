"use client";

import { motion } from "motion/react";

type ProgressRingProps = {
  value: number;
  size?: number;
  strokeWidth?: number;
};

export default function ProgressRing({
  value,
  size = 132,
  strokeWidth = 10,
}: ProgressRingProps) {
  const safeValue = Math.min(Math.max(value, 0), 100);

  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset =
    circumference - (safeValue / 100) * circumference;

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        role="img"
        aria-label={`${safeValue}% of tasks completed`}
      >
        <defs>
          <linearGradient
            id="progress-ring-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke="rgba(59, 130, 246, 0.15)"
          strokeWidth={strokeWidth}
        />

        <motion.circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke="url(#progress-ring-gradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{
            strokeDashoffset: circumference,
          }}
          animate={{
            strokeDashoffset: strokeOffset,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          key={safeValue}
          initial={{
            opacity: 0,
            scale: 0.8,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: 0.35,
          }}
          className="text-3xl font-bold text-white"
        >
          {safeValue}%
        </motion.span>

        <span className="mt-1 text-xs font-medium text-slate-400">
          Complete
        </span>
      </div>
    </div>
  );
}