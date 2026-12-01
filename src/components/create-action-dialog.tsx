import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTION_PRIORITIES, useWorkspace } from "@/components/workspace-context";

interface ActionDraftForm {
  title: string;
  relatedCause: string;
  department: string;
  district: string;
  assignedOfficer: string;
  targetDate: string;
  priority: string;
}

const emptyForm: ActionDraftForm = {
  title: "",
  relatedCause: "",
  department: "",
  district: "",
  assignedOfficer: "",
  targetDate: "",
  priority: "",
};

export function CreateActionDialog({ label = "Create action" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ActionDraftForm>(emptyForm);
  const { createAction } = useWorkspace();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priority = ACTION_PRIORITIES.find((option) => option.value === form.priority)?.value;
    if (!priority) return;

    createAction({
      title: form.title.trim(),
      relatedCause: form.relatedCause.trim(),
      department: form.department.trim(),
      district: form.district.trim(),
      assignedOfficer: form.assignedOfficer.trim(),
      targetDate: form.targetDate,
      priority,
    });
    setForm(emptyForm);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden="true" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Create preventive action</DialogTitle>
          <DialogDescription>
            This action stays in the current session and is not sent to a service.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5">
            <label htmlFor="action-title" className="text-sm font-medium">Action title</label>
            <Input
              id="action-title"
              required
              value={form.title}
              onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              placeholder="Enter an action"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="action-cause" className="text-sm font-medium">Related root-cause cluster</label>
            <Input
              id="action-cause"
              value={form.relatedCause}
              onChange={(event) => setForm((current) => ({ ...current, relatedCause: event.target.value }))}
              placeholder="Optional"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="action-department" className="text-sm font-medium">Department</label>
              <Input
                id="action-department"
                required
                value={form.department}
                onChange={(event) => setForm((current) => ({ ...current, department: event.target.value }))}
                placeholder="Department name"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="action-district" className="text-sm font-medium">District</label>
              <Input
                id="action-district"
                required
                value={form.district}
                onChange={(event) => setForm((current) => ({ ...current, district: event.target.value }))}
                placeholder="District"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="action-officer" className="text-sm font-medium">Assigned officer</label>
              <Input
                id="action-officer"
                required
                value={form.assignedOfficer}
                onChange={(event) => setForm((current) => ({ ...current, assignedOfficer: event.target.value }))}
                placeholder="Officer name"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="action-target-date" className="text-sm font-medium">Target completion date</label>
              <Input
                id="action-target-date"
                type="date"
                required
                value={form.targetDate}
                onChange={(event) => setForm((current) => ({ ...current, targetDate: event.target.value }))}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Priority</label>
            <Select
              value={form.priority || undefined}
              onValueChange={(priority) => setForm((current) => ({ ...current, priority }))}
              required
            >
              <SelectTrigger aria-label="Priority">
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                {ACTION_PRIORITIES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Add action</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}