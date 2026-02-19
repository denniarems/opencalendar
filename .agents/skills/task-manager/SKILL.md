---
name: task-manager
description: Manage OpenCalendar project tasks with hierarchical tracking, status updates, and progress reporting
license: MIT
compatibility: opencode
metadata:
  audience: developers
  workflow: task-management
  project: OpenCalendar
  stack:
    - React 19
    - TanStack Router
    - Vite
    - Convex
    - TailwindCSS v4
    - shadcn/ui
    - Better Auth
    - Turborepo
    - Bun
---

# OpenCalendar Task Manager Skill

## Overview

This skill provides AI-assisted task management for the OpenCalendar project - a YouCanBook.me clone. It maintains a hierarchical task tracking system through `plans\tasks.json` and ensures consistent progress tracking, status updates, and development workflow management.

## What I Do

- Read and parse `plans\tasks.json` to understand project structure and current state
- Identify the next pending task based on priority (P0 → P1) and critical path order
- Update task status fields in `plans\tasks.json` upon completion (pending → in_progress → complete → blocked)
- Generate formatted progress reports showing completion percentages per main task
- Verify parent task completion before starting child tasks (nano → mini → sub → main hierarchy)
- Generate properly formatted git commit messages with task IDs
- Track blocked tasks and suggest alternative work items
- Maintain plans\tasks.json integrity with automatic backups before modifications
- Cascade status updates when all child tasks are complete
- Provide session handoff summaries for team continuity

## When to Use Me

| Scenario             | Trigger Phrase                   | Action                                 |
| -------------------- | -------------------------------- | -------------------------------------- |
| Starting development | "What should I work on next?"    | Identify next pending P0 task          |
| Completing work      | "I completed [TASK-ID]"          | Update status, suggest next task       |
| Checking progress    | "Show progress report"           | Generate completion summary            |
| Getting blocked      | "I'm blocked on [TASK-ID]"       | Document blocker, suggest alternatives |
| Ending session       | "Create handoff summary"         | Document state for next session        |
| Starting task        | "Start working on [TASK-ID]"     | Set in_progress, display task info     |
| Task status          | "What's the status of [TASK-ID]" | Report current task state              |

## Task Hierarchy Structure

```
┌─────────────────────────────────────────────────────────┐
│ MAIN-XXX (Major Feature Areas)                          │
│ Estimated: 20-30 hours                                  │
│ Example: MAIN-001 - Database Schema & Convex Backend    │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ SUB-XXX-XX (Major Components)                           │
│ Estimated: 6-10 hours                                   │
│ Example: SUB-001-01 - Core Schema Definition            │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ MINI-XXX-XX-XX (Implementation Units)                   │
│ Estimated: 2-4 hours                                    │
│ Example: MINI-001-01-01 - Users Collection Schema       │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│ NANO-XXX-XX-XX-XX (Atomic Changes)                      │
│ Estimated: 15-30 minutes                                │
│ Example: NANO-001-01-01-01 - Define users document type │
└─────────────────────────────────────────────────────────┘
```

## Critical Path Order

Complete tasks in this sequence for MVP delivery:

```
1. MAIN-001: Database Schema & Convex Backend Setup      (24h)
2. MAIN-002: Authentication & User Management            (20h)
3. MAIN-003: Google Calendar Integration                 (32h)
4. MAIN-004: Availability Management System              (24h)
5. MAIN-005: Booking Flow & Public Pages                 (28h)
6. MAIN-006: User Settings & Profile Management          (16h)
7. MAIN-007: Infrastructure & Deployment                 (12h)
8. MAIN-008: Testing & Quality Assurance                 (20h)
9. MAIN-009: Documentation & Launch Preparation          (12h)
                                                        ───────
                                    Total Estimated:    188h
```

## Task Status Values

| Status      | Value         | Description                     |
| ----------- | ------------- | ------------------------------- |
| Pending     | `pending`     | Task not yet started            |
| In Progress | `in_progress` | Currently being worked on       |
| Complete    | `complete`    | Finished and verified           |
| Blocked     | `blocked`     | Cannot proceed, reason in notes |

