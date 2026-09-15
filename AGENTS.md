# AGENTS.md

## Project Context
- Angular 18 application using standalone components, strict TypeScript, SCSS, Angular Material, Karma, and Jasmine.
- Main source lives under `src/app`; keep app-wide concerns in `core`, reusable UI and helpers in `shared`, and route-level features in `features`.
- This app talks to the Qik API and uses `public/` for static assets.

## Working Rules
- Prefer small, focused changes that match the existing structure and naming.
- Use Angular CLI generation patterns when adding new components, services, pipes, or routes.
- Keep business logic in services or helpers; keep components thin and presentation-focused.
- Reuse existing shared components, models, and utilities before introducing new abstractions.
- Keep styles in SCSS and align with the existing Angular Material theme and layout patterns.

## Code Quality
- Preserve strict typing and avoid `any` unless there is no practical alternative.
- Favor clear, explicit names over clever shortcuts.
- Keep templates simple and accessible; use semantic HTML and Material patterns where they already fit.
- Do not introduce new dependencies unless they clearly improve the app or are required by the change.

## Testing
- Add or update unit tests with every behavior change.
- Keep tests deterministic and focused on one responsibility.
- Use the existing Karma/Jasmine stack and run the narrowest useful test set first, then the full relevant suite if needed.
- Run Angular tests browserlessly only with `npx ng test --watch=false --browsers=ChromeHeadless --progress=false --source-map=false --code-coverage=false`.
- Do not run headed browser test sessions.
- Before handoff, verify with `npm test` and `npm run build` when the change affects app behavior.

## Documentation and Config
- Update `README.md` or docs when behavior, setup, or workflows change.
- Keep environment-specific values in `src/environments` and avoid hard-coding secrets or machine-specific settings.
- If a change affects API contracts or user flows, update the matching docs under `docs/`.

## Agent skills

### Issue tracker
GitHub Issues are used for this repo. See `docs/agents/issue-tracker.md`.

### Triage labels
The canonical triage label vocabulary is `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs
Single-context repo layout: root `CONTEXT.md` plus `docs/adr/`. See `docs/agents/domain.md`.
