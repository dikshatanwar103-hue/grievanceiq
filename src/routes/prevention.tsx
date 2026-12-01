import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, ClipboardList, UserRound } from "lucide-react";

import { CreateActionDialog } from "@/components/create-action-dialog";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ACTION_PRIORITIES,
  ACTION_STATUSES,
  type ActionPriority,
  type ActionStatus,
  type PreventiveAction,
  useWorkspace,
} from "@/components/workspace-context";

export const Route = createFileRoute("/prevention")({
  head: () => ({
    meta: [
      { title: "Prevention Tracker | GrievanceIQ" },
      { name: "description", content: "Create and track preventive actions in the GrievanceIQ workspace." },
      { property: "og:title", content: "Prevention Tracker | GrievanceIQ" },
      { property: "og:description", content: "Track planned, active, and completed preventive actions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PreventionPage,
});

const priorityClasses: Record<ActionPriority, string> = {
  low: "border-status-teal/25 bg-status-teal/10 text-status-teal",
  medium: "border-status-amber/25 bg-status-amber/10 text-status-amber",
  high: "border-status-red/25 bg-status-red/10 text-status-red",
};

function PreventionPage() {
  const { actions, updateActionStatus } = useWorkspace();

  function changeStatus(actionId: string, value: string) {
    const status = ACTION_STATUSES.find((option) => option.value === value)?.value;
    if (status) updateActionStatus(actionId, status);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="max-w-xl text-sm leading-6 text-muted-foreground">
          Actions you add are held in this browser session only.
        </p>
        <CreateActionDialog label="Create action" />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {ACTION_STATUSES.map((column) => {
          const columnActions = actions.filter((action) => action.status === column.value);
          return (
            <section key={column.value} className="min-w-0 rounded-md border border-border bg-muted/40">
              <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3.5">
                <h2 className="text-sm font-semibold">{column.label}</h2>
                <Badge variant="outline" className="min-w-7 justify-center bg-background text-muted-foreground">
                  {columnActions.length}
                </Badge>
              </div>
              <div className="space-y-3 p-3">
                {columnActions.length === 0 ? (
                  <EmptyState
                    compact
                    icon={ClipboardList}
                    title="No actions here"
                    description="Actions you create in this status will appear here."
                  />
                ) : (
                  columnActions.map((action) => (
                    <ActionCard
                      key={action.id}
                      action={action}
                      onStatusChange={(value) => changeStatus(action.id, value)}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ActionCard({
  action,
  onStatusChange,
}: {
  action: PreventiveAction;
  onStatusChange: (value: string) => void;
}) {
  const priorityLabel = ACTION_PRIORITIES.find((option) => option.value === action.priority)?.label ?? "";

  return (
    <article className="rounded-md border border-border bg-card p-4 shadow-panel">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-5 text-foreground">{action.title}</h3>
        <Badge variant="outline" className={priorityClasses[action.priority]}>{priorityLabel}</Badge>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {action.relatedCause || "No related cluster linked"}
      </p>
      <dl className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">Department</dt>
          <dd className="truncate text-right font-medium text-foreground">{action.department}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-muted-foreground">District</dt>
          <dd className="truncate text-right font-medium text-foreground">{action.district}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <UserRound className="size-3.5" aria-hidden="true" />
            Officer
          </dt>
          <dd className="truncate text-right font-medium text-foreground">{action.assignedOfficer}</dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="flex items-center gap-1.5 text-muted-foreground">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Target date
          </dt>
          <dd className="font-mono text-[11px] text-foreground">{action.targetDate}</dd>
        </div>
      </dl>
      <div className="mt-4 border-t border-border pt-3">
        <Select value={action.status} onValueChange={onStatusChange}>
          <SelectTrigger aria-label={`Update status for ${action.title}`} className="h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ACTION_STATUSES.map((status) => (
              <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </article>
  );
}