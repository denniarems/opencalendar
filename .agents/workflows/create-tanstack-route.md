---
description: Add a new frontend route using TanStack Router
---

This workflow explains how to add a new route in the React application using TanStack router.

1. **Create Route File**: Create a new file in `apps/web/src/routes/<path>.tsx` using standard TanStack file-based routing conventions (e.g., `_layout.tsx`, `index.tsx`, `$id.tsx`).
2. **Define Route**: Use `createFileRoute('/<path>')({ component: MyComponent })` to define the route logic.
3. **Build Component**: Create the React component for the page. Do NOT use `useMemo` or `useCallback` as per the React 19 codebase policy.
4. **Run Generator**: Ensure TanStack router generator runs to update `routeTree.gen.ts`. This is usually handled automatically by the Vite dev server (`bun run dev:web`).
5. **Add Navigation**: If applicable, update the navigation menu or sidebar to link to the new route using the `<Link to="/<path>">` component from `@tanstack/react-router`.
