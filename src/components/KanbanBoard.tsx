import { useMemo, useState, useEffect } from "react";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { LayoutTemplate, Plus, Settings2 } from "lucide-react";

import type { Task } from "../store/boardStore";
import { useCRMStore } from "../store/boardStore";
import { KanbanColumn } from "./KanbanColumn";
import { TaskCard } from "./TaskCard";
import { PipelineModal, TaskModal } from "./Forms";
import { BoardHeader } from "./BoardHeader";
import { Button } from "./ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export function KanbanBoard() {
  const {
    pipelines,
    activePipelineId,
    setActivePipelineId,
    tasks,
    moveTask,
    reorderTasks,
    currentView,
    setTaskFormOpen,
    setPipelineFormOpen,
    filters,
    sortBy,
    groupBy,
    searchQuery,
  } = useCRMStore();

  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  const processedTasks = useMemo(() => {
    let result = tasks.filter((t) => t.pipelineId === activePipelineId);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.company?.toLowerCase().includes(q) ||
          t.description?.toLowerCase().includes(q),
      );
    }

    if (filters.priority)
      result = result.filter((t) => t.priority === filters.priority);
    if (filters.assignedToMe)
      result = result.filter((t) => t.assignees.some((a) => a.id === "u1"));

    if (sortBy === "value")
      result.sort((a, b) => (b.dealValue || 0) - (a.dealValue || 0));
    else if (sortBy === "date")
      result.sort(
        (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
      );

    if (groupBy === "priority") {
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      result.sort(
        (a, b) => priorityWeight[b.priority] - priorityWeight[a.priority],
      );
    }

    return result;
  }, [tasks, activePipelineId, filters, sortBy, groupBy, searchQuery]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "Task")
      setActiveTask(event.active.data.current.task);
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;
    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";
    if (!isActiveTask) return;

    if (
      isOverTask &&
      active.data.current?.task.columnId !== over.data.current?.task.columnId
    ) {
      moveTask(active.id as string, over.data.current?.task.columnId);
    } else if (isOverColumn && active.data.current?.task.columnId !== over.id) {
      moveTask(active.id as string, over.id as string);
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id && over.data.current?.type === "Task") {
      reorderTasks(active.id as string, over.id as string);
    }
  };

  if (!isMounted || !activePipeline) return null;

  return (
    <div className="flex flex-col w-full h-screen bg-[#FAFBFC] font-sans overflow-hidden">
      <div className="w-full bg-white px-4 md:px-6 py-4 md:py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0 border-b border-slate-100 z-20 relative">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="w-10 h-10 bg-purple-100 text-purple-700 rounded-xl flex items-center justify-center shadow-inner shrink-0">
            <LayoutTemplate size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <Select
              value={activePipelineId}
              onValueChange={setActivePipelineId}
            >
              <SelectTrigger className="border-0 shadow-none p-0 h-auto font-extrabold text-lg md:text-xl text-slate-900 tracking-tight leading-none focus:ring-0 w-fit gap-2">
                <SelectValue placeholder="Select Pipeline" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {pipelines.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="font-medium">
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <p className="text-xs font-medium text-slate-500 truncate mt-1">
              Manage and track your deals
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            onClick={() => setPipelineFormOpen(true)}
            className="cursor-pointer border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm transition-all active:scale-95 flex-1 sm:flex-none px-3 sm:px-4 text-xs sm:text-sm"
          >
            <Settings2 size={16} className="mr-1.5 shrink-0 text-slate-400" />
            <span className="truncate">Manage Pipelines</span>
          </Button>
          <Button
            onClick={() => setTaskFormOpen(true)}
            className="cursor-pointer bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition-all active:scale-95 flex-1 sm:flex-none px-3 sm:px-4 text-xs sm:text-sm"
          >
            <Plus size={16} className="mr-1.5 shrink-0" />
            <span className="truncate">New Deal</span>
          </Button>
        </div>
      </div>

      <BoardHeader />

      {currentView === "board" && (
        <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-[#FAFBFC]">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
          >
            <div className="flex gap-4 md:gap-6 p-4 md:p-6 items-start h-full w-max">
              {activePipeline.columns.map((col) => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  tasks={processedTasks.filter((t) => t.columnId === col.id)}
                />
              ))}
            </div>
            <DragOverlay zIndex={1000}>
              {activeTask ? (
                <div className="opacity-90 rotate-2 scale-105 shadow-2xl">
                  <TaskCard task={activeTask} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}
      <PipelineModal />
      <TaskModal />
    </div>
  );
}
