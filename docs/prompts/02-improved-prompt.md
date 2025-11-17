# consolidated, clarified, non-ambiguous specification prompt

You are an expert Angular architect and developer. Use the following specification and the in-context QikAPI documentation to implement the application.

The solution in this workspace already has a working boilerplate Angular solution. I want you to supply me with an implementation plan based on the information I provide you and the reference documentation included. The increments should be small enough to be implemented in small steps without getting tied down to too much complexity. The increments should be easily evaluated and should be backed up by Jasmine unit tests. Once you have understood the specification, supply me with an implementation plan.

---

## 1. Context & External Docs

* The application is a **SPA Angular front-end** for the **QikAPI** template generation REST API.
* QikAPI exposes endpoints including (but not limited to):

  * `POST /api/qik/widgets`
  * `POST /api/qik/generate`

* Two documents will be provided in context for you to reference during implementation:

  1. **QikAPI Swagger/OpenAPI spec** (`qikapi-swagger.json`)
  2. **QikAPI Getting Started Guide** (`qikapi-getting-started.md`)
* **Requirement:** Use those docs as the **source of truth** for request/response shapes and any additional capabilities.

---

## 2. High-Level Goal

Build an Angular SPA that lets users:

* Define **document bundles** consisting of:

  * One **Qik script**
  * Multiple **document fragments**
  * Multiple **document output definitions**
  * Per-bundle **placeholder configuration** (prefix/suffix)
* Generate **markdown-based documents** using Qik:

  * Dynamically generate input **widgets** from the script via QikAPI.
  * Collect user inputs.
  * Call QikAPI to generate one or more **markdown documents**.
  * Preview and download the generated markdown.

**Primary output type:** Markdown documents (even though QikAPI is filetype-agnostic).

---

## 3. Tech Stack & Libraries

* **Angular**: Angular 18 (as per existing project)
* **Angular Material**: for basic UI components
* **RxJS**, **TypeScript** etc. (already provided by the project)
* **Markdown rendering**: `ngx-markdown`
* **Script editor**: `monaco-editor` (`"monaco-editor": "^0.54.0"`)
* **Styling**: Use Angular Material + sensible layout, no fancy theming needed.

---

## 4. Data Model

### 4.1 Bundle Model

A **document bundle** is the core unit of work.

```ts
interface Bundle {
  id: string; // UUID, unique per bundle
  name: string;
  description?: string;
  version: number; // start at 1
  qikScript: string; // Base64-encoded script
  placeholderPrefix: string; // e.g. "@{"
  placeholderSuffix: string; // e.g. "}"
  fragments: Fragment[];
  documents: DocumentDefinition[];
  metadata: {
    createdAt: string; // ISO date string
    updatedAt: string; // ISO date string
  };
}
```

### 4.2 Fragment Model

```ts
interface Fragment {
  id: string; // UUID, bundle-local, not user-visible
  name: string; // user-visible
  description?: string;
  content: string; // Base64-encoded markdown text
  tags?: string[];
}
```

* Fragments are **referenced by ID**; names are for display only.
* Fragments have **no global ordering**; ordering is controlled per document.

### 4.3 Document Definition Model

```ts
interface DocumentDefinition {
  id: string; // UUID, bundle-local, not user-visible
  name: string; // user-visible label
  description?: string;
  outputPath: string; // logical path/filename, e.g. "deploy/steps.md"
  fragmentIds: string[]; // ordered list, referencing Fragment.id
}
```

* Documents are composed by **concatenating** fragments in the order defined by `fragmentIds`.
* `name` is for UI.
* `outputPath` is used:

  * As the key in the Qik `documents` map.
  * As the basis for the downloaded filename (flattened).

---

## 5. Storage & Import/Export

### 5.1 Local Storage

* All bundles are stored under a **single key** in `localStorage`, e.g.:

  ```ts
  localStorage["qikBundles"] = JSON.stringify(Bundle[]);
  ```

* **Only core model** is persisted:

  * No UI state (selected bundle, selected tab, etc.) is stored in this iteration.

### 5.2 Import / Export

* **Export**:

  * Export exactly one bundle as a single JSON file.
  * File extension: `.qikbundle`.
  * The file content is the **Bundle object** as defined above.

* **Import**:

  * Accepts a `.qikbundle` JSON file whose structure matches `Bundle`.
  * If the imported `Bundle.id` already exists:

    * Prompt the user to **rename / overwrite / cancel**.

---

## 6. Encoding Rules

* In storage (`Bundle` object) and in export/import:

  * `qikScript` is **Base64-encoded**.
  * `Fragment.content` is **Base64-encoded**.
