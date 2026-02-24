## Packages
uuid | Required for generating client-side unique IDs for tasks since there is no backend
@types/uuid | Type definitions for uuid
date-fns | Used for beautiful, human-readable date formatting

## Notes
- STRICTLY FRONTEND-ONLY app as requested.
- State is managed via a custom React Context (`useTasks`) and persisted to `localStorage`.
- No HTTP requests are made. `@tanstack/react-query` is only kept in App.tsx for template compatibility but not used for data fetching.
- Uses Shadcn UI components which are assumed to be pre-installed in `client/src/components/ui/`.
