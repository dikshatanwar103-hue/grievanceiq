import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Activity, BarChart3, ClipboardCheck, FileText, MapPin, Network } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { complaintsQueryOptions, countByField } from "@/lib/complaints";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | GrievanceIQ" },
      {
        name: "description",
        content:
          "GrievanceIQ dashboard for complaint trends, service signals, and preventive work.",
      },
      { property: "og:title", content: "Dashboard | GrievanceIQ" },
      {
        property: "og:description",
        content: "Review service signals and preventive work in GrievanceIQ.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function BreakdownPanel({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: typeof BarChart3;
  items: { label: string; count: number }[];
}) {
  return (
    <section className="rounded-md border border-border bg-card shadow-panel">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      {items.length === 0 ? (
        <EmptyState
          compact
          icon={Icon}
          title="No chart data available"
          description="Connect a real data source to see this chart. No values are displayed until then."
        />
      ) : (
        <dl className="divide-y divide-border px-5 py-2">
          {items.slice(0, 6).map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4 py-3 text-sm">
              <dt className="truncate text-muted-foreground">{item.label}</dt>
              <dd className="font-mono font-medium text-foreground">{item.count}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function DashboardPage() {
  const { data: complaints = [], isLoading, isError, error } = useQuery(complaintsQueryOptions());
  const errorMessage =
    error instanceof Error ? error.message : "Unable to load complaints from Supabase.";

  const districtCounts = useMemo(
    () => countByField(complaints, (complaint) => complaint.district),
    [complaints],
  );
  const categoryCounts = useMemo(
    () => countByField(complaints, (complaint) => complaint.category),
    [complaints],
  );
  const departmentCounts = useMemo(
    () => countByField(complaints, (complaint) => complaint.department),
    [complaints],
  );
  const activityCounts = useMemo(
    () =>
      countByField(complaints, (complaint) => {
        if (!complaint.createdAt) return null;
        const parsed = new Date(complaint.createdAt);
        return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
      }),
    [complaints],
  );

  const metrics = [
    {
      label: "Total complaints",
      icon: FileText,
      value: isLoading ? "…" : isError ? "—" : String(complaints.length),
      detail: isLoading
        ? "Loading records"
        : isError
          ? "Unable to load records"
          : complaints.length === 0
            ? "No records in Supabase"
            : "Loaded from Supabase",
    },
    { label: "Potential duplicates", icon: Network, value: "—", detail: "Records unavailable" },
    { label: "Root-cause hypotheses", icon: Activity, value: "—", detail: "Records unavailable" },
    { label: "Preventive actions", icon: ClipboardCheck, value: "—", detail: "No actions created" },
  ];

  return (
    <div className="space-y-7">
      <section aria-label="Key indicators" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="rounded-md border border-border bg-card p-5 shadow-panel"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium leading-5 text-muted-foreground">
                  {metric.label}
                </p>
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-accent text-accent-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-5 text-3xl font-semibold leading-none text-foreground">
                {metric.value}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{metric.detail}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <BreakdownPanel title="Complaints by category" icon={BarChart3} items={categoryCounts} />
        <BreakdownPanel title="Complaint activity" icon={Activity} items={activityCounts} />
        <BreakdownPanel title="Department distribution" icon={Network} items={departmentCounts} />

        <section className="rounded-md border border-border bg-card shadow-panel">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Geographical hotspots</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                District-level complaint locations
              </p>
            </div>
            <MapPin className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="min-h-56">
            {isLoading ? (
              <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
                <span
                  className="size-6 animate-spin rounded-full border-2 border-primary border-r-transparent"
                  aria-hidden="true"
                />
                <p className="mt-3 text-xs text-muted-foreground">Loading district locations…</p>
              </div>
            ) : isError ? (
              <div className="p-5">
                <p
                  role="alert"
                  className="rounded-md border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
                >
                  {errorMessage}
                </p>
              </div>
            ) : districtCounts.length === 0 ? (
              <EmptyState
                compact
                icon={MapPin}
                title="No location data available"
                description="District hotspots will appear when verified location records are connected."
              />
            ) : (
              <dl className="divide-y divide-border px-5 py-2">
                {districtCounts.slice(0, 6).map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <dt className="truncate text-muted-foreground">{item.label}</dt>
                    <dd className="font-mono font-medium text-foreground">{item.count}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>
      </section>

      <section className="overflow-hidden rounded-md border border-border bg-card shadow-panel">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Recent complaints</h2>
            <p className="mt-1 text-xs text-muted-foreground">Latest records from Supabase</p>
          </div>
          <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-muted/70 text-xs font-medium text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Reference
                </th>
                <th scope="col" className="px-5 py-3">
                  Complaint
                </th>
                <th scope="col" className="px-5 py-3">
                  District
                </th>
                <th scope="col" className="px-5 py-3">
                  Category
                </th>
                <th scope="col" className="px-5 py-3">
                  Urgency
                </th>
                <th scope="col" className="px-5 py-3">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    Loading complaint records…
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="p-5">
                    <p
                      role="alert"
                      className="rounded-md border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
                    >
                      {errorMessage}
                    </p>
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-0">
                    <EmptyState
                      compact
                      icon={FileText}
                      title="No complaint records"
                      description="Submitted complaints will appear here once recorded in Supabase."
                    />
                  </td>
                </tr>
              ) : (
                complaints.slice(0, 10).map((complaint) => (
                  <tr key={complaint.key} className="hover:bg-muted/40">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-muted-foreground">
                      {complaint.referenceId ?? "—"}
                    </td>
                    <td className="max-w-md px-5 py-3 text-foreground">
                      <p className="line-clamp-2">{complaint.complaintText}</p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-foreground">
                      {complaint.ward
                        ? `${complaint.district} (${complaint.ward})`
                        : complaint.district}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                      {complaint.category ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                      {complaint.urgency ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                      {complaint.status ?? "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
