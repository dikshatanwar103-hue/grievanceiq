# GrievanceIQ Demo Dashboard

## Goal
Build the supplied frontend-only GrievanceIQ prototype with a polished, responsive civic-tech dashboard and five working pages using synthetic demo data.

## Work
- Replace the home placeholder with the dashboard, analytics, hotspots, and recent complaint table.
- Add complaint explorer with search, filters, duplicate indicators, and complaint details.
- Add root-cause intelligence with human-verification labels and actions that create tracker tasks.
- Add prevention Kanban with working status changes and task creation.
- Add a complaint ingestion sandbox with loading, validation, and clearly labeled mock analysis.
- Establish a cohesive design system and shared navigation, then verify routes, interactions, and current build diagnostics.

## Technical details
- Keep the implementation frontend-only; no auth, database, external AI calls, or API keys.
- Use TanStack Router, React, TypeScript, Tailwind v4, existing UI conventions, Lucide icons, and Recharts where suitable.
- Keep demo data explicitly synthetic and structure the sandbox submission handler for a future `/ingest-complaint` integration.
