import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FlaskConical, RotateCcw, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { COMPLAINTS_QUERY_KEY } from "@/lib/complaints";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Live Ingestion Sandbox | GrievanceIQ" },
      { name: "description", content: "Submit a citizen complaint directly to GrievanceIQ." },
      { property: "og:title", content: "Live Ingestion Sandbox | GrievanceIQ" },
      {
        property: "og:description",
        content: "Submit a citizen complaint directly to GrievanceIQ.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SandboxPage,
});

interface DraftForm {
  complaintText: string;
  district: string;
  ward: string;
}

const emptyDraft: DraftForm = { complaintText: "", district: "", ward: "" };

function SandboxPage() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<DraftForm>(emptyDraft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSubmitted(false);

    const complaintText = draft.complaintText.trim();
    const district = draft.district.trim();
    const ward = draft.ward.trim();

    if (complaintText.length < 8) {
      setErrorMessage("Complaint text must be at least 8 characters.");
      return;
    }

    if (!district) {
      setErrorMessage("District is required.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Omit .select() (Prefer: return=representation) so PostgREST uses
      // return=minimal and does not require an anon SELECT RLS policy on RETURNING.
      const { error } = await supabase.from("complaints").insert({
        complaint_text: complaintText,
        district,
        ward: ward || null,
      });

      if (error) {
        setErrorMessage(error.message || "The complaint could not be submitted. Please try again.");
        return;
      }

      setSubmitted(true);
      await queryClient.invalidateQueries({ queryKey: COMPLAINTS_QUERY_KEY });
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "The complaint could not be submitted. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearDraft() {
    setDraft(emptyDraft);
    setSubmitted(false);
    setErrorMessage("");
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
      <section className="rounded-md border border-border bg-card shadow-panel">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <span className="grid size-9 place-items-center rounded-md bg-accent text-accent-foreground">
            <FlaskConical className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Complaint draft</h2>
            <p className="mt-1 text-xs text-muted-foreground">Hindi, English, or Hinglish</p>
          </div>
        </div>
        <form className="space-y-5 p-5" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="complaint-text" className="text-sm font-medium">
              Complaint text
            </label>
            <Textarea
              id="complaint-text"
              required
              minLength={8}
              maxLength={4000}
              rows={8}
              value={draft.complaintText}
              onChange={(event) =>
                setDraft((current) => ({ ...current, complaintText: event.target.value }))
              }
              placeholder="Enter citizen complaint in Hindi, English or Hinglish"
              className="min-h-48 resize-y"
            />
            <p className="text-xs text-muted-foreground">
              {draft.complaintText.length} / 4,000 characters
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="district" className="text-sm font-medium">
                District
              </label>
              <Input
                id="district"
                required
                value={draft.district}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, district: event.target.value }))
                }
                placeholder="Enter district"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="ward" className="text-sm font-medium">
                Ward
              </label>
              <Input
                id="ward"
                value={draft.ward}
                onChange={(event) =>
                  setDraft((current) => ({ ...current, ward: event.target.value }))
                }
                placeholder="Enter ward (optional)"
              />
            </div>
          </div>
          {errorMessage && (
            <p
              role="alert"
              className="rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
            <Button type="button" variant="outline" onClick={clearDraft} disabled={isSubmitting}>
              <RotateCcw aria-hidden="true" />
              Clear
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <span
                  className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
                  aria-hidden="true"
                />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isSubmitting ? "Submitting…" : "Submit complaint"}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-border bg-card shadow-panel" aria-live="polite">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Submission status</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Records complaints directly in Supabase
          </p>
        </div>
        {isSubmitting ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <span
              className="size-8 animate-spin rounded-full border-2 border-primary border-r-transparent"
              aria-hidden="true"
            />
            <p className="mt-4 text-sm font-medium">Submitting complaint</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Saving complaint details to the database.
            </p>
          </div>
        ) : submitted ? (
          <div className="p-5">
            <div className="flex items-start gap-3 rounded-md border border-status-green/25 bg-status-green/10 p-4">
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-status-green"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">Complaint submitted</p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  Your complaint has been recorded.
                </p>
              </div>
            </div>
          </div>
        ) : errorMessage ? (
          <div className="p-5">
            <p
              role="alert"
              className="rounded-md border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <span className="grid size-11 place-items-center rounded-md bg-muted text-muted-foreground">
              <FlaskConical className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-semibold">No complaint submitted</p>
            <p className="mt-1 max-w-xs text-sm leading-5 text-muted-foreground">
              Fill in the complaint details and submit to record it.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