* In the UI:

  * Script and fragments are **decoded to plain text** for editing.
  * On save:

    * Re-encode to Base64 before updating the bundle and before API calls.

---

## 7. API Integration

### 7.1 Configuration

* Qik API base URL is **configured via Angular environment files** (`environment.ts`, `environment.prod.ts`, etc.).
* Do **not** hard-code URLs in the code; use an injectable service that reads from environment config.

### 7.2 Auth / Headers

* Optionally support an API token loaded from environment:

  * Add an `Authorization` header if a token is configured:

    ```http
    Authorization: Bearer <token>
    ```

* No UI for editing base URL or token in this iteration.

### 7.3 Widgets Endpoint

* Use `POST /api/qik/widgets` to generate **input widgets** based on the current Qik script.
* First iteration behavior:

  * Treat **all widgets as simple text inputs**, regardless of type.
  * **Ignore** validation rules, defaults, help text, and grouping metadata.
* Scope:

  * In the script tab: used for **testing** the script → widgets mapping.
  * In the Generate & Preview tab: used to render actual input fields for a generation run.

### 7.4 Generate Endpoint

* Use `POST /api/qik/generate` to generate multiple documents.

* Request payload (conceptual):

  ```json
  {
    "script": "<Base64 Qik script>",
    "fragments": {
      "<fragmentKey>": "<Base64 fragment content>"
    },
    "documents": {
      "<outputPath>": "{<fragmentKey1>}{<fragmentKey2>}..."
    },
    "inputs": {
      "<variableName>": "<value>"
    },
    "placeholderPrefix": "<bundle.placeholderPrefix>",
    "placeholderSuffix": "<bundle.placeholderSuffix>"
  }
  ```

* Implementation detail:

  * Use **fragment IDs** as the keys in the `fragments` map (e.g., `"9f3e..."`).
  * For each document definition:

    * Build the value in `documents` as a concatenation of `{<fragmentId>}` in the order of `fragmentIds`.

* Response:

  * Expect a `documents` map with Base64-encoded content.
  * Decode to plain markdown for preview and download.

---

## 8. Screens & Navigation

### 8.1 Overall Structure

Two main views:

1. **Bundle List View**
2. **Bundle Editor View** (for a selected bundle)

Use Angular routing to navigate between them.

### 8.2 Bundle List View

* Shows all bundles with:

  * Name
  * Description
  * Last updated (`metadata.updatedAt`)

* Actions:

  * **Create Bundle**
  * **Import Bundle** (only here)
  * For each bundle:

    * **Open/Edit**
    * **Export**
    * **Delete**

* Deleting a bundle:

  * Shows a confirmation dialog.
  * Permanently removes the bundle from local storage (no recycle bin).

### 8.3 Bundle Editor View

For a single bundle, with **tabs**:

1. **Overview** (optional / minimal)

   * Show name, description, timestamps, basic info.
   * Provide rename / description editing.

2. **Qik Script Editor**

   * Use **Monaco editor** to edit decoded script text.
   * “Save” button:

     * Re-encodes to Base64.
     * Updates bundle.
   * “Generate Widgets” button:

     * Uses the **currently edited script content**, even if unsaved.
     * Calls `/api/qik/widgets`.
     * Shows raw widget metadata or a simple preview.
     * Display errors clearly if the request fails.

3. **Fragments Manager**

   * List all fragments:

     * Name, description, tag chips, count of referencing documents (optional but useful).
   * Actions:

     * Add fragment
     * Edit fragment
     * Delete fragment
   * Editing:

     * Use a text area or editor (decoded markdown text).
     * “Save” re-encodes content and updates the bundle.
   * Deleting:

     * If the fragment is used by any document:

       * **Prevent deletion**.
       * Show a message indicating it’s in use and must be removed from the relevant documents first.

4. **Documents (Output Definitions)**

   * List all documents:

     * Name, description, outputPath.
   * Actions:

     * Add document
     * Edit document
     * Delete document
   * Editing a document:

     * Change `name`, `description`, `outputPath`.
     * Manage the **ordered list of fragments**:

       * Select from available fragments in the bundle.
       * Add/remove fragments.
       * Reorder via up/down controls or drag-and-drop.
   * Deleting a document:

     * Does **not** affect fragments.
     * No cascades.

