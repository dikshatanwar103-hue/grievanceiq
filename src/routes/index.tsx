import { createFileRoute } from "@tanstack/react-router";
import { Activity, BarChart3, ClipboardCheck, FileText, MapPin, Network } from "lucide-react";

import { EmptyState } from "@/components/empty-state";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | GrievanceIQ" },
      { name: "description", content: "GrievanceIQ dashboard for complaint trends, service signals, and preventive work." },
      { property: "og:title", content: "Dashboard | GrievanceIQ" },
      { property: "og:description", content: "Review service signals and preventive work in GrievanceIQ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

const metrics = [
  { label: "Total complaints", icon: FileText, detail: "Records unavailable" },
  { label: "Potential duplicates", icon: Network, detail: "Records unavailable" },
  { label: "Root-cause hypotheses", icon: Activity, detail: "Records unavailable" },
  { label: "Preventive actions", icon: ClipboardCheck, detail: "No actions created" },
];

function ChartEmptyPanel({ title, icon: Icon }: { title: string; icon: typeof BarChart3 }) {
  return (
    <section className="rounded-md border border-border bg-card shadow-panel">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      <EmptyState
        compact
        icon={Icon}
        title="No chart data available"
        description="Connect a real data source to see this chart. No values are displayed until then."
      />
    </section>
  );
}

function DashboardPage() {
  return (
    <div className="space-y-7">
      <section aria-label="Key indicators" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="rounded-md border border-border bg-card p-5 shadow-panel">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium leading-5 text-muted-foreground">{metric.label}</p>
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-5 text-3xl font-semibold leading-none text-foreground">—</p>
              <p className="mt-2 text-xs text-muted-foreground">{metric.detail}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <ChartEmptyPanel title="Complaints by category" icon={BarChart3} />
        <ChartEmptyPanel title="Complaint activity" icon={Activity} />
        <ChartEmptyPanel title="Department distribution" icon={Network} />

        <section className="rounded-md border border-border bg-card shadow-panel">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Geographical hotspots</h2>
              <p className="mt-1 text-xs text-muted-foreground">District-level complaint locations</p>
            </div>
            <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-h-56">
            <EmptyState
              compact
              icon={MapPin}
              title="No location data available"
              description="District hotspots will appear when verified location records are connected."
            />
          </div>
        </section>
      </section>

      <section className="overflow-hidden rounded-md border border-border bg-card shadow-panel">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Recent complaints</h2>
            <p className="mt-1 text-xs text-muted-foreground">Latest records from connected sources</p>
          </div>
          <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted/70 text-xs font-medium text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3">Reference</th>
                <th scope="col" className="px-5 py-3">Complaint</th>
                <th scope="col" className="px-5 py-3">District</th>
                <th scope="col" className="px-5 py-3">Category</th>
                <th scope="col" className="px-5 py-3">Urgency</th>
                <th scope="col" className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="p-0">
                  <EmptyState
                    compact
                    icon={FileText}
                    title="No complaint records"
                    description="Recent complaints will appear here after a real data source is connected."
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}