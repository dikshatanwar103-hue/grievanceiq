export interface ComplaintDraft {
  complaintText: string;
  district: string;
  ward: string;
}

export interface IngestionPreview {
  status: "not-connected";
  message: string;
}

export async function prepareIngestionPreview(_draft: ComplaintDraft): Promise<IngestionPreview> {
  // Future integration point: connect this isolated handler to the /ingest-complaint service.
  await new Promise<void>((resolve) => setTimeout(resolve, 450));
  return {
    status: "not-connected",
    message: "No analysis service is connected. This draft has not been sent or analyzed.",
  };
}