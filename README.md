# Claims Ops Copilot Demo

A local-first prototype for a workers' compensation claims adjuster workflow. The app demonstrates a first-touch claim review flow with staged data only, including:

- intake and document quality review
- structured extraction with source-linked facts
- issue detection for missing or conflicting information
- draft brief generation with inline editing
- human review and approval
- audit trail, export, and manual handoff paths

## Demo focus

This prototype is designed for local demo use and intentionally keeps all state in memory. It does not connect to external systems or process real customer data.

## Run locally

```bash
pnpm install
npm run dev
```

Then open `http://127.0.0.1:3000`.

## Notes

- All cases use staged fake data.
- Refresh the browser tab to reset demo state.
- The workflow supports three demo paths: straightforward, ambiguous, and failure-mode claims.
