import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { FileSearch, RotateCcw, Search } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  complaintsQueryOptions,
  formatComplaintDate,
  type ComplaintRecord,
} from "@/lib/complaints";

export const Route = createFileRoute("/complaints")({
  head: () => ({
    meta: [
      { title: "Complaint Explorer | GrievanceIQ" },
      {
        name: "description",
        content: "Search and filter complaint records in the GrievanceIQ workspace.",
      },
      { property: "og:title", content: "Complaint Explorer | GrievanceIQ" },
      {
        property: "og:description",
        content: "Review complaint records and their available details.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComplaintExplorerPage,
});

type FilterKey = "district" | "category" | "urgency" | "language" | "status";
type Filters = Record<FilterKey, string>;

const filterMeta: {
  key: FilterKey;
  label: string;
  select: (complaint: ComplaintRecord) => string | null;
}[] = [
  { key: "district", label: "District", select: (complaint) => complaint.district },
  { key: "category", label: "Category", select: (complaint) => complaint.category },
  { key: "urgency", label: "Urgency", select: (complaint) => complaint.urgency },
  { key: "language", label: "Language", select: (complaint) => complaint.language },
  { key: "status", label: "Status", select: (complaint) => complaint.status },
];

const initialFilters: Filters = {
  district: "all",
  category: "all",
  urgency: "all",
  language: "all",
  status: "all",
};

function uniqueFieldValues(
  complaints: ComplaintRecord[],
  select: (complaint: ComplaintRecord) => string | null,
): string[] {
  const values = new Set<string>();
  for (const complaint of complaints) {
    const value = select(complaint);
    if (value && value !== "—") values.add(value);
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

function ComplaintExplorerPage() {
  const { data: complaints = [], isLoading, isError, error } = useQuery(complaintsQueryOptions());
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const errorMessage =
    error instanceof Error ? error.message : "Unable to load complaints from Supabase.";
  const activeFilterCount = Object.values(filters).filter((value) => value !== "all").length;
  const hasSearch = query.trim().length > 0;
  const hasFilters = activeFilterCount > 0;

  const filterOptions = useMemo(
    () =>
      filterMeta.map((meta) => ({
        key: meta.key,
        label: meta.label,
        values: uniqueFieldValues(complaints, meta.select).map((value) => ({
          value,
          label: value,
        })),
      })),
    [complaints],
  );

  const filteredComplaints = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return complaints.filter((complaint) => {
      if (filters.district !== "all" && complaint.district !== filters.district) return false;
      if (filters.category !== "all" && complaint.category !== filters.category) return false;
      if (filters.urgency !== "all" && complaint.urgency !== filters.urgency) return false;
      if (filters.language !== "all" && complaint.language !== filters.language) return false;
      if (filters.status !== "all" && complaint.status !== filters.status) return false;

      if (!needle) return true;
      const haystack = [
        complaint.referenceId ?? "",
        complaint.complaintText,
        complaint.district,
        complaint.ward ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [complaints, filters, query]);

  const selectedComplaint = useMemo(
    () => filteredComplaints.find((complaint) => complaint.key === selectedKey) ?? null,
    [filteredComplaints, selectedKey],
  );

  function resetFilters() {
    setQuery("");
    setFilters(initialFilters);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-md border border-border bg-card p-4 shadow-panel sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(240px,1.3fr)_minmax(0,2fr)]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search complaints"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search complaint records"
              className="pl-9"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {filterOptions.map((filter) => (
              <div key={filter.key}>
                <Select
                  value={filters[filter.key]}
                  onValueChange={(value) =>
                    setFilters((current) => ({ ...current, [filter.key]: value }))
                  }
                >
                  <SelectTrigger aria-label={`Filter by ${filter.label}`}>
                    <SelectValue placeholder={filter.label} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any {filter.label.toLowerCase()}</SelectItem>
                    {filter.values.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </div>
        {(hasSearch || hasFilters) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <p className="text-xs text-muted-foreground">
              Showing {filteredComplaints.length} of {complaints.length} complaint records.
            </p>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw aria-hidden="true" />
              Clear filters
            </Button>
          </div>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.8fr)]">
        <section className="overflow-hidden rounded-md border border-border bg-card shadow-panel">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Complaint records</h2>
              <p className="mt-1 text-xs text-muted-foreground">Records loaded from Supabase</p>
            </div>
            <FileSearch className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-muted/70 text-xs font-medium text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Reference
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Complaint
                  </th>
                  <th scope="col" className="px-4 py-3">
                    District
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Urgency
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Language
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-muted-foreground"
                    >
                      Loading complaint records…
                    </td>
                  </tr>
                ) : isError ? (
                  <tr>
                    <td colSpan={7} className="p-5">
                      <p
                        role="alert"
                        className="rounded-md border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
                      >
                        {errorMessage}
                      </p>
                    </td>
                  </tr>
                ) : filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-0">
                      <EmptyState
                        compact
                        icon={FileSearch}
                        title={
                          hasSearch || hasFilters
                            ? "No matching complaint records"
                            : "No complaint records"
                        }
                        description={
                          hasSearch || hasFilters
                            ? "Try adjusting your search or filter selections."
                            : "Submitted complaints will appear here once recorded in Supabase."
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((complaint) => {
                    const isSelected = selectedComplaint?.key === complaint.key;
                    return (
                      <tr
                        key={complaint.key}
                        tabIndex={0}
                        aria-selected={isSelected}
                        onClick={() => setSelectedKey(complaint.key)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedKey(complaint.key);
                          }
                        }}
                        className={`cursor-pointer transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring ${
                          isSelected ? "bg-muted/60" : ""
                        }`}
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                          {complaint.referenceId ?? "—"}
                        </td>
                        <td className="max-w-sm px-4 py-3 text-foreground">
                          <p className="line-clamp-2">{complaint.complaintText}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-foreground">
                          {complaint.ward
                            ? `${complaint.district} (${complaint.ward})`
                            : complaint.district}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {complaint.category ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {complaint.urgency ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {complaint.status ?? "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                          {complaint.language ?? "—"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="rounded-md border border-border bg-card shadow-panel">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Complaint details</h2>
            <p className="mt-1 text-xs text-muted-foreground">Selected record</p>
          </div>
          {selectedComplaint ? (
            <div className="p-5">
              <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
                {selectedComplaint.complaintText}
              </p>
              <dl className="mt-5 divide-y divide-border">
                {[
                  ["Reference ID", selectedComplaint.referenceId ?? "—"],
                  ["District", selectedComplaint.district],
                  ["Ward", selectedComplaint.ward ?? "—"],
                  ["Category", selectedComplaint.category ?? "—"],
                  ["Urgency", selectedComplaint.urgency ?? "—"],
                  ["Status", selectedComplaint.status ?? "—"],
                  ["Language", selectedComplaint.language ?? "—"],
                  ["Submitted", formatComplaintDate(selectedComplaint.createdAt) ?? "—"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="text-right font-medium text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <EmptyState
              compact
              icon={FileSearch}
              title="No complaint selected"
              description="Select a complaint record to view its text, location, and available metadata."
            />
          )}
        </aside>
      </div>
    </div>
  );
}
