# AI Agent Workflow Log

## Agents Used

- Cursor Agent (GPT-5.1 Codex) – primary driver for coding, refactors, documentation.
- Github Copilot inline suggestions (within editor) – quick scaffolding/boilerplate assists.

## Prompts & Outputs

- **Example 1**
  - *Prompt*: “Scaffold the backend hexagonal structure: create core/domain/application/ports plus adapters and infrastructure folders. Add Prisma schema with routes, ship_compliance, banking, pooling tables.”
  - *Agent Output*: Generated directory creation commands, Prisma schema with models (`Route`, `ShipCompliance`, `BankEntry`, `Pool`, `PoolMember`) and enums, plus migration script to initialize Postgres schema.
- **Example 2**
  - *Prompt*: “Implement CreatePoolUseCase that enforces FuelEU pooling rules (sum ≥ 0, surplus not negative, deficits not worse) and add tests.”
  - *Agent Output*: Produced a use-case transferring surplus greedily, plus Vitest spec validating the redistribution logic. I refined the code to persist pool members via Prisma and ensured compliance snapshots update post-pool.

## Validation / Corrections

- Ran `npm run lint` and `npm run test` in both `backend/` and `frontend/` after each major change. Fixed TypeScript strict-mode errors (e.g., `RouteFilters` typing, Prisma return types) and regenerated Prisma client when the output directory changed.
- Adjusted agent-generated HTTP client logic to handle 204 responses safely and removed implicit `any` warnings flagged by the linter.
- Reworked Copilot’s initial React Query hooks to share a central `services`/ports layer and added tests for the tab navigation.

## Observations

- Agent sped up boilerplate: Prisma models, React component shells, and Vitest harnesses came together quickly.
- Hallucinations happened around Prisma config (deprecated `url` in schema) and TypeScript flags (`verbatimModuleSyntax` issues); required manual fixes.
- Combining Cursor Agent for structured edits plus Copilot for inline JSX/TS completions minimized context switching—especially when propagating domain types across backend and frontend.

## Best Practices Followed

- Used Cursor tasks to outline steps before coding each layer.
- Kept domain logic framework-free and interacted through ports.
- Leveraged Vitest for both backend (use-cases, HTTP adapters) and frontend (React Testing Library) to lock behavior before wiring UI polish.

