import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";

export interface ComplaintRecord {
  key: string;
  referenceId: string | null;
  complaintText: string;
  district: string;
  ward: string | null;
  category: string | null;
  department: string | null;
  urgency: string | null;
  status: string | null;
  language: string | null;
  createdAt: string | null;
}

export const COMPLAINTS_QUERY_KEY = ["complaints"] as const;

function readOptionalText(row: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 0) return trimmed;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      return String(value);
    }
  }
  return null;
}

function normalizeComplaintRow(row: Record<string, unknown>, index: number): ComplaintRecord {
  const referenceId = readOptionalText(row, "reference_id", "id");
  const complaintText = readOptionalText(row, "complaint_text", "complaintText") ?? "";
  const district = readOptionalText(row, "district") ?? "—";
  const ward = readOptionalText(row, "ward");
  const category = readOptionalText(row, "category", "predicted_category");
  const department = readOptionalText(row, "department");
  const urgency = readOptionalText(row, "urgency");
  const status = readOptionalText(row, "status");
  const language = readOptionalText(row, "language", "detected_language");
  const createdAt = readOptionalText(row, "created_at", "createdAt");

  return {
    key: referenceId ?? `${createdAt ?? "row"}-${index}`,
    referenceId,
    complaintText,
    district,
    ward,
    category,
    department,
    urgency,
    status,
    language,
    createdAt,
  };
}

export async function fetchComplaints(): Promise<ComplaintRecord[]> {
  let { data, error } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });

  // Fall back when the table has no created_at column.
  if (error && (error.code === "42703" || error.message.includes("created_at"))) {
    const fallback = await supabase.from("complaints").select("*");
    data = fallback.data;
    error = fallback.error;
  }

  if (error) {
    throw new Error(error.message || "Unable to load complaints from Supabase.");
  }

  const rows = Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
  return rows.map(normalizeComplaintRow);
}

export function complaintsQueryOptions() {
  return queryOptions({
    queryKey: COMPLAINTS_QUERY_KEY,
    queryFn: fetchComplaints,
  });
}

export function countByField(
  complaints: ComplaintRecord[],
  select: (complaint: ComplaintRecord) => string | null,
): { label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const complaint of complaints) {
    const label = select(complaint);
    if (!label || label === "—") continue;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function formatComplaintDate(value: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString();
}
