import { useEffect, useState } from "react";
import { useCRMStore, type Priority, type Task } from "../store/boardStore";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

export function PipelineModal() {
  const { isPipelineFormOpen, setPipelineFormOpen, addPipeline } =
    useCRMStore();
  const [name, setName] = useState("");
  const [columns, setColumns] = useState(["Lead", "Contacted", "Won"]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && columns.length > 0) {
      addPipeline(
        name,
        columns.filter((c) => c.trim() !== ""),
      );
      setName("");
      setColumns(["Lead", "Contacted", "Won"]);
      setPipelineFormOpen(false);
    }
  };

  return (
    <Dialog open={isPipelineFormOpen} onOpenChange={setPipelineFormOpen}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Create Custom Pipeline</DialogTitle>
          <DialogDescription>
            Define the stages for your new workflow.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 py-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Pipeline Name</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Enterprise Sales"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Pipeline Stages (Columns)</Label>
            {columns.map((col, i) => (
              <Input
                key={i}
                value={col}
                onChange={(e) => {
                  const newCols = [...columns];
                  newCols[i] = e.target.value;
                  setColumns(newCols);
                }}
              />
            ))}
            <Button
              type="button"
              variant="ghost"
              onClick={() => setColumns([...columns, "New Stage"])}
              className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 self-start mt-1"
            >
              <Plus size={16} className="mr-2" /> Add Stage
            </Button>
          </div>
          <Button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 mt-2"
          >
            Create Pipeline
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TaskModal() {
  const {
    isTaskFormOpen,
    setTaskFormOpen,
    editingTaskId,
    tasks,
    addTask,
    updateTask,
    pipelines,
    activePipelineId,
  } = useCRMStore();

  const [formData, setFormData] = useState<Partial<Task>>({
    title: "",
    company: "",
    dealValue: 0,
    priority: "medium",
    dueDate: "",
    columnId: "",
  });

  const activePipeline = pipelines.find((p) => p.id === activePipelineId);

  useEffect(() => {
    if (editingTaskId) {
      const taskToEdit = tasks.find((t) => t.id === editingTaskId);
      if (taskToEdit) setFormData(taskToEdit);
    } else {
      setFormData({
        title: "",
        company: "",
        dealValue: 0,
        priority: "medium",
        dueDate: new Date().toISOString().split("T")[0],
        columnId: activePipeline?.columns[0]?.id || "",
      });
    }
  }, [editingTaskId, isTaskFormOpen, tasks, activePipeline]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.columnId) return;

    if (editingTaskId) {
      updateTask(editingTaskId, {
        ...formData,
        dealValue: Number(formData.dealValue) || 0,
      });
    } else {
      addTask({
        pipelineId: activePipelineId,
        columnId: formData.columnId,
        title: formData.title,
        description: formData.description || "",
        tags: formData.tags || [],
        dueDate: formData.dueDate || new Date().toISOString().split("T")[0],
        assignees: [],
        commentsCount: 0,
        attachmentsCount: 0,
        subtasks: { total: 0, completed: 0 },
        company: formData.company,
        dealValue: Number(formData.dealValue) || 0,
        priority: (formData.priority as Priority) || "medium",
      });
    }
    setTaskFormOpen(false);
  };

  if (!activePipeline) return null;

  return (
    <Dialog open={isTaskFormOpen} onOpenChange={setTaskFormOpen} modal={false}>
      <DialogContent className="sm:max-w-125 p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <DialogTitle className="text-lg font-bold text-slate-800">
            {editingTaskId ? "Edit Deal" : "Create New Deal"}
          </DialogTitle>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              autoFocus
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g. Enterprise License"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="company">Company</Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
                placeholder="Acme Corp"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="value">Deal Value ($)</Label>
              <Input
                id="value"
                type="number"
                value={formData.dealValue || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    dealValue: Number(e.target.value),
                  })
                }
                placeholder="50000"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label className="text-slate-700 font-medium text-sm">
                Priority
              </Label>
              <Select
                value={formData.priority}
                onValueChange={(value: Priority) =>
                  setFormData({ ...formData, priority: value })
                }
              >
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue placeholder="Select a priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="date">Expected Close Date</Label>
              <Input
                id="date"
                required
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-slate-700 font-medium text-sm">
              Pipeline Stage
            </Label>
            <Select
              value={formData.columnId}
              onValueChange={(value: string) =>
                setFormData({ ...formData, columnId: value })
              }
              required
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Stage..." />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {activePipeline.columns.map((col) => (
                    <SelectItem key={col.id} value={col.id}>
                      {col.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTaskFormOpen(false)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700 text-white cursor-pointer shadow-md"
            >
              {editingTaskId ? "Save Changes" : "Create Deal"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