## Priority Values

| Priority | Value | Description                          |
| -------- | ----- | ------------------------------------ |
| Critical | `P0`  | Must complete for MVP, work on first |
| High     | `P1`  | Important but can defer if blocked   |
| Medium   | `P2`  | Nice to have, post-MVP features      |

## Commands & Triggers

### Start Session

```
User: What should I work on next?

Skill Response:
🔧 Next Task: NANO-001-01-01-01
📋 Title: Define users document type in schema.ts
📁 File: packages/backend/convex/schema.ts
⏱️  Estimated: 0.5 hours
🎯 Parent: MINI-001-01-01 (Users Collection Schema)
📊 Main Task Progress: MAIN-001 (0% complete)

Ready to start? Say "Start working on NANO-001-01-01-01"
```

### Complete Task

```
User: I completed NANO-001-01-01-01, implemented user schema

Skill Response:
✅ Task Complete: NANO-001-01-01-01
📝 Updated: plans\tasks.json status → complete
📊 Parent Progress: MINI-001-01-01 (20% complete, 1/5 nano tasks)

🔗 Next Task: NANO-001-01-01-02
📋 Title: Add users table to Convex schema definition

💡 Commit Message:
feat: [NANO-001-01-01-01] Define users document type

- Created User interface with authId, email, name fields
- Added proper TypeScript types for Convex documents
```

### Progress Report

```
User: Show progress report

Skill Response:
📊 OpenCalendar Progress Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MAIN-001 (Database Schema): 45% complete ████████░░░░░░
  └─ SUB-001-01: ✅ Complete
  └─ SUB-001-02: 🔄 In Progress (2/4 mini tasks)
  └─ SUB-001-03: ⏳ Pending
  └─ SUB-001-04: ⏳ Pending

MAIN-002 (Authentication): 15% complete ███░░░░░░░░░
  └─ SUB-002-01: 🔄 In Progress (1/3 mini tasks)
  └─ SUB-002-02: ⏳ Pending
  └─ SUB-002-03: ⏳ Pending

MAIN-003 (Calendar Integration): 0% complete ░░░░░░░░░░
MAIN-004 (Availability): 0% complete ░░░░░░░░░░
MAIN-005 (Booking Flow): 0% complete ░░░░░░░░░░

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Current Focus: NANO-001-02-02-03
⏱️  Session Time: 2.5 hours
⚠️  Blocked: None
📋 Next: NANO-001-02-02-04
```

### Report Blocker

```
User: I'm blocked on NANO-001-01-01-01 because Google OAuth docs are unclear

Skill Response:
⚠️  Task Blocked: NANO-001-01-01-01
🚫 Reason: Google OAuth documentation unclear
📝 Notes: Added to plans\tasks.json for tracking

❓ To Unblock:
   - Review Better Auth OAuth documentation
   - Check packages/backend/convex/auth.ts examples
   - Ask for clarification on OAuth scope requirements

📋 Alternative Tasks (same priority):
   1. NANO-001-01-01-02 (Add users table to schema)
   2. NANO-001-01-01-03 (Create indexes for users)

Which would you like to work on instead?
```

### Session Handoff

```
User: Create handoff summary for next session

Skill Response:
📋 Session Handoff Summary
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Date: 2024-01-15
Session Duration: 4 hours

✅ Completed This Session:
   - NANO-001-01-01-01: Define users document type
   - NANO-001-01-01-02: Add users table to schema
   - NANO-001-01-01-03: Create indexes for users

🔄 In Progress:
   - NANO-001-01-01-04: Export User type (50% complete)
     Notes: Need to verify type export pattern

⚠️  Blockers: None

📋 Next Session Should Start With:
   1. Complete NANO-001-01-01-04
   2. Start NANO-001-01-01-05 (Write TypeScript tests)
   3. Begin MINI-001-01-02 (Calendars Collection)

📊 Overall Progress: 12% of MVP complete
🎯 On Track For: MVP in ~160 hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
plans\tasks.json backed up to: plans\tasks.json.2024-01-15.backup
```

