Collecting workspace information# Qik Studio - Implementation Plan

Based on the specification and architecture provided, here's a phased implementation plan with small, testable increments:

---

## Phase 1: Foundation & Core Infrastructure ✅ COMPLETE

### 1.1 Project Setup & Configuration
- ✅ Install required dependencies (`ngx-markdown`, `monaco-editor`)
- ✅ Configure environment files with QikAPI base URL
- ✅ Set up basic Angular Material theme

### 1.2 Core Models & Utilities
**Files to create:**
- ✅ `src/app/shared/models/bundle.model.ts` - Bundle, Fragment, DocumentDefinition interfaces
- ✅ `src/app/shared/models/qik-api.model.ts` - QikAPI request/response interfaces
- ✅ `src/app/shared/utils/base64.util.ts` - encode/decode functions
- ✅ `src/app/shared/utils/validation.util.ts` - bundle validation helpers

**Tests:** Unit tests for utilities (encode/decode, validation rules)

---

## Phase 2: Storage & Bundle Management ⏳ IN PROGRESS

### 2.1 Bundle Storage Service
**Files to create:**
- [ ] `src/app/features/bundles/services/bundle-storage.service.ts`
- [ ] `src/app/features/bundles/services/bundle-storage.service.spec.ts`

**Functionality:**
- [ ] `getAll()` - Load bundles from localStorage
- [ ] `getById(id)` - Get single bundle
- [ ] `save(bundle)` - Create/update bundle
- [ ] `delete(id)` - Remove bundle
- [ ] Observable streams for reactive updates

**Tests:**
- [ ] CRUD operations
- [ ] localStorage persistence
- [ ] Observable emission on changes

### 2.2 Bundle Factory Service
**Files to create:**
- [ ] `src/app/features/bundles/services/bundle-factory.service.ts`
- [ ] `src/app/features/bundles/services/bundle-factory.service.spec.ts`

**Functionality:**
- [ ] `createNew(name, description?)` - Create bundle with defaults
- [ ] Default qikScript (Base64 encoded: `@var1 => "";`)
- [ ] Example fragment with placeholder
- [ ] Default document definition

**Tests:**
- [ ] Default values are correct
- [ ] UUIDs are generated
- [ ] Timestamps are set
- [ ] Base64 encoding is applied

---

## Phase 3: App Shell & Routing

### 3.1 Shell Component
**Files to create:**
- [ ] `src/app/core/layout/shell/shell.component.ts`
- [ ] `src/app/core/layout/shell/shell.component.html`
- [ ] `src/app/core/layout/shell/shell.component.scss`

**Features:**
- [ ] Material toolbar with app title
- [ ] Login/logout button (cosmetic)
- [ ] Router outlet for main content

**Tests:**
- [ ] Component renders
- [ ] Toolbar displays correctly

### 3.2 Routing Configuration
**Files to update:**
- [ ] app.routes.ts

**Routes:**
- [ ] `/` → redirect to `/bundles`
- [ ] `/bundles` → Bundle list
- [ ] `/bundles/:id` → Bundle editor
- [ ] `/login` → Login component (cosmetic)

---

## Phase 4: Auth (Cosmetic Only)

### 4.1 Auth Service
**Files to create:**
- [ ] `src/app/core/services/auth.service.ts`
- [ ] `src/app/core/services/auth.service.spec.ts`

**Functionality:**
- [ ] `login(username, password)` - Set logged-in state
- [ ] `logout()` - Clear state
- [ ] `isLoggedIn$` - Observable
- [ ] `currentUser$` - Observable
- [ ] localStorage persistence

**Tests:**
- [ ] Login sets state
- [ ] Logout clears state
- [ ] Observables emit correctly
- [ ] localStorage is updated

### 4.2 Login Component
**Files to create:**
- [ ] `src/app/features/auth/login/login.component.ts`
- [ ] `src/app/features/auth/login/login.component.html`

**Features:**
- [ ] Username/password form
- [ ] Login button calls `AuthService.login()`
- [ ] Navigate to `/bundles` on success

---

## Phase 5: QikAPI Integration

