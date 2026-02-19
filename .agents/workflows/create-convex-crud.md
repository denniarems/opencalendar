---
description: Create a complete backend entity with schema, queries, and mutations in Convex
---

This workflow guides you through creating a new entity in the Convex backend, including schema definition and CRUD operations.

1. **Define Schema**: Add the new table definition to `packages/backend/convex/schema.ts` using `defineTable()`. Validate fields strictly with `v.*` from `convex/values`.
2. **Create API File**: Create a new file `packages/backend/convex/<entityName>s.ts`. (Always make the filename plural, like `users.ts` or `bookings.ts`).
3. **Write Queries**: Define reading functions (e.g., `list`, `getById`) using `query` from `./_generated/server`.
4. **Write Mutations**: Define writing functions (e.g., `create`, `update`, `remove`) using `mutation` from `./_generated/server`.
5. **Validate Input**: Ensure all mutation arguments use `args: { ... }` with `v.*` for validation.
6. **Add Auth Checks**: If necessary, integrate authentication checks (e.g., validating user sessions from Better Auth context).
7. **Export Types**: If frontend needs specific types, export them from the Convex file. However, generic database types can be inferred.
