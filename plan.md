## Plan: Route-First Editor UI Refresh

Replace add/edit popups with route-driven right-side editor panels, convert bundle tabs to route-based navigation, and rebuild layout/styling around reusable global patterns so the editor area occupies maximum viewport space while controls stay compact and consistent.

**Steps**
1. Phase 1: Baseline routing and layout foundation
2. Add route-based bundle sections in [src/app/features/bundles/bundles.routes.ts](src/app/features/bundles/bundles.routes.ts) so overview/script/fragments/documents/generate are explicit URLs; preserve current default redirect behavior. This step blocks panel-route work.
3. Refactor [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.html](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.html), [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts), and [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.scss](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.scss) to replace MatTab navigation with compact route navigation and a central outlet-based content region. Depends on step 2.
4. Refactor shell height behavior in [src/app/core/layout/shell/shell.component.scss](src/app/core/layout/shell/shell.component.scss) plus global viewport contracts in [src/styles.scss](src/styles.scss) so content uses full available height with flex and min-height:0 patterns instead of viewport calculations.
5. Phase 2: Remove add/edit popups using right-panel routes
6. Create route-driven fragment/document editor panel components by reusing logic from existing add/edit flows in [src/app/features/bundles/components/fragment-dialog/fragment-dialog.component.ts](src/app/features/bundles/components/fragment-dialog/fragment-dialog.component.ts) and [src/app/features/bundles/components/document-dialog/document-dialog.component.ts](src/app/features/bundles/components/document-dialog/document-dialog.component.ts). Keep form behavior and validation parity.
7. Update [src/app/features/bundles/components/fragments-tab/fragments-tab.component.ts](src/app/features/bundles/components/fragments-tab/fragments-tab.component.ts) and [src/app/features/bundles/components/documents-tab/documents-tab.component.ts](src/app/features/bundles/components/documents-tab/documents-tab.component.ts) so add/edit actions navigate to panel routes instead of opening MatDialog; keep delete confirmation via existing confirm service.
8. Add panel host layout to fragment/document sections so list/table remains visible while editor panel opens on the right on desktop and stacks below on narrow viewports. Depends on steps 6-7.
9. Add navigation safety (dirty/invalid state protection) in bundle editing flow using current unsaved-change behavior from [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts). Depends on steps 6-8.
10. Phase 3: Standardize and reuse UI styling
11. Introduce shared design tokens/utilities in global style architecture referenced from [src/styles.scss](src/styles.scss), then migrate component styles away from hardcoded colors/sizes and duplicated utility classes.
12. Normalize spacing, empty/error/loading states, button groups, menu/button icon alignment, and table/card chrome across: [src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss](src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss), [src/app/features/bundles/components/document-preview/document-preview.component.scss](src/app/features/bundles/components/document-preview/document-preview.component.scss), [src/app/features/bundles/components/widget-inputs/widget-inputs.component.scss](src/app/features/bundles/components/widget-inputs/widget-inputs.component.scss), [src/app/features/bundles/components/fragments-tab/fragments-tab.component.scss](src/app/features/bundles/components/fragments-tab/fragments-tab.component.scss), and [src/app/features/bundles/components/documents-tab/documents-tab.component.scss](src/app/features/bundles/components/documents-tab/documents-tab.component.scss). Parallel with step 11 once token contract is defined.
13. Replace fixed-height viewport math in preview/editor areas to responsive flex/grid behavior, including the hardcoded preview height in [src/app/features/bundles/components/document-preview/document-preview.component.html](src/app/features/bundles/components/document-preview/document-preview.component.html) and container sizing in [src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss](src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss). Depends on steps 3-4.
14. Phase 4: Regression checks and polish
15. Update/add component specs affected by routing and UI behavior changes in bundle editor, fragments, and documents areas; keep assertions focused on route navigation and emitted bundle updates.
16. Perform visual and responsive QA for desktop/tablet/mobile with emphasis on right-panel behavior, editor fill, and control compactness.

**Relevant files**
- [src/app/features/bundles/bundles.routes.ts](src/app/features/bundles/bundles.routes.ts) — route model expansion from single edit route to section and panel child routes.
- [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts) — state ownership, unsaved-change logic, route coordination.
- [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.html](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.html) — replace tab markup with route navigation + outlet regions.
- [src/app/features/bundles/pages/bundle-editor/bundle-editor.component.scss](src/app/features/bundles/pages/bundle-editor/bundle-editor.component.scss) — remove 100vh usage, define compact toolbar/nav and scalable editor area.
- [src/app/core/layout/shell/shell.component.scss](src/app/core/layout/shell/shell.component.scss) — root layout height/flex contract.
- [src/styles.scss](src/styles.scss) — global tokens/utilities entrypoint and reusable shared classes.
- [src/app/features/bundles/components/fragments-tab/fragments-tab.component.ts](src/app/features/bundles/components/fragments-tab/fragments-tab.component.ts) — add/edit route navigation replacing dialog open calls.
- [src/app/features/bundles/components/documents-tab/documents-tab.component.ts](src/app/features/bundles/components/documents-tab/documents-tab.component.ts) — add/edit route navigation replacing dialog open calls.
- [src/app/features/bundles/components/document-preview/document-preview.component.html](src/app/features/bundles/components/document-preview/document-preview.component.html) — remove fixed height input dependency.
- [src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss](src/app/features/bundles/components/generate-preview-tab/generate-preview-tab.component.scss) — responsive grid, no viewport-math heights.

**Verification**
1. Run npm build in qik-studio and resolve all compile/type errors.
2. Run npm test in qik-studio; update tests only where behavior changed from dialogs/tabs to routes.
3. Manual flow test: bundle list -> open bundle -> switch section routes -> open fragment/document panel routes -> save/cancel -> return behavior and dirty-state prompts.
4. Manual responsive test at common breakpoints (mobile/tablet/desktop): editor fills viewport, right panel stacks appropriately, no clipped scroll regions.
5. Manual consistency pass: buttons, menus, status/empty/error patterns visually align and reuse shared classes instead of component-local duplicates.

**Decisions**
- Include: remove add/edit popups for fragment/document editing.
- Include: right-side editor panel UX for editing flows.
- Include: convert bundle tabs to route-based navigation.
- Exclude for now: replacing confirmation dialogs for destructive actions.
- Exclude for now: major state-management framework migration; keep current service/component ownership unless routing reveals a hard blocker.

**Further Considerations**
1. Panel width behavior recommendation: fixed max width plus fluid percentage for desktop, full-width stacked mode under tablet breakpoint.
2. Navigation semantics recommendation: keep existing section labels and map each label to stable route segments for deep links and browser history clarity.
3. Styling governance recommendation: add a lightweight design-audit script after token migration to prevent reintroduction of hardcoded colors and spacing drift.

## Issue Breakdown Draft (for GitHub issue workflow)

1. Title: Route-Based Bundle Editor Foundation (replace tab-only navigation)
Blocked by: None
What it delivers: Introduces section routes for bundle editing and swaps the current tab-only switching model for route-driven navigation while preserving existing save/back behavior and unsaved-change handling. Establishes the route/outlet structure required for side-panel editing.

2. Title: Fragment Editing via Right-Side Route Panel (remove add/edit popup)
Blocked by: #1
What it delivers: Replaces fragment add/edit dialog flows with component-to-component navigation into a right-side editor panel route, keeping fragment list context visible and preserving fragment validation/update behavior.

3. Title: Document Editing via Right-Side Route Panel (remove add/edit popup)
Blocked by: #1, #2
What it delivers: Replaces document add/edit dialog flows with a route panel editor that preserves document field validation and fragment selection/reordering behavior, while keeping documents context visible.

4. Title: Shared UI Style Tokens and Reusable Control Patterns
Blocked by: #1
What it delivers: Adds global reusable styling primitives for spacing, state surfaces, empty/loading/error states, and button/menu/widget consistency; removes duplicated per-component style definitions in core bundle-editor surfaces.

5. Title: Responsive Editor Real-Estate Optimization for Preview and Inputs
Blocked by: #1, #4
What it delivers: Removes fixed viewport-height calculations and fixed-width constraints that limit editing area; implements responsive flex/grid behavior so editor and preview surfaces resize cleanly across desktop/tablet/mobile.
