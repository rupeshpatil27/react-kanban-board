import {
  LayoutDashboard,
  KanbanSquare,
  List,
  TableProperties,
  Filter,
  Layers,
  ArrowUpDown,
  MoreHorizontal,
  User,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  DownloadCloud,
  Trash2,
  XCircle,
  DollarSign,
  Search,
} from "lucide-react";
import type { ViewType } from "../store/boardStore";
import { useCRMStore } from "../store/boardStore";
import { ActionDropdown } from "./ActionDropdown";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function BoardHeader() {
  const {
    currentView,
    setCurrentView,
    filters,
    setFilters,
    sortBy,
    setSortBy,
    pipelines,
    activePipelineId,
    deletePipeline,
    exportPipeline,
    groupBy,
    setGroupBy,
    searchQuery,
    setSearchQuery,
  } = useCRMStore();

  const tabs = [
    { id: "overview", name: "Overview", icon: LayoutDashboard },
    { id: "board", name: "Board", icon: KanbanSquare },
    { id: "list", name: "List", icon: List },
    { id: "table", name: "Table", icon: TableProperties },
  ] as const;

  const activeFilterCount =
    (filters.priority ? 1 : 0) + (filters.assignedToMe ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0 || sortBy || groupBy;
  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  return (
    <div className="w-full border-b border-slate-200 bg-white px-4 sm:px-6 pt-2 sm:pt-4 flex flex-col lg:flex-row justify-between items-start lg:items-center relative z-10 gap-3 lg:gap-0">
      <div className="flex items-center gap-4 sm:gap-6 w-full lg:w-auto overflow-x-auto custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.name}
              onClick={() => setCurrentView(tab.id as ViewType)}
              className={`group flex items-center gap-2 pb-3 px-2 text-sm font-semibold border-b-[3px] transition-all duration-300 ease-out whitespace-nowrap outline-none cursor-pointer ${isActive ? "border-purple-600 text-purple-700" : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"}`}
            >
              <Icon
                size={16}
                className={`transition-colors duration-300 ${isActive ? "text-purple-600" : "text-slate-400 group-hover:text-slate-600"}`}
              />
              {tab.name}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 pb-3 w-full lg:w-auto">
        <div className="relative mr-2 w-full lg:w-48 xl:w-64">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deals..."
            className="h-8 pl-8 text-sm bg-slate-50 border-slate-200 focus-visible:ring-purple-500 w-full"
          />
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilters({ priority: null, assignedToMe: false });
              setSortBy(null);
              setGroupBy(null);
            }}
            className="text-red-500 hover:bg-red-50 hover:text-red-600 h-8 font-medium cursor-pointer px-2"
          >
            <XCircle size={14} className="mr-1.5" /> Clear
          </Button>
        )}

        <ActionDropdown
          triggerText={`Filter ${activeFilterCount > 0 ? `(${activeFilterCount})` : ""}`}
          triggerIcon={Filter}
          items={[
            {
              label: "Assigned to me",
              icon: User,
              isActive: filters.assignedToMe,
              onClick: () =>
                setFilters({ assignedToMe: !filters.assignedToMe }),
            },
            {
              label: "High Priority Only",
              icon: AlertCircle,
              isActive: filters.priority === "high",
              onClick: () =>
                setFilters({
                  priority: filters.priority === "high" ? null : "high",
                }),
            },
          ]}
        />

        <ActionDropdown
          triggerText={`Group by ${groupBy ? "(1)" : ""}`}
          triggerIcon={Layers}
          items={[
            {
              label: "Status (Default)",
              icon: CheckCircle2,
              isActive: !groupBy || groupBy === "status",
              onClick: () => setGroupBy("status"),
            },
            {
              label: "Priority",
              icon: AlertCircle,
              isActive: groupBy === "priority",
              onClick: () => setGroupBy("priority"),
            },
          ]}
        />

        <ActionDropdown
          triggerText={`Sort ${sortBy ? "(1)" : ""}`}
          triggerIcon={ArrowUpDown}
          items={[
            {
              label: "By Due Date",
              icon: CalendarDays,
              isActive: sortBy === "date",
              onClick: () => setSortBy("date"),
            },
            {
              label: "By Deal Value",
              icon: DollarSign,
              isActive: sortBy === "value",
              onClick: () => setSortBy("value"),
            },
          ]}
        />

        <ActionDropdown
          isIconOnly
          triggerIcon={MoreHorizontal}
          items={[
            {
              label: "Export Board",
              icon: DownloadCloud,
              onClick: () =>
                activePipeline && exportPipeline(activePipeline.id),
            },
            {
              label: "Delete Pipeline",
              icon: Trash2,
              isDestructive: true,
              hasSeparatorAbove: true,
              onClick: () =>
                activePipeline && deletePipeline(activePipeline.id),
            },
          ]}
        />
      </div>
    </div>
  );
}
