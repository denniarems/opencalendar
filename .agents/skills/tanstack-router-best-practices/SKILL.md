---
name: tanstack-router-best-practices
description: Best practices for routing in React with TanStack Router
license: MIT
compatibility: opencode
metadata:
  audience: developers
  stack:
    - React 19
    - TanStack Router
---

# TanStack Router Best Practices

## Overview
This skill provides guidelines for routing within the OpenCalendar frontend (`apps/web`), which utilizes TanStack Router for type-safe, file-based routing.

## Rules

### 1. File-System Routing
- Always place routes inside `apps/web/src/routes/`.
- Use the standard naming conventions:
  - `index.tsx` for route defaults.
  - `$postId.tsx` for dynamic segments.
  - `_layout.tsx` for layout wrappers that do not impact the URL path.

### 2. Route Definition
- Always export the `Route` object created with `createFileRoute`.
- Define the component using standard functional components.
- Example:
  ```tsx
  import { createFileRoute } from '@tanstack/react-router'
  
  export const Route = createFileRoute('/my-path')({
    component: MyComponent,
  })
  
  function MyComponent() {
    return <div>Hello</div>
  }
  ```

### 3. Data Fetching
- For data fetching, defer to Convex queries via `useQuery` inside the React component rather than route loaders, unless strictly necessary for SSR (not currently prioritized) or critical route conditions.

### 4. Type-Safe Navigation
- Internal navigation must strictly use the `<Link>` component from `@tanstack/react-router`.
- Use the `to` prop. Do not use standard HTML `<a>` tags for internal links, as they break SPA routing and type safety.
  ```tsx
  import { Link } from '@tanstack/react-router'

  <Link to="/users/$userId" params={{ userId: "123" }}>Go to User</Link>
  ```

### 5. Code Splitting
- Let TanStack router automatically and transparently handle code splitting for production builds.

### 6. Hooks
- Use `useNavigate` for programmatic navigation.
- Use `useParams` and `useSearch` for extracting URL context directly with full type safety derived from your route tree.
