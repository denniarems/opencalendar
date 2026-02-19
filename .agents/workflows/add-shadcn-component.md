---
description: Install and setup a new shadcn/ui component
---

This workflow explains how to properly add a shadcn component to the OpenCalendar frontend application.

// turbo
1. Run `bunx --bun shadcn@latest add <component_name> --cwd apps/web` in the terminal to add the component.
2. Verify the component was automatically created in `apps/web/src/components/ui/<component_name>.tsx`.
3. Read the created component's source code to understand its variants and props.
4. Import and use the component in your features using the `@/components/ui/` alias.
