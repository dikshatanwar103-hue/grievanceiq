import { createFileRoute } from "@tanstack/react-router";
import { GitBranch, ShieldAlert } from "lucide-react";

import { CreateActionDialog } from "@/components/create-action-dialog";
import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/root-cause")({
  head: () => ({
    meta: [
      { title: "Root-Cause Intelligence | GrievanceIQ" },
      { name: "description", content: "Review root-cause hypotheses and supporting complaint evidence in GrievanceIQ." },
      { property: "og:title", content: "Root-Cause Intelligence | GrievanceIQ" },
      { property: "og:description", content: "Review evidence-backed root-cause hypotheses before taking action." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RootCausePage,
});

function RootCausePage() {
  return (
    <div className="space-y-5">
      <section className="flex flex-col justify-between gap-4 rounded-md border border-status-amber/25 bg-status-amber/10 p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-status-amber" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-foreground">Human verification required</h2>
            <p className="mt-1 max-w-2xl text-sm leading-5 text-muted-foreground">
              AI-generated root-cause findings are hypotheses. Review evidence before confirming an intervention.
            </p>
          </div>
        </div>
        <CreateActionDialog label="Create preventive action" />
      </section>

      <section className="rounded-md border border-border bg-card shadow-panel">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">Root-cause hypotheses</h2>
            <p className="mt-1 text-xs text-muted-foreground">Supporting complaints and interventions</p>
          </div>
          <GitBranch className="size-4 text-muted-foreground" aria-hidden="true" />
        </div>
        <EmptyState
          icon={GitBranch}
          title="No root-cause records available"
          description="Verified complaint data and analysis are needed before any root-cause hypotheses can be shown."
        />
      </section>
    </div>
  );
}