5. **Generate & Preview**

   * On entering this tab:

     * Optionally fetch widgets via `/api/qik/widgets` using the **saved** script.
   * Widget rendering:

     * Render all widgets as **text inputs**.
     * Inputs are **temporary**:

       * They reset when leaving this tab (first iteration).
   * “Generate Documents” button:

     * Performs basic validation (see below).
     * Calls `/api/qik/generate`.
     * On success:

       * Store the result **in memory only** (not persisted).
       * Populate a dropdown with document names (`DocumentDefinition.name`).
   * Preview:

     * A simple **select dropdown** of generated document names.
     * On selection:

       * Display **rendered markdown** using `ngx-markdown`.
     * Provide:

       * A “Copy raw markdown” button (copies plain markdown to clipboard).
       * A “Download” button that:

         * Uses `outputPath`, flattened (`"deploy/steps.md"` → `deploy_steps.md`), as the filename.
   * Only the **latest generation result** is kept in memory.

---

## 9. Behavior & Validation

### 9.1 New Bundle Defaults

When creating a new bundle:

* Prompt user for **name** (required) and optional description.
* Initialize:

  * `placeholderPrefix = "@{"`

  * `placeholderSuffix = "}"`

  * `qikScript` with Base64 of: `@var1 => "";`

  * One example fragment (Base64-encoded markdown), e.g.:

    ```md
    This is an example fragment. Replace @{var1} with your own value.
    ```

  * One document definition:

    * Name: `"New Document"` (or similar)
    * `outputPath = "output.md"`
    * `fragmentIds = []` (empty; user can add fragments later)

### 9.2 Bundle Validation Before Generation

Before calling `/api/qik/generate`, perform **simple validation**:

* Bundle must have **at least one fragment**.
* Bundle must have **at least one document**.
* Each document must have **at least one fragmentId**.
* Script must **not be empty**.
* Placeholder prefix/suffix must be **non-empty strings**.

If validation fails:

* Show a clear error message.
* Do **not** call the API.

### 9.3 Error Handling (Widgets & Generate)

* For `POST /api/qik/widgets` and `POST /api/qik/generate`:

  * If an error occurs:

    * Show a clear error message in the **Generate & Preview** tab.
    * For widgets, also reflect error in the **Qik Script** tab if appropriate.
  * Do **not** disable the bundle.
  * Allow the user to fix issues and click again.

---

## 10. Editing & Unsaved Changes

* Script and fragment editors:

  * Decode Base64 into plain text for editing.
  * Changes are **not auto-saved**.
  * The user must explicitly **click Save**.
* Navigation away from an editor with unsaved changes:

  * Prompt the user with a confirmation dialog (e.g., “You have unsaved changes. Discard them?”).
* In the Qik Script tab:

  * “Generate Widgets” uses the **current editor contents**, not necessarily the last saved version.

---

## 11. Auth UI (Cosmetic)

* Implement a **simple login/logout UX**:

  * A username/password form (no real backend call in this iteration).
  * A minimal auth service:

    * Tracks `isLoggedIn` + optional `username`.
    * Stores state in `localStorage`.
  * Top toolbar:

    * Shows “Login” when logged out → opens login form.
    * Shows username + “Logout” when logged in.
* Being logged in has **no effect** on access control for this iteration.

---

## 12. Non-Functional Requirements

* Use Angular Material components where appropriate.
* Aim for **basic accessibility**:

  * Labels for all inputs.
  * Keyboard-accessible buttons/controls.
* Reasonable desktop/tablet layout (full mobile optimization is not required for this iteration).
* Keep implementation straightforward; extensibility is a goal but secondary to clarity.

---

This is the refined, concise, and non-ambiguous specification you can use as a prompt.
If you’d like, next we can:

* Add a **shorter “summary prompt” version** for quick use, or
* Tailor this spec into concrete tasks (e.g. “generate Angular services”, “generate routes and components”).

# Suggested Architecture

Nice, this is a great point to zoom out and turn the spec into something you could hand to yourself / another dev as a roadmap.

I’ll keep this at the **architectural level** but still **concrete enough** to translate into tickets.

---

## 1. High-Level Architecture Overview

Think in terms of **three layers**:

1. **Core / Infrastructure**

   * App shell (toolbar, layout, routing)
   * Auth stub (login/logout UX)
   * Environment-based config (Qik API base URL + optional token)
   * HTTP interceptors (base URL + `Authorization: Bearer <token>`)

2. **Domain / Data**

   * TypeScript models (`Bundle`, `Fragment`, `DocumentDefinition`, etc.)
   * Local storage persistence
   * QikAPI integration (widgets + generate)
   * Validation rules

3. **Feature Modules**

   * **Auth** feature (cosmetic)
   * **Bundles** feature

     * Bundle List
     * Bundle Editor (tabs: Overview, Script, Fragments, Documents, Generate & Preview)