### 5.1 Config Service
**Files to create:**
- [ ] `src/app/core/services/config.service.ts`

**Functionality:**
- [ ] Read `qikApiBaseUrl` from environment
- [ ] Optional `qikApiToken` support

### 5.2 HTTP Interceptor
**Files to create:**
- [ ] `src/app/core/interceptors/auth.interceptor.ts`

**Functionality:**
- [ ] Add `Authorization: Bearer <token>` header if token exists

### 5.3 QikAPI Service
**Files to create:**
- [ ] `src/app/features/bundles/services/qik-api.service.ts`
- [ ] `src/app/features/bundles/services/qik-api.service.spec.ts`

**Methods:**
- [ ] `getWidgets(scriptBase64)` → Observable<QikWidgetResponse>
- [ ] `generateDocuments(request)` → Observable<QikGenerateResponse>

**Tests:**
- [ ] HTTP requests are formed correctly
- [ ] Base64 encoding/decoding works
- [ ] Error handling

---

## Phase 6: Bundle List View

### 6.1 Bundle List Component
**Files to create:**
- [ ] `src/app/features/bundles/pages/bundle-list/bundle-list.component.ts`
- [ ] `src/app/features/bundles/pages/bundle-list/bundle-list.component.html`
- [ ] `src/app/features/bundles/pages/bundle-list/bundle-list.component.scss`

**Features:**
- [ ] Display bundles in Material table/list
- [ ] Show name, description, last updated
- [ ] "Create Bundle" button → dialog
- [ ] "Import Bundle" file input
- [ ] Per-bundle actions: Open, Export, Delete

**Tests:**
- [ ] Bundles are displayed
- [ ] Create dialog opens
- [ ] Export downloads `.qikbundle` file
- [ ] Delete shows confirmation

### 6.2 Create Bundle Dialog
**Files to create:**
- [ ] `src/app/features/bundles/components/create-bundle-dialog/create-bundle-dialog.component.ts`

**Features:**
- [ ] Name input (required)
- [ ] Description input (optional)
- [ ] Create → call `BundleFactoryService.createNew()`
- [ ] Navigate to `/bundles/:id`

### 6.3 Import/Export
**Features:**
- [ ] Export: Download bundle as `.qikbundle` JSON
- [ ] Import: File input → validate → handle ID conflicts
- [ ] Conflict dialog: Rename / Overwrite / Cancel

**Tests:**
- [ ] Export creates valid JSON
- [ ] Import parses JSON correctly
- [ ] ID conflict is detected and handled

---

## Phase 7: Bundle Editor Shell

### 7.1 Bundle Editor Component
**Files to create:**
- [ ] `src/app/features/bundles/pages/bundle-editor/bundle-editor.component.ts`
- [ ] `src/app/features/bundles/pages/bundle-editor/bundle-editor.component.html`

**Features:**
- [ ] Resolve bundle by route param
- [ ] Material tabs: Overview, Script, Fragments, Documents, Generate
- [ ] Track dirty state
- [ ] Unsaved changes guard

**Tests:**
- [ ] Bundle loads from route
- [ ] Tabs render
- [ ] Navigation guard prompts on unsaved changes

---

## Phase 8: Editor Tabs

### 8.1 Overview Tab
**Files to create:**
- [ ] `src/app/features/bundles/components/bundle-overview-tab/bundle-overview-tab.component.ts`

**Features:**
- [ ] Edit name, description
- [ ] Show timestamps
- [ ] Save button

### 8.2 Script Tab
**Files to create:**
- [ ] `src/app/features/bundles/components/bundle-script-tab/bundle-script-tab.component.ts`

**Features:**
- [ ] Monaco editor with decoded script
- [ ] Save button (re-encode + persist)
- [ ] "Generate Widgets" button
- [ ] Display widget preview or raw JSON
- [ ] Error handling

**Tests:**
- [ ] Script decodes correctly
- [ ] Save re-encodes to Base64
- [ ] Widgets API is called
- [ ] Errors are displayed

### 8.3 Fragments Tab
**Files to create:**
- [ ] `src/app/features/bundles/components/bundle-fragments-tab/bundle-fragments-tab.component.ts`
- [ ] `src/app/features/bundles/components/fragment-editor-dialog/fragment-editor-dialog.component.ts`

**Features:**
- [ ] List fragments (name, description, tags)
- [ ] Add/Edit/Delete actions
- [ ] Fragment editor dialog (decoded markdown)
- [ ] Prevent deletion if fragment is referenced

**Tests:**
- [ ] Fragments display
- [ ] Add creates new fragment
- [ ] Edit updates fragment
- [ ] Delete is prevented when in use

### 8.4 Documents Tab
**Files to create:**
- [ ] `src/app/features/bundles/components/bundle-documents-tab/bundle-documents-tab.component.ts`
- [ ] `src/app/features/bundles/components/document-editor-dialog/document-editor-dialog.component.ts`

**Features:**
- [ ] List documents
- [ ] Add/Edit/Delete actions
- [ ] Document editor: name, description, outputPath
- [ ] Fragment selection and ordering (up/down or drag-drop)

**Tests:**
- [ ] Documents display
- [ ] Fragment ordering works
- [ ] Save updates document

### 8.5 Generate & Preview Tab
**Files to create:**
- [ ] `src/app/features/bundles/components/bundle-generate-tab/bundle-generate-tab.component.ts`

**Features:**
- [ ] Fetch widgets on tab open
- [ ] Render widgets as text inputs
- [ ] "Generate Documents" button
- [ ] Bundle validation before API call
- [ ] Display generated documents in dropdown
- [ ] Markdown preview (`ngx-markdown`)
- [ ] Copy raw markdown button
- [ ] Download button

**Tests:**
- [ ] Widgets are fetched
- [ ] Validation works
- [ ] Generate API is called
- [ ] Documents are displayed
- [ ] Download creates file with correct name

---

## Phase 9: Shared Components

### 9.1 Confirm Dialog
**Files to create:**
- [ ] `src/app/shared/components/confirm-dialog/confirm-dialog.component.ts`

**Features:**
- [ ] Reusable confirmation dialog
- [ ] Used for delete, unsaved changes, etc.

### 9.2 Markdown Preview
**Files to create:**
- [ ] `src/app/shared/components/markdown-preview/markdown-preview.component.ts`

**Features:**
- [ ] Wrapper around `ngx-markdown`
- [ ] Handle Base64 decoding if needed

---

## Phase 10: Polish & Testing

### 10.1 Accessibility
- [ ] Add aria labels
- [ ] Keyboard navigation
- [ ] Form labels

### 10.2 Error Handling
- [ ] Centralize error display (Material snackbar)
- [ ] Clear error messages for API failures
- [ ] Validation error messages

### 10.3 Responsive Layout
- [ ] Desktop/tablet layout
- [ ] Mobile consideration (basic)

### 10.4 E2E Tests
- [ ] Happy path: Create → Edit → Generate → Download
- [ ] Import/Export flow
- [ ] Error scenarios

---

## Testing Strategy

For each increment:
1. **Unit tests first** - Test services, utilities, and component logic
2. **Component tests** - Test component rendering and interaction
3. **Integration tests** - Test service interactions
4. **Manual testing** - Verify UI/UX in browser

**Test coverage goals:**
- Utilities: 100%
- Services: 90%+
- Components: 80%+

---

## Delivery Milestones

- **Milestone 1 (Phases 1-2):** Core models, storage, utilities ✅
- **Milestone 2 (Phases 3-4):** Shell, routing, auth
- **Milestone 3 (Phase 5):** QikAPI integration
- **Milestone 4 (Phase 6):** Bundle list view
- **Milestone 5 (Phases 7-8):** Bundle editor with all tabs
- **Milestone 6 (Phases 9-10):** Polish, shared components, testing

---

## Next Steps

**Ready to start Phase 2 (Bundle Storage)?**

I can generate:
1. The `BundleStorageService` with full implementation
2. Comprehensive Jasmine tests
3. The `BundleFactoryService` with tests

Let me know when you're ready to proceed!