## Rules

### Critical Rules (Must Follow)

| ID       | Rule                                                    | Enforcement |
| -------- | ------------------------------------------------------- | ----------- |
| RULE-001 | Never mark parent complete before all children complete | Automatic   |
| RULE-002 | Always update plans\tasks.json after any work                 | Manual      |
| RULE-003 | Maintain valid JSON in plans\tasks.json at all times          | Automatic   |
| RULE-004 | Create backup before modifying plans\tasks.json               | Automatic   |

### High Priority Rules

| ID       | Rule                                             | Enforcement |
| -------- | ------------------------------------------------ | ----------- |
| RULE-005 | Always work P0 tasks before P1 tasks             | Automatic   |
| RULE-006 | Follow critical path order (MAIN-001 → MAIN-005) | Automatic   |
| RULE-007 | Create/modify files at specified filePath        | Manual      |

### Medium Priority Rules

| ID       | Rule                                          | Enforcement |
| -------- | --------------------------------------------- | ----------- |
| RULE-008 | Include task ID in all git commit messages    | Manual      |
| RULE-009 | Add completion notes to finished tasks        | Manual      |
| RULE-010 | Verify implementation before marking complete | Manual      |

## Output Templates

### Task Start Notification

```
🔧 Starting: [{{taskId}}] {{taskTitle}}
📁 File: {{filePath}}
⏱️  Estimated: {{estimatedHours}} hours
📝 Description: {{description}}
🎯 Parent: {{parentTaskId}} ({{parentTaskProgress}})
```

### Task Complete Notification

```
✅ Complete: [{{taskId}}] {{taskTitle}}
📝 Changes: {{completionNotes}}
🧪 Tested: {{tested}} ({{testMethod}})
📊 Parent Progress: {{parentTaskId}} ({{parentPercentage}})
🔗 Next: {{nextTaskId}} {{nextTaskTitle}}

💡 Commit Message:
{{commitMessage}}
```

### Progress Report Template

```
📊 OpenCalendar Progress Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{#each mainTasks}}
{{this.id}} ({{this.title}}): {{this.percentage}}% complete {{this.progressBar}}
  {{#each this.subtasks}}
  └─ {{this.id}}: {{this.statusIcon}} {{this.title}}
  {{/each}}
{{/each}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Current Focus: {{currentTaskId}}
⏱️  Session Time: {{sessionTime}}
⚠️  Blocked: {{blockedCount}}
📋 Next: {{nextTaskId}}
```

## File Structure Reference

```
opencalendar/
├── apps/
│   └── web/                    # React frontend
│       ├── src/
│       │   ├── components/     # React components
│       │   ├── routes/         # TanStack Router routes
│       │   ├── lib/            # Utilities (auth, utils)
│       │   └── styles/         # Global CSS
│       └── package.json
├── packages/
│   ├── backend/                # Convex backend
│   │   └── convex/
│   │       ├── schema.ts       # Database schema
│   │       ├── auth.ts         # Auth configuration
│   │       └── *.ts            # Query/mutation functions
│   ├── config/                 # Shared TypeScript config
│   ├── env/                    # Environment variables
│   └── infra/                  # Cloudflare deployment
├── plans\tasks.json                  # ⭐ TASK TRACKING (SOURCE OF TRUTH)
├── turbo.json                  # Turborepo config
├── package.json                # Root package.json
└── tsconfig.json               # Root TypeScript config
```

## Integration Commands

### Git Operations

```bash
# Stage changes
git add {{filePath}}

# Commit with task ID
git commit -m "feat: [{{taskId}}] {{taskTitle}}"

# Push to remote
git push origin main

# Create backup branch
git branch backup/{{taskId}}-{{date}}
```

### Bun/Turborepo Operations

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build production
bun run build

# Run tests
bun run test

# Run linting
bun run turbo run lint

