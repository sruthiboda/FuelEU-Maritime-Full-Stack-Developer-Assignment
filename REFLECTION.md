# Reflection

Using AI agents for an end-to-end full-stack build reinforced a few key lessons:

1. **Prompt specificity matters** – Detailed architectural instructions (hexagonal layout, Prisma schema, React tabs) yielded better initial code. Vague prompts tended to produce incomplete adapters or wrong folder structures, costing time later.
2. **Strict TypeScript amplifies small mismatches** – Enabling `exactOptionalPropertyTypes` and Prisma 7’s config surfaced agent mistakes (e.g., `RouteFilters` typing, deprecated `datasource url`). Iterative lint/test runs right after generation prevented those errors from snowballing.
3. **Division of responsibilities** – Letting the agent handle repetitive scaffolding while I focused on domain rules (banking/pooling validations, CB math) delivered the best efficiency. Manual review remained essential for compliance with spec nuances.

**Efficiency gains vs manual coding:** Setup plus baseline CRUD would have taken several hours solo; with agents, the bulk of scaffolding was ready within ~45 minutes. The remaining time went into debugging Prisma/type issues and polishing UI/UX interactions. Overall, I estimate a 35–40% time savings.

**Improvements for next time:**

- Capture agent prompts/outputs live into `AGENT_WORKFLOW.md` instead of reconstructing them afterward.
- Introduce automated Prisma tests (using a test DB) earlier to validate banking/pooling flows against the actual database, not only mocked adapters.
- Add visual regression or storybook snippets for the dashboard tabs to document UI states formally.

