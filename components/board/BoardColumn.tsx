"use client";

import type {
  DragEvent,
  DragEventHandler,
} from "react";

import type {
  BoardTask,
  BoardTaskStatus,
} from "./BoardTaskCard";
import BoardTaskCard from "./BoardTaskCard";

type BoardColumnProps = {
  title: string;
  description: string;
  status: BoardTaskStatus;
  tasks: BoardTask[];
  draggingTaskId: string | null;
  activeDropStatus: BoardTaskStatus | null;
  onDragStart: (task: BoardTask) => void;
  onDragEnd: () => void;
  onDragOver: (
    event: DragEvent<HTMLElement>,
    status: BoardTaskStatus
  ) => void;
  onDragLeave: DragEventHandler<HTMLElement>;
  onDrop: (
    event: DragEvent<HTMLElement>,
    status: BoardTaskStatus
  ) => void;
};

const getColumnHeadingClass = (
  status: BoardTaskStatus
) => {
  switch (status) {
    case "pending":
      return "bg-blue-500";

    case "in_progress":
      return "bg-yellow-500";

    case "completed":
      return "bg-green-500";

    default:
      return "bg-slate-500";
  }
};

export default function BoardColumn({
  title,
  description,
  status,
  tasks,
  draggingTaskId,
  activeDropStatus,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragLeave,
  onDrop,
}: BoardColumnProps) {
  const isActiveDropZone =
    activeDropStatus === status;

  return (
    <section
      onDragOver={(event) =>
        onDragOver(event, status)
      }
      onDragLeave={onDragLeave}
      onDrop={(event) =>
        onDrop(event, status)
      }
      className={`flex min-h-[600px] flex-col rounded-2xl border p-4 transition ${
        isActiveDropZone
          ? "border-blue-500 bg-blue-500/10"
          : "border-slate-800 bg-slate-950/40"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`h-3 w-3 rounded-full ${getColumnHeadingClass(
                status
              )}`}
            />

            <h2 className="font-bold text-white">
              {title}
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        </div>

        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-slate-800 px-2 text-sm font-semibold text-slate-300">
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {tasks.length === 0 ? (
          <div
            className={`flex min-h-40 flex-1 items-center justify-center rounded-xl border border-dashed p-5 text-center transition ${
              isActiveDropZone
                ? "border-blue-500 text-blue-400"
                : "border-slate-700 text-slate-600"
            }`}
          >
            <div>
              <p className="font-medium">
                {isActiveDropZone
                  ? "Drop task here"
                  : "No tasks"}
              </p>

              {!isActiveDropZone && (
                <p className="mt-1 text-xs">
                  Drag a task into this column.
                </p>
              )}
            </div>
          </div>
        ) : (
          tasks.map((task) => (
            <BoardTaskCard
              key={task.id}
              task={task}
              dragging={
                draggingTaskId === task.id
              }
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        )}
      </div>
    </section>
  );
}