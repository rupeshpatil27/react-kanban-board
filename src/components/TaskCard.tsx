import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  MoreHorizontal,
  Calendar,
  ListChecks,
  Paperclip,
  MessageSquare,
  Building2,
} from "lucide-react";

import type { Task } from "../store/boardStore";
import { useCRMStore } from "../store/boardStore";

const tagStyles = {
  success: "bg-green-50 text-green-600",
  warning: "bg-orange-50 text-orange-600",
  danger: "bg-red-50 text-red-600",
  info: "bg-blue-50 text-blue-600",
};

// 1. Wrap the entire component in React.memo() for high-performance drag-and-drop
export const TaskCard = memo(function TaskCard({ task }: { task: Task }) {
  // 2. Bring in the form open function to allow editing
  const { setTaskFormOpen } = useCRMStore();

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: { type: "Task", task },
  });

  const style = { transition, transform: CSS.Transform.toString(transform) };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-40 w-full opacity-40 bg-purple-50 border-2 border-purple-400 border-dashed rounded-xl"
      />
    );
  }

  const formattedDate = new Date(task.dueDate).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-purple-300 transition-all cursor-grab active:cursor-grabbing group touch-manipulation"
    >
      <div className="flex justify-between items-start mb-1 gap-2">
        <h3 className="font-bold text-slate-800 text-sm leading-tight line-clamp-2">
          {task.title}
        </h3>

        {/* EDIT BUTTON FIX: Stop propagation so dnd-kit doesn't steal the click */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setTaskFormOpen(true, task.id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-slate-400 hover:text-purple-700 hover:bg-purple-50 p-1 rounded-md transition-colors cursor-pointer shrink-0"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* --- CRM SPECIFIC DATA --- */}
      {(task.company || task.dealValue) && (
        <div className="flex items-center justify-between mt-1 mb-2">
          {task.company && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 truncate pr-2">
              <Building2 size={12} className="shrink-0" />
              <span className="truncate">{task.company}</span>
            </div>
          )}
          {task.dealValue ? (
            <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-md shrink-0">
              ${task.dealValue.toLocaleString()}
            </span>
          ) : null}
        </div>
      )}

      <p className="text-xs text-slate-500 mb-4 line-clamp-2">
        {task.description}
      </p>

      {/* --- TAGS --- */}
      {task.tags?.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-4">
          {task.tags.map((tag) => (
            <span
              key={tag.label}
              className={`px-2 py-0.5 text-[10px] font-bold rounded-full flex items-center gap-1 ${tagStyles[tag.type]}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70"></span>
              {tag.label}
            </span>
          ))}
        </div>
      )}

      {/* --- DUE DATE & SUBTASKS --- */}
      <div className="flex justify-between items-center text-xs text-slate-500 mb-4 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-1.5 font-medium truncate pr-2">
          <Calendar size={14} className="text-slate-400 shrink-0" />
          <span className="truncate">Due {formattedDate}</span>
        </div>
        {task.subtasks?.total > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            <ListChecks size={14} className="text-slate-400" />
            {task.subtasks.completed}/{task.subtasks.total}
          </div>
        )}
      </div>

      {/* --- FOOTER: ASSIGNEES & ENGAGEMENT --- */}
      <div className="flex justify-between items-center">
        <div className="flex -space-x-2">
          {task.assignees?.map((assignee) => (
            <img
              key={assignee.id}
              src={assignee.avatarUrl}
              alt={assignee.name}
              className="w-6 h-6 rounded-full border-2 border-white object-cover"
            />
          ))}
        </div>
        <div className="flex items-center gap-3 text-slate-400 text-xs font-medium shrink-0">
          {task.attachmentsCount > 0 && (
            <div className="flex items-center gap-1">
              <Paperclip size={14} /> {task.attachmentsCount}
            </div>
          )}
          {task.commentsCount > 0 && (
            <div className="flex items-center gap-1">
              <MessageSquare size={14} /> {task.commentsCount}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
