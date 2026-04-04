import { create } from "zustand";
import { arrayMove } from "@dnd-kit/sortable";

export type Id = string;
export type ViewType = "board" | "list" | "table" | "overview" | "timeline";
export type Priority = "low" | "medium" | "high";

export type Tag = {
  label: string;
  type: "success" | "warning" | "danger" | "info";
};
export type Assignee = { id: string; name: string; avatarUrl: string };
export type Column = {
  id: Id;
  title: string;
  colorMarker?: string;
  wipLimit?: number;
};
export type Pipeline = { id: Id; name: string; columns: Column[] };

export type Task = {
  id: Id;
  pipelineId: Id;
  columnId: Id;
  title: string;
  description: string;
  company?: string;
  contact?: string;
  dealValue?: number;
  tags: Tag[];
  dueDate: string;
  assignees: Assignee[];
  commentsCount: number;
  attachmentsCount: number;
  subtasks: { total: number; completed: number };
  value?: number;
  priority: Priority;
};

interface FilterState {
  priority: Priority | null;
  assignedToMe: boolean;
}

interface CRMState {
  pipelines: Pipeline[];
  activePipelineId: string;
  tasks: Task[];
  currentView: ViewType;
  isPipelineFormOpen: boolean;
  isTaskFormOpen: boolean;
  editingTaskId: string | null;
  defaultColumnId?: string;
  searchQuery: string;
  filters: FilterState;
  sortBy: "date" | "value" | null;
  groupBy: "priority" | "status" | null;

  setCurrentView: (view: ViewType) => void;
  setActivePipelineId: (id: string) => void;
  setPipelineFormOpen: (open: boolean) => void;
  setTaskFormOpen: (open: boolean, taskId?: string, columnId?: string) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  setSortBy: (sort: "date" | "value" | null) => void;
  setGroupBy: (group: "priority" | "status" | null) => void;

  moveTask: (taskId: string, toColumnId: string) => void;
  reorderTasks: (activeId: string, overId: string) => void;
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;

  addPipeline: (name: string, columnTitles: string[]) => void;
  deletePipeline: (pipelineId: string) => void;
  exportPipeline: (pipelineId: string) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const initialPipelines: Pipeline[] = [
  {
    id: "p1",
    name: "Q3 Enterprise Sales",
    columns: [
      { id: "lead", title: "Lead In", colorMarker: "bg-blue-400" },
      { id: "contact", title: "Contact Made", colorMarker: "bg-amber-400" },
      { id: "demo", title: "Demo Scheduled", colorMarker: "bg-purple-400" },
      { id: "negotiation", title: "Negotiation", colorMarker: "bg-orange-400" },
      { id: "won", title: "Closed Won", colorMarker: "bg-green-500" },
    ],
  },
  {
    id: "p2",
    name: "Customer Onboarding",
    columns: [
      { id: "kickoff", title: "Kickoff", colorMarker: "bg-blue-500" },
      { id: "integration", title: "Integration", colorMarker: "bg-purple-500" },
      { id: "live", title: "Go Live", colorMarker: "bg-green-500" },
    ],
  },
];

const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Acme Corp Software License",
    description: "Enterprise tier upgrade for 500 seats.",
    company: "Acme Corp",
    contact: "john@acme.com",
    dealValue: 45000,
    priority: "high",
    dueDate: "2026-04-15",
    columnId: "demo",
    pipelineId: "p1",
    tags: [{ label: "Enterprise", type: "info" }],
    assignees: [
      { id: "u1", name: "Me", avatarUrl: "https://i.pravatar.cc/150?u=1" },
    ],
    attachmentsCount: 2,
    commentsCount: 5,
    subtasks: { total: 4, completed: 2 },
  },
  {
    id: "t2",
    title: "Stark Industries API Integration",
    description: "Custom API endpoints for their internal dashboard.",
    company: "Stark Ind.",
    contact: "tony@stark.com",
    dealValue: 125000,
    priority: "high",
    dueDate: "2026-03-30",
    columnId: "negotiation",
    pipelineId: "p1",
    tags: [{ label: "Custom Dev", type: "warning" }],
    assignees: [],
    attachmentsCount: 0,
    commentsCount: 1,
    subtasks: { total: 0, completed: 0 },
  },
];

export const useCRMStore = create<CRMState>((set, get) => ({
  pipelines: initialPipelines,
  activePipelineId: "p1",
  tasks: initialTasks,
  currentView: "board",
  isPipelineFormOpen: false,
  isTaskFormOpen: false,
  editingTaskId: null,
  defaultColumnId: undefined,
  searchQuery: "",
  filters: { priority: null, assignedToMe: false },
  sortBy: null,
  groupBy: null,

  setCurrentView: (view) => set({ currentView: view }),
  setActivePipelineId: (id) => set({ activePipelineId: id }),
  setPipelineFormOpen: (open) => set({ isPipelineFormOpen: open }),
  setTaskFormOpen: (open, taskId, columnId) =>
    set({
      isTaskFormOpen: open,
      editingTaskId: taskId || null,
      defaultColumnId: columnId,
    }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setFilters: (newFilters) =>
    set((state) => ({ filters: { ...state.filters, ...newFilters } })),
  setSortBy: (sort) => set({ sortBy: sort }),
  setGroupBy: (group) => set({ groupBy: group }),

  addTask: (taskData) =>
    set((state) => ({
      tasks: [...state.tasks, { ...taskData, id: generateId() }],
    })),

  updateTask: (taskId, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, ...updates } : t,
      ),
    })),

  deleteTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== taskId),
    })),

  moveTask: (taskId, toColumnId) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === taskId ? { ...t, columnId: toColumnId } : t,
      ),
    })),

  reorderTasks: (activeId, overId) =>
    set((state) => {
      const oldIndex = state.tasks.findIndex((t) => t.id === activeId);
      const newIndex = state.tasks.findIndex((t) => t.id === overId);
      return { tasks: arrayMove(state.tasks, oldIndex, newIndex) };
    }),

  addPipeline: (name, columnTitles) => {
    const newPipeline: Pipeline = {
      id: generateId(),
      name,
      columns: columnTitles.map((title, index) => ({
        id: generateId(),
        title,
        colorMarker: [
          "bg-orange-500",
          "bg-blue-500",
          "bg-purple-500",
          "bg-green-500",
        ][index % 4],
      })),
    };
    set((state) => ({
      pipelines: [...state.pipelines, newPipeline],
      activePipelineId: newPipeline.id,
      isPipelineFormOpen: false,
    }));
  },

  deletePipeline: (pipelineId) =>
    set((state) => ({
      pipelines: state.pipelines.filter((p) => p.id !== pipelineId),
      activePipelineId:
        state.activePipelineId === pipelineId
          ? state.pipelines[0]?.id || ""
          : state.activePipelineId,
    })),

  exportPipeline: (pipelineId) => {
    const pipeline = get().pipelines.find((p) => p.id === pipelineId);
    if (!pipeline) return;
    console.log("Exporting pipeline:", pipeline);
  },
}));