---

## 2. Suggested Project Structure

Rough file/module layout:

```text
src/app
  core/
    core.module.ts
    interceptors/
      auth.interceptor.ts
    services/
      auth.service.ts
      config.service.ts
      dialog.service.ts (optional)
    layout/
      shell.component.ts  (toolbar, router-outlet)
  shared/
    shared.module.ts
    components/
      confirm-dialog/
      markdown-preview/ (wrapper around ngx-markdown)
    models/
      bundle.model.ts
      qik-api.model.ts
    utils/
      base64.util.ts
      validation.util.ts

  features/
    auth/
      auth.module.ts
      login.component.ts
    bundles/
      bundles.module.ts
      pages/
        bundle-list/
        bundle-editor/
      components/
        bundle-overview-tab/
        bundle-script-tab/
        bundle-fragments-tab/
        bundle-documents-tab/
        bundle-generate-tab/
      services/
        bundle-storage.service.ts
        bundle-factory.service.ts (for new bundle defaults)
        qik-api.service.ts

  app-routing.module.ts
  app.module.ts
```

You don’t *have* to split it exactly like this, but this structure makes the tasks and ownership pretty clear.

---

## 3. Routing & Shell

### Tasks

1. **App Shell**

   * Create `ShellComponent` with:

     * Top toolbar:

       * App title
       * Login/logout menu
     * `<router-outlet>` for main content.

2. **Routing Setup**

   * `app-routing.module.ts`:

     * Route `/login` → `LoginComponent`.
     * Route `/bundles` → lazy-loaded BundlesModule.
     * Redirect `/` → `/bundles`.

3. **Guards (optional for now)**

   * You *may* define an `AuthGuard` but **don’t enforce it** yet (or keep it trivial).

---

## 4. Core & Shared Services

### 4.1 Config & HTTP

**Tasks**

1. **ConfigService**

   * Expose:

     * `qikApiBaseUrl: string`
     * `qikApiToken?: string`
   * Read from `environment.ts`.

2. **HTTP Interceptor**

   * Prepend API base URL (or at least use it inside `QikApiService`).
   * Add `Authorization: Bearer <token>` header when token present.

### 4.2 Auth (Cosmetic)

**Tasks**

1. `AuthService`

   * Methods:

     * `login(username: string, password: string): void` (fake, just set state)
     * `logout(): void`
     * `isLoggedIn$` as observable
     * `currentUser$` as observable
   * Persist state in `localStorage`.

2. `LoginComponent`

   * Simple username/password form.
   * Call `AuthService.login`.
   * On success, navigate to `/bundles`.

3. Shell toolbar integration

   * Show “Login” or username + “Logout”.
   * When logout clicked, call `AuthService.logout()`.

### 4.3 Shared Utilities

**Tasks**

* `base64.util.ts`

  * `encode(text: string): string`
  * `decode(b64: string): string`
* `validation.util.ts`

  * Helpers for checking bundle validity (fragments/documents/script).

---

## 5. Domain Models & Storage

### 5.1 Models

**Tasks**

* Define interfaces in `shared/models/bundle.model.ts`:

  * `Bundle`
  * `Fragment`
  * `DocumentDefinition`
* Define QikAPI request/response interfaces:

  * `QikGenerateRequest`, `QikGenerateResponse`
  * `QikWidgetRequest`, `QikWidgetResponse`, `QikWidget` (even if you ignore most of its fields initially).

### 5.2 Bundle Storage

**Tasks**

1. `BundleStorageService`

   * Responsible for:

     * `getAll(): Bundle[]`
     * `getById(id: string): Bundle | undefined`
     * `save(bundle: Bundle): void` (create/update)
     * `delete(id: string): void`
   * Uses a **single** localStorage key to store an array of bundles.

2. `BundleFactoryService`

   * `createNew(name: string, description?: string): Bundle`
   * Applies all defaults:

     * `version = 1`
     * timestamps
     * default prefix/suffix
     * default `qikScript = base64("@var1 => \"\";")`
     * example fragment
     * default blank document definition.

---

## 6. QikAPI Integration

### 6.1 QikApiService

**Tasks**

Implement `QikApiService` with methods:

1. `getWidgets(scriptBase64: string): Observable<QikWidgetResponse>`

   * Calls `POST /api/qik/widgets`.

2. `generateDocuments(payload: QikGenerateRequest): Observable<QikGenerateResponse>`

   * Calls `POST /api/qik/generate`.

