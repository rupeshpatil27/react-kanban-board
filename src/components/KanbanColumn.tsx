import { useMemo } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AlertTriangle, Plus } from "lucide-react";

import type { Column, Task } from "../store/boardStore";
import { useCRMStore } from "../store/boardStore";
import { TaskCard } from "./TaskCard";

export function KanbanColumn({
  column,
  tasks,
}: {
  column: Column;
  tasks: Task[];
}) {
  const { setTaskFormOpen } = useCRMStore();

  const { setNodeRef } = useDroppable({
    id: column.id,
    data: { type: "Column", column },
  });

  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);
  const totalValue = tasks.reduce(
    (sum, task) => sum + (task.dealValue || 0),
    0,
  );
  const isOverWipLimit = column.wipLimit && tasks.length > column.wipLimit;

  return (
    <div
      className={`w-[85vw] sm:w-85 shrink-0 flex flex-col rounded-2xl border transition-colors duration-300 shadow-sm max-h-full ${isOverWipLimit ? "bg-amber-50/50 border-amber-300" : "bg-slate-50/50 border-slate-200"}`}
    >
      <div
        className={`p-4 border-b rounded-t-2xl ${isOverWipLimit ? "bg-amber-100/30 border-amber-200" : "bg-slate-50 border-slate-200"}`}
      >
        <div className="flex justify-between items-center mb-1">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
            {column.colorMarker && (
              <span
                className={`w-2.5 h-2.5 rounded-full ${column.colorMarker}`}
              />
            )}
            {column.title}
            {isOverWipLimit && (
              <AlertTriangle size={15} className="text-amber-600 ml-1" />
            )}
          </h2>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-md ${isOverWipLimit ? "bg-amber-200 text-amber-800" : "bg-slate-200 text-slate-600"}`}
          >
            {tasks.length} {column.wipLimit ? `/ ${column.wipLimit}` : ""} Tasks
          </span>
        </div>
        {totalValue > 0 && (
          <div
            className={`text-[11px] font-semibold tracking-wide mt-2 ${isOverWipLimit ? "text-amber-700" : "text-slate-400"}`}
          >
            TOTAL VALUE: ${totalValue.toLocaleString()}
          </div>
        )}
      </div>

      <div
        ref={setNodeRef}
        className="p-3 flex-1 overflow-y-auto flex flex-col gap-3 min-h-37.5 custom-scrollbar"
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </SortableContext>

        <button
          onClick={() => setTaskFormOpen(true, undefined, column.id)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-purple-700 hover:bg-purple-50 p-2 rounded-lg transition-colors font-medium mt-1"
        >
          <Plus size={16} /> Add a card
        </button>
      </div>
    </div>
  );
}
