import { useState } from "react";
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

export const Route = createFileRoute("/complaints")({
  head: () => ({
    meta: [
      { title: "Complaint Explorer | GrievanceIQ" },
      { name: "description", content: "Search and filter complaint records in the GrievanceIQ workspace." },
      { property: "og:title", content: "Complaint Explorer | GrievanceIQ" },
      { property: "og:description", content: "Review complaint records and their available details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComplaintExplorerPage,
});

type FilterKey = "district" | "category" | "urgency" | "language" | "status";
type Filters = Record<FilterKey, string>;

const filterOptions: { key: FilterKey; label: string; values: { value: string; label: string }[] }[] = [
  { key: "district", label: "District", values: ["Bhopal", "Indore", "Jabalpur"].map((value) => ({ value, label: value })) },
  { key: "category", label: "Category", values: ["Water supply", "Electricity", "Sanitation"].map((value) => ({ value, label: value })) },
  { key: "urgency", label: "Urgency", values: ["High", "Medium", "Low"].map((value) => ({ value, label: value })) },
  { key: "language", label: "Language", values: ["Hindi", "English", "Hinglish"].map((value) => ({ value, label: value })) },
  { key: "status", label: "Status", values: ["Open", "In review", "Resolved"].map((value) => ({ value, label: value })) },
];

const initialFilters: Filters = {
  district: "all",
  category: "all",
  urgency: "all",
  language: "all",
  status: "all",
};

function ComplaintExplorerPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const activeFilterCount = Object.values(filters).filter((value) => value !== "all").length;
  const hasSearch = query.trim().length > 0;
  const hasFilters = activeFilterCount > 0;

  function resetFilters() {
    setQuery("");
    setFilters(initialFilters);
  }

  return (
    <div className="space-y-5">
      <section className="rounded-md border border-border bg-card p-4 shadow-panel sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(240px,1.3fr)_minmax(0,2fr)]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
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
                  onValueChange={(value) => setFilters((current) => ({ ...current, [filter.key]: value }))}
                >
                  <SelectTrigger aria-label={`Filter by ${filter.label}`}>
                    <SelectValue placeholder={filter.label} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any {filter.label.toLowerCase()}</SelectItem>
                    {filter.values.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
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
              Filters are ready; no connected complaint records are available to match.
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
              <p className="mt-1 text-xs text-muted-foreground">Search results from connected sources</p>
            </div>
            <FileSearch className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-muted/70 text-xs font-medium text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3">Reference</th>
                  <th scope="col" className="px-4 py-3">Complaint</th>
                  <th scope="col" className="px-4 py-3">District</th>
                  <th scope="col" className="px-4 py-3">Category</th>
                  <th scope="col" className="px-4 py-3">Urgency</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Language</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={7} className="p-0">
                    <EmptyState
                      compact
                      icon={FileSearch}
                      title={hasSearch || hasFilters ? "No matching complaint records" : "No complaint records"}
                      description="Connect a real complaint source to search records and review duplicate or similarity details."
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <aside className="rounded-md border border-border bg-card shadow-panel">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold">Complaint details</h2>
            <p className="mt-1 text-xs text-muted-foreground">Selected record</p>
          </div>
          <EmptyState
            compact
            icon={FileSearch}
            title="No complaint selected"
            description="Complaint text, language, category, urgency, location, duplicate match, and confidence details will appear here when records are available."
          />
        </aside>
      </div>
    </div>
  );
}