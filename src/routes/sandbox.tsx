import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical, RotateCcw, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { prepareIngestionPreview, type IngestionPreview } from "@/lib/ingestion-preview";

export const Route = createFileRoute("/sandbox")({
  head: () => ({
    meta: [
      { title: "Live Ingestion Sandbox | GrievanceIQ" },
      { name: "description", content: "Prepare a complaint draft for future analysis in the GrievanceIQ sandbox." },
      { property: "og:title", content: "Live Ingestion Sandbox | GrievanceIQ" },
      { property: "og:description", content: "Prepare a complaint draft without sending it to an external service." },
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
  const [draft, setDraft] = useState<DraftForm>(emptyDraft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<IngestionPreview | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setResult(null);
    setIsSubmitting(true);
    try {
      const preview = await prepareIngestionPreview(draft);
      setResult(preview);
    } catch {
      setErrorMessage("The preview could not be prepared. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearDraft() {
    setDraft(emptyDraft);
    setResult(null);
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
            <label htmlFor="complaint-text" className="text-sm font-medium">Complaint text</label>
            <Textarea
              id="complaint-text"
              required
              minLength={8}
              maxLength={4000}
              rows={8}
              value={draft.complaintText}
              onChange={(event) => setDraft((current) => ({ ...current, complaintText: event.target.value }))}
              placeholder="Enter citizen complaint in Hindi, English or Hinglish"
              className="min-h-48 resize-y"
            />
            <p className="text-xs text-muted-foreground">{draft.complaintText.length} / 4,000 characters</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="district" className="text-sm font-medium">District</label>
              <Input
                id="district"
                required
                value={draft.district}
                onChange={(event) => setDraft((current) => ({ ...current, district: event.target.value }))}
                placeholder="Enter district"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="ward" className="text-sm font-medium">Ward</label>
              <Input
                id="ward"
                value={draft.ward}
                onChange={(event) => setDraft((current) => ({ ...current, ward: event.target.value }))}
                placeholder="Enter ward (optional)"
              />
            </div>
          </div>
          {errorMessage && (
            <p role="alert" className="rounded-md border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">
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
                <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />
              ) : (
                <Send aria-hidden="true" />
              )}
              {isSubmitting ? "Preparing preview…" : "Prepare analysis preview"}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-md border border-border bg-card shadow-panel" aria-live="polite">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold">Analysis result</h2>
          <p className="mt-1 text-xs text-muted-foreground">No external analysis is performed</p>
        </div>
        {isSubmitting ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <span className="size-8 animate-spin rounded-full border-2 border-primary border-r-transparent" aria-hidden="true" />
            <p className="mt-4 text-sm font-medium">Preparing local preview</p>
            <p className="mt-1 text-xs text-muted-foreground">No complaint data is being sent.</p>
          </div>
        ) : result ? (
          <div className="p-5">
            <div className="rounded-md border border-status-teal/25 bg-status-teal/10 p-4">
              <p className="text-sm font-semibold text-foreground">Analysis not connected</p>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{result.message}</p>
            </div>
            <dl className="mt-5 divide-y divide-border">
              {[
                ["Detected language", "Not assessed"],
                ["Predicted category", "Not available"],
                ["Urgency", "Not assessed"],
                ["Confidence score", "Not available"],
                ["Similarity match", "Not checked"],
                ["Matched reference", "Not available"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : errorMessage ? (
          <div className="p-5">
            <p role="alert" className="rounded-md border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">
              {errorMessage}
            </p>
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <span className="grid size-11 place-items-center rounded-md bg-muted text-muted-foreground">
              <FlaskConical className="size-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-semibold">No preview prepared</p>
            <p className="mt-1 max-w-xs text-sm leading-5 text-muted-foreground">
              Analysis values will remain unavailable until a real service is connected.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}