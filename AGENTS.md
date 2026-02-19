# AGENTS.md - OpenCalendar Developer Guide

## Project Overview

OpenCalendar is a monorepo built with:

- **Frontend**: React 19 + TanStack Router + Vite
- **Backend**: Convex (reactive backend-as-a-service)
- **Styling**: TailwindCSS v4 + shadcn/ui
- **Auth**: Better Auth
- **Build**: Turborepo + Bun

## Build & Development Commands

### Root Commands

```bash
bun install          # Install dependencies
bun run dev          # Start all apps in development mode
bun run build        # Build all applications
bun run check-types # TypeScript type checking across all packages
bun run check       # Run oxlint + oxfmt (linting & formatting)
bun run deploy      # Deploy all applications
```

### Individual Apps

```bash
bun run dev:web        # Start only the web application (port 3001)
bun run dev:server     # Start only the backend (Convex)
bun run dev:setup      # Setup Convex project (first-time only)
bun run dev:native     # Run native mobile development
bun run deploy:web     # Deploy only the web application
bun run deploy:backend # Deploy only the backend
bun run destroy        # Destroy infrastructure
```

### Web App (apps/web)

```bash
cd apps/web
bun run build          # Build for production
bun run serve         # Preview production build
bun run start         # Start dev server
bun run check-types   # TypeScript check
```

### Backend (packages/backend)

```bash
cd packages/backend
bun run dev           # Run Convex dev server
bun run dev:setup     # Configure Convex project
```

### Testing

This project does **not** currently have a test framework configured. Tests can be added using Vitest or Bun test.

### Linting & Formatting

The project uses **oxlint** (not ESLint) and **oxfmt** (not Prettier):

```bash
bun run check         # Run oxlint + oxfmt with auto-fix
```

## Code Style Guidelines

### General Principles

- **Strict TypeScript**: All code must be type-safe with no `any` types
- **No Comments**: Do not add comments unless explicitly requested
- **Minimal Boilerplate**: Prefer concise implementations

### TypeScript Configuration

- `strict: true` - Full strict mode enabled
- `verbatimModuleSyntax: true` - Use explicit `import type` / `import { type }`
- `noUncheckedIndexedAccess: true` - Arrays always return `T | undefined`
- `noUnusedLocals: true` - No unused variables allowed
- `noUnusedParameters: true` - No unused function parameters

### Imports

**Frontend (apps/web):**

- Use path alias `@/*` for local imports: `import { Button } from "@/components/ui/button"`
- Use `import type` for type-only imports
- Convex imports: `import { api } from "@opencalendar/backend/convex/_generated/api"`

**Backend (packages/backend):**

- Use relative imports within the convex folder
- Convex generated imports: `import { query } from "./_generated/server"`

### Naming Conventions

- **Files**: kebab-case (e.g., `sign-in-form.tsx`, `health-check.ts`)
- **Components**: PascalCase (e.g., `SignInForm`, `Header`)
- **Hooks**: camelCase with `use` prefix (e.g., `useQuery`, `useState`)
- **Variables/Functions**: camelCase
- **Constants**: UPPER_SNAKE_CASE for compile-time constants, camelCase for runtime

### React Patterns

- Use **TanStack Router** for file-based routing (routes in `apps/web/src/routes/`)
- Use **TanStack Form** for form handling
- Use **Zod** for form validation
- Prefer functional components with hooks
- Use `class-variance-authority` (cva) for component variants
- Use `clsx` + `tailwind-merge` for conditional classes

### Error Handling

- Use `try/catch` for async operations
- Display errors to users via `sonner` toast notifications
- Validate inputs with Zod schemas
- Return appropriate HTTP status codes in API routes

### Styling (TailwindCSS v4)

- Use utility classes from TailwindCSS
- Use shadcn/ui components from `apps/web/src/components/ui/`
- Prefer `cn()` utility for conditional classes (from `lib/utils.ts`)
- Use CSS variables for theming (see `apps/web/src/styles/globals.css`)

### Convex Backend

- Define schema in `packages/backend/convex/schema.ts`
- Use `query` and `mutation` from `./_generated/server`
- Define args with Zod validators using `v.*` from `convex/values`
- Use Better Auth for authentication

### Environment Variables

- Use `@opencalendar/env` package for type-safe env vars
- Never commit secrets to version control
- Use `.env.local` files for local development

## Project Structure

```
opencalendar/
├── apps/
│   └── web/                    # React frontend
│       ├── src/
│       │   ├── components/    # React components
│       │   ├── routes/        # TanStack Router routes
│       │   ├── lib/           # Utilities (auth, utils)
│       │   └── styles/        # Global CSS
│       └── package.json
├── packages/
│   ├── backend/               # Convex backend
│   │   └── convex/
│   │       ├── schema.ts      # Database schema
│   │       ├── auth.ts        # Auth configuration
│   │       └── *.ts           # Query/mutation functions
│   ├── config/                # Shared TypeScript config
│   ├── env/                   # Environment variables
│   └── infra/                 # Cloudflare deployment
├── turbo.json                  # Turborepo config
├── package.json               # Root package.json
└── tsconfig.json              # Root TypeScript config
```

## Available Skills

This project has specialized skills loaded for agentic coding:

- `convex-functions` - Convex query/mutation patterns
- `convex-best-practices` - Production Convex patterns
- `convex-schema-validator` - Database schema validation
- `convex-realtime` - Real-time data patterns
- `convex-migrations` - Schema migration strategies
- `convex-file-storage` - File handling in Convex
- `convex-http-actions` - HTTP endpoints
- `convex-cron-jobs` - Scheduled tasks
- `convex-security-check` - Security audit guidelines
- `better-auth-best-practices` - Authentication patterns
- `react-doctor` - React codebase health
- `vercel-react-best-practices` - React performance
- `vercel-composition-patterns` - React component patterns
- `web-design-guidelines` - UI/UX guidelines
- `turborepo` - Monorepo patterns
- `task-manager` - Project task management