# Type check
bun run tsc --noEmit
```

### Convex Operations

```bash
# Start local development
bun run convex dev

# Deploy to production
bun run convex deploy

# Open dashboard
bun run convex dashboard

# Run database migration
bun run convex migrate
```

## Workflow Examples

### Example 1: Complete Development Session

```
1. User: "What should I work on next?"
2. Skill: Returns NANO-001-01-01-01 with file path and estimate
3. User: "Start working on NANO-001-01-01-01"
4. Skill: Updates status to in_progress, displays task details
5. [User works on task, creates/modifies files]
6. User: "I completed NANO-001-01-01-01"
7. Skill: Updates status to complete, suggests next task
8. [Repeat for additional tasks]
9. User: "Create handoff summary"
10. Skill: Generates session summary, backs up plans\tasks.json
```

### Example 2: Handling Blockers

```
1. User: "I'm blocked on NANO-001-01-01-01"
2. Skill: Updates status to blocked, asks for reason
3. User: "Need clarification on authId format"
4. Skill: Documents reason, suggests alternative tasks
5. User: "I'll work on NANO-001-01-01-02 instead"
6. Skill: Updates task selection, continues workflow
```

### Example 3: Progress Check

```
1. User: "Show progress report"
2. Skill: Reads plans\tasks.json, calculates percentages
3. Skill: Displays formatted progress report
4. User: "What's blocking us?"
5. Skill: Lists all tasks with blocked status
6. User: "Let's unblock NANO-001-01-01-01"
7. Skill: Provides unblock suggestions, updates status
```

## Error Handling

### plans\tasks.json Not Found

```
❌ Error: plans\tasks.json not found

Expected location: opencalendar/plans\tasks.json

Actions:
1. Verify you're in the project root directory
2. Check if file was moved or renamed
3. Restore from backup: plans\tasks.json.backup

Cannot proceed without plans\tasks.json - it is the source of truth.
```

### Invalid JSON Structure

```
❌ Error: Invalid JSON in plans\tasks.json

Location: Line {{lineNumber}}, Column {{columnNumber}}
Error: {{errorMessage}}

Actions:
1. Restore from backup: plans\tasks.json.backup
2. Validate JSON with: bun run validate-json
3. Fix syntax error and retry

Backup created automatically before each modification.
```

### Task ID Not Found

```
❌ Error: Task ID {{taskId}} not found

Possible Issues:
1. Typo in task ID (check format: NANO-XXX-XX-XX-XX)
2. Task was removed (should never happen)
3. plans\tasks.json is outdated

Actions:
1. Run "What should I work on next?" to get valid task ID
2. Check plans\tasks.json for correct task ID format
3. Restore from backup if file was corrupted
```

### Parent Task Incomplete

```
⚠️  Warning: Cannot start {{taskId}}

Reason: Parent task {{parentTaskId}} is not complete

Hierarchy Rule:
- All sibling nano tasks must be complete before mini task
- All mini tasks must be complete before sub task
- All sub tasks must be complete before main task

Suggested Actions:
1. Complete remaining sibling tasks first
2. Or mark parent as complete if children are done
3. Check plans\tasks.json for accurate status
```

## Notes

- **Single Source of Truth**: The `plans\tasks.json` file is the authoritative record of project progress
- **Always Read First**: Always read plans\tasks.json before starting any development work
- **Always Update After**: Always update plans\tasks.json after completing any work
- **Sequential Completion**: Work through hierarchy sequentially (nano → mini → sub → main)
- **Reality Check**: If plans\tasks.json conflicts with actual code state, update plans\tasks.json to reflect reality
- **Ask When Unclear**: Request clarification if task instructions are ambiguous before proceeding
- **Backup Safety**: Automatic backups are created before every plans\tasks.json modification
- **Commit Trail**: Every commit should reference the task ID for traceability

---

**Skill Version**: 1.0.0  
**Last Updated**: 2024-01-15  
**Maintainer**: OpenCalendar Team  
**License**: MIT
