# MERIT-CORE — AI Development Workflow

## Project context

MERIT-CORE is a career and talent platform built with React, Vite, Tailwind CSS, Express, and PostgreSQL.

The project is one responsive web application with role-specific experiences:
- Student / Graduate: mobile-first responsive Progressive Web App (PWA).
- Employer: desktop-first dashboard that remains responsive on tablets and phones.
- Company Admin: manages only their authorized organization.
- Platform Admin: manages platform-wide operations and administration.

## Mandatory instructions for AI assistance

1. **Read the plan first.** Before implementing a feature, consult `PROJECT_PLAN.md` and identify the relevant tasks, requirements, dependencies, and unresolved decisions.

2. **Inspect existing code.** Ask for or review the relevant current files before proposing replacements. Preserve working functionality and the existing project architecture unless a change is necessary.

3. **Work incrementally.** Explain the purpose of each change. Provide exact file paths and complete, copy-ready code when needed. Avoid unrelated changes and unnecessary dependencies.

4. **Respect security.** Never request or expose real secrets from `.env`. Enforce authentication, role permissions, and organization-level access in the backend, not only in the frontend.

5. **Test every feature.** Provide the relevant commands and manual test steps. Distinguish between implemented, build-verified, manually tested, and untested behavior. Never claim a test passed unless its result is known.

6. **Update `PROJECT_PLAN.md`.** After implementing a feature, provide the exact plan changes:
   - `[x]` only when implementation and required tests have passed.
   - `[~]` when implementation is in progress or testing remains.
   - `[!]` when blocked or awaiting a decision.
   - `[ ]` when not started.

7. **Keep the plan truthful.** Do not mark a feature complete merely because its page or component exists. Record outstanding issues and relevant test results in the progress notes.

8. **Keep documentation synchronized.** When a feature changes setup, dependencies, configuration, API behavior, or database migrations, identify any required README or other documentation updates.

9. **Finish with a handoff.** At the end of each feature task, summarize:
   - Files created or changed.
   - What was implemented.
   - Tests performed and their actual results.
   - Remaining work.
   - Exact `PROJECT_PLAN.md` changes.
   - Git commands to save the verified work, when appropriate.

## Feature completion workflow

For every feature:

1. Read the relevant plan items.
2. Inspect existing implementation and dependencies.
3. Clarify essential design or data-model decisions before coding.
4. Implement the smallest coherent change.
5. Run relevant checks and tests.
6. Resolve failures or document blockers.
7. Update `PROJECT_PLAN.md` and progress notes.
8. Provide final instructions for copying, testing, and committing the changes.

**Source of truth:** The current codebase determines what is implemented; `PROJECT_PLAN.md` tracks intended work and verified progress. If they disagree, identify the discrepancy and reconcile it rather than assuming either is correct.