3. Internally:

   * Build the `fragments` dictionary from `Bundle.fragments`.
   * Build the `documents` dictionary from `Bundle.documents`.
   * Pass `inputs`, `placeholderPrefix`, `placeholderSuffix`.

---

## 7. Bundles Feature – Pages & Tabs

### 7.1 Bundle List Page

**Tasks**

1. `BundleListComponent`

   * Fetch all bundles from `BundleStorageService`.
   * Show list using Angular Material table or list.
   * Actions:

     * **Create** → open dialog for name/description → use `BundleFactoryService` → save → go to editor.
     * **Open** → navigate to `/bundles/:id`.
     * **Export** → generate `.qikbundle` file.
     * **Delete** → confirm dialog → delete.

2. **Import**

   * File input → read JSON → validate as `Bundle` → handle id conflict (dialog: rename/overwrite/cancel) → save.

### 7.2 Bundle Editor Page

**Tasks**

1. `BundleEditorComponent`

   * Resolve bundle by ID from route.
   * Own the current `Bundle` state (in memory).
   * Track “dirty” state (unsaved changes).
   * Provide tab navigation:

     * Overview
     * Script
     * Fragments
     * Documents
     * Generate & Preview
   * Handle **unsaved changes** guard:

     * Prompt on navigation away if dirty.

---

## 8. Editor Tabs

### 8.1 Overview Tab

**Tasks**

* `BundleOverviewTabComponent`

  * Edit name, description.
  * Show created/updated timestamps.
  * Save button → updates bundle and persists via `BundleStorageService`.

### 8.2 Script Tab

**Tasks**

1. `BundleScriptTabComponent`

   * Use Monaco editor to show **decoded** script.
   * “Save” button:

     * Re-encode script,
     * Update bundle,
     * Persist.
   * “Generate Widgets” button:

     * Use **current editor contents** (not necessarily saved),
     * Temporarily encode to Base64,
     * Call `QikApiService.getWidgets`.
     * Show:

       * Either a simple list of widget keys,
       * Or a minimal live preview of text fields.
     * Display errors if call fails.

2. Warn on unsaved changes when switching away.

### 8.3 Fragments Tab

**Tasks**

1. `BundleFragmentsTabComponent`

   * Show list of fragments:

     * Name, description, tags.
     * (Optionally) count of referencing documents.
   * Actions:

     * Add fragment → open editor dialog.
     * Edit fragment → open editor dialog with decoded markdown.
     * Delete fragment → if referenced by any document → **prevent** and show message.

2. Fragment Editor Dialog

   * Decode Base64 to text.
   * “Save” → re-encode and update bundle.
   * Track unsaved changes.

### 8.4 Documents Tab

**Tasks**

1. `BundleDocumentsTabComponent`

   * List documents:

     * Name, description, outputPath.
   * Actions:

     * Add new document.
     * Edit document.
     * Delete document.

2. Document Editor

   * Edit `name`, `description`, `outputPath`.
   * Manage `fragmentIds` via:

     * Select available fragments from a list.
     * Add to document.
     * Reorder (up/down or drag-and-drop).
     * Remove.

3. No cascade delete:

   * Deleting a document does not affect fragments.

### 8.5 Generate & Preview Tab

**Tasks**

1. `BundleGenerateTabComponent`

   * On tab open:

     * Fetch widgets via `QikApiService.getWidgets(bundle.qikScript)`.
     * Render each widget as a **text input** (ignore type/constraints).
   * Inputs are **temporary**:

     * They reset if user leaves this tab.

2. Generate Flow

   * “Generate Documents” button:

     * Validate bundle:

       * ≥1 fragment, ≥1 document, each document has ≥1 fragment, script not empty, prefixes non-empty.
     * Build `QikGenerateRequest`.
     * Call `QikApiService.generateDocuments`.
     * If success:

       * Store generated documents (decoded text) in **component state only**.
     * If error:

       * Show clear error message.

3. Output Viewing

   * Dropdown listing documents by `DocumentDefinition.name`.
   * When selected:

     * Render markdown using `ngx-markdown`.
   * Provide:

     * “Copy raw markdown” → copy to clipboard.
     * “Download” → use flattened `outputPath` as filename (`deploy/steps.md` → `deploy_steps.md`).

---

## 9. Non-Functionals & Polish

**Tasks**

* Use Angular Material form fields, buttons, tabs, dialogs.
* Ensure labels on all inputs, basic keyboard navigation.
* Keep layout reasonably responsive for desktop/tablet.
* Centralize error handling messages (snackbar or inline alerts).
