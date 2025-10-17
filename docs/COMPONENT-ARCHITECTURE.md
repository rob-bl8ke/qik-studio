# Qik Studio - Component Architecture & Tree

**Last Updated:** October 17, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 📊 Component Tree Visualization

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          AppComponent (Root)                            │
│                         app-root / <router-outlet>                      │
│                                                                         │
│  Services: ThemeService, NotificationService, ErrorLoggerService       │
│  Providers: GlobalErrorHandler, HttpInterceptor                        │
└─────────┬───────────────────────────────────────────────────────────────┘
          │
          ├─────────────────────────────────────────────────┬─────────────┐
          │                                                 │             │
┌─────────▼─────────┐                            ┌─────────▼────────┐    │
│  HeaderComponent  │                            │ SidebarComponent │    │
│    app-header     │                            │   app-sidebar    │    │
│                   │                            │                  │    │
│  • Logo           │                            │  • Search        │    │
│  • Navigation     │                            │  • Filters       │    │
│  • Settings Btn   │                            │  • Sort Options  │    │
│  • Theme Toggle   │                            │  • New Template  │    │
└───────┬───────────┘                            └────────┬─────────┘    │
        │                                                 │              │
        │ Opens Dialog                            ┌───────▼─────────┐    │
        │                                         │ TemplateList     │    │
        ▼                                         │  Component       │    │
┌───────────────────┐                             │                  │    │
│ SettingsDialog    │                             │  • List View     │    │
│   Component       │                             │  • Filtering     │    │
│                   │                             │  • Sorting       │    │
│ Tabs:             │                             └────────┬─────────┘    │
│  • General        │                                      │              │
│  • Appearance     │                              ┌───────▼─────────┐    │
│  • Editor         │                              │ TemplateCard    │    │
│  • Advanced       │                              │   Component     │    │
│                   │                              │  (Repeated)     │    │
│ Features:         │                              │                 │    │
│  • Theme Switch   │                              │  • Card Display │    │
│  • Export/Import  │                              │  • Actions Menu │    │
│  • Reset Settings │                              │  • Tags         │    │
└───────────────────┘                              │  • Execute Btn  │    │
                                                   │  • Edit Btn     │    │
                                                   └────────┬────────┘    │
                                                            │             │
                                            ┌───────────────┴──────┐      │
                                            │                      │      │
                                    Opens Dialog            Opens Dialog  │
                                            │                      │      │
                              ┌─────────────▼──────────┐  ┌────────▼─────▼─────┐
                              │ TemplateExecution      │  │  TemplateEditor     │
                              │    Dialog              │  │    Component        │
                              │                        │  │   /editor/new       │
                              │  • Template Display    │  │   /editor/:id       │
                              │  • Execute Button      │  │                     │
                              │  • Execution Log       │  │  • Name Input       │
                              │  • Real-time Output    │  │  • Description      │
                              │  • Cancel/Close        │  │  • Tags             │
                              └────────────────────────┘  │  • CodeMirror       │
                                                          │  • Widget Builder   │
                                                          │  • Save/Cancel      │
                                                          └──────────┬──────────┘
                                                                     │
                                                              Opens Dialog
                                                                     │
                                                          ┌──────────▼──────────┐
                                                          │  WidgetBuilder      │
                                                          │    Dialog           │
                                                          │                     │
                                                          │  • Widget Type      │
                                                          │  • Configuration    │
                                                          │  • Preview          │
                                                          │  • Insert Code      │
                                                          └─────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                         Routed Components                               │
└─────────────────────────────────────────────────────────────────────────┘

Route: /                                    Route: /history
┌───────────────────────┐                   ┌──────────────────────────────┐
│ Home View             │                   │  ExecutionHistory Component  │
│ (Sidebar + Templates) │                   │                              │
└───────────────────────┘                   │  • Execution List            │
                                            │  • Filters                   │
                                            │  • Search                    │
                                            │  • Execution Cards           │
                                            └────────┬─────────────────────┘
                                                     │
                                              Opens Dialog
                                                     │
                                          ┌──────────▼───────────────────┐
                                          │ ExecutionDetailDialog         │
                                          │                               │
                                          │  • Execution Info             │
                                          │  • Full Output                │
                                          │  • Error Details              │
                                          │  • Execution Timeline         │
                                          └───────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                        Error Handling Layer                             │
└─────────────────────────────────────────────────────────────────────────┘

                         ┌────────────────────────┐
                         │  ErrorBoundary         │
                         │    Component           │
                         │  (Wraps any content)   │
                         │                        │
                         │  • Error Display       │
                         │  • Recovery Options    │
                         │  • Stack Trace (dev)   │
                         │  • Go Home / Reload    │
                         └────────────────────────┘
```

---

## 🎯 Component Directory

### Layout Components

#### 1. **AppComponent**
- **Selector:** `app-root`
- **Type:** Root Component
- **Route:** N/A (Bootstrap component)
- **Function:** Application shell and main container
- **Features:**
  - Theme initialization
  - Router outlet for lazy-loaded components
  - Sidebar visibility control based on route
  - Global error handler integration
- **Services:** ThemeService, Router
- **Children:** HeaderComponent, SidebarComponent, RouterOutlet

#### 2. **HeaderComponent**
- **Selector:** `app-header`
- **Type:** Layout Component
- **Parent:** AppComponent
- **Function:** Top navigation bar and branding
- **Features:**
  - Application logo/title
  - Navigation links
  - Settings button (opens SettingsDialog)
  - User profile (placeholder)
  - Responsive design
- **Services:** MatDialog (for settings)
- **Material:** MatToolbar, MatButton, MatIcon

#### 3. **SidebarComponent**
- **Selector:** `app-sidebar`
- **Type:** Layout Component
- **Parent:** AppComponent
- **Function:** Template browsing and filtering sidebar
- **Features:**
  - Search templates
  - Filter by tags
  - Sort templates (name, date created, modified, used)
  - New template button
  - Responsive collapsible
- **Services:** TemplateService, Router
- **Children:** TemplateListComponent
- **Material:** MatSidenav, MatFormField, MatInput, MatSelect, MatButton, MatIcon

---

### Template Library Components

#### 4. **TemplateListComponent**
- **Selector:** `app-template-list`
- **Type:** Display Component
- **Parent:** SidebarComponent
- **Function:** Display list of templates with filtering and sorting
- **Features:**
  - Reactive template list
  - Search integration
  - Sort integration
  - Template selection
  - Opens execution and edit dialogs
- **Inputs:**
  - `searchQuery: string`
  - `sortBy: string`
- **Services:** TemplateService, Router, MatDialog
- **Children:** TemplateCardComponent (repeated)
- **Material:** CommonModule

#### 5. **TemplateCardComponent**
- **Selector:** `app-template-card`
- **Type:** Presentation Component
- **Parent:** TemplateListComponent
- **Function:** Display individual template information
- **Features:**
  - Template name and description
  - Tags display
  - Last used timestamp (relative time)
  - Action menu (execute, edit, duplicate, delete, export)
  - Execute button (primary action)
- **Inputs:**
  - `template: Template`
- **Outputs:**
  - `execute: EventEmitter<Template>`
  - `edit: EventEmitter<Template>`
  - `duplicate: EventEmitter<Template>`
  - `delete: EventEmitter<Template>`
  - `export: EventEmitter<Template>`
- **Material:** MatCard, MatButton, MatIcon, MatMenu, MatChips, MatDivider

---

### Editor Components

#### 6. **TemplateEditorComponent**
- **Selector:** `app-template-editor`
- **Type:** Route Component / Editor
- **Routes:** `/editor/new`, `/editor/:id`
- **Function:** Create and edit Qik script templates
- **Features:**
  - Template name and description inputs
  - Tag management (add/remove)
  - CodeMirror 6 integration for script editing
  - Syntax highlighting for Qik language
  - Widget builder integration
  - Save and cancel actions
  - Auto-save (optional)
- **Services:** TemplateService, Router, ActivatedRoute, MatDialog
- **Material:** MatButton, MatIcon, MatFormField, MatInput, MatChips, MatToolbar, MatTooltip
- **Form:** Reactive Forms (FormBuilder)
- **Children:** CodeMirror Editor (external library)

---

### Dialog Components

#### 7. **SettingsDialogComponent**
- **Selector:** `app-settings-dialog`
- **Type:** Modal Dialog Component
- **Opened By:** HeaderComponent
- **Function:** Comprehensive application settings management
- **Features:**
  - **4 Tab Interface:**
    1. **General** - Auto-save, notifications, default template
    2. **Appearance** - Theme selection (Light/Dark/System), font size
    3. **Editor** - Tab size, word wrap, line numbers, minimap
    4. **Advanced** - Debug mode, telemetry, experimental features
  - Theme preview and instant switching
  - Export settings (JSON)
  - Import settings (JSON)
  - Reset to defaults
  - Dark theme support
  - Responsive design
- **Services:** SettingsService, ThemeService, NotificationService, MatDialogRef
- **Material:** MatDialog, MatTabs, MatFormField, MatSelect, MatButton, MatSlider, MatSlideToggle, MatIcon, MatDivider
- **Dimensions:** 800px width, max 95vw, auto height

#### 8. **TemplateExecutionDialogComponent**
- **Selector:** `app-template-execution-dialog`
- **Type:** Modal Dialog Component
- **Opened By:** TemplateListComponent, TemplateCardComponent
- **Function:** Execute templates and display real-time output
- **Features:**
  - Template information display
  - Execute button
  - Real-time execution output
  - Execution log stream
  - Error handling and display
  - Cancel execution
  - Close dialog
- **Inputs (Dialog Data):**
  - `template: Template`
- **Services:** TemplateService, MatDialogRef
- **Material:** MatDialog, MatButton, MatIcon, MatProgressSpinner
- **Dimensions:** 700px width, max 95vw, auto height

#### 9. **WidgetBuilderDialogComponent**
- **Selector:** `app-widget-builder-dialog`
- **Type:** Modal Dialog Component
- **Opened By:** TemplateEditorComponent
- **Function:** Visual builder for Qik script widgets
- **Features:**
  - Widget type selection (input, button, dropdown, etc.)
  - Configuration options based on widget type
  - Real-time code preview
  - Insert code into editor
  - Cancel without inserting
- **Inputs (Dialog Data):**
  - `currentScript: string` (optional)
- **Services:** MatDialogRef
- **Material:** MatDialog, MatFormField, MatInput, MatSelect, MatCheckbox, MatButton
- **Form:** Reactive Forms
- **Dimensions:** 600px width, max 95vw, auto height

#### 10. **ExecutionDetailDialogComponent**
- **Selector:** `app-execution-detail-dialog`
- **Type:** Modal Dialog Component
- **Opened By:** ExecutionHistoryComponent
- **Function:** Display detailed execution information
- **Features:**
  - Full execution details
  - Complete output/logs
  - Error details and stack traces
  - Execution timeline
  - Execution metadata (start time, duration, status)
  - Copy output to clipboard
- **Inputs (Dialog Data):**
  - `execution: Execution`
- **Services:** MatDialogRef
- **Material:** MatDialog, MatButton, MatIcon, MatExpansion
- **Dimensions:** 800px width, max 95vw, auto height

---

### History Components

#### 11. **ExecutionHistoryComponent**
- **Selector:** `app-execution-history`
- **Type:** Route Component
- **Route:** `/history`
- **Function:** Display history of template executions
- **Features:**
  - List of past executions
  - Search executions
  - Filter by status (success, error, running)
  - Filter by date range
  - Execution cards with summary
  - Click to view details (opens ExecutionDetailDialog)
  - Delete executions
  - Clear history
- **Services:** ExecutionService, MatDialog
- **Material:** MatCard, MatButton, MatIcon, MatFormField, MatInput, MatSelect, MatChip
- **Lazy Loaded:** Yes

---

### Utility Components

#### 12. **ErrorBoundaryComponent**
- **Selector:** `app-error-boundary`
- **Type:** Error Handler / Wrapper Component
- **Usage:** Wraps any component tree that needs error protection
- **Function:** Graceful error handling with recovery options
- **Features:**
  - Catches and displays errors gracefully
  - User-friendly error messages (no technical jargon)
  - Technical details panel (development mode only)
  - Stack trace display (collapsible)
  - **Recovery Actions:**
    - Go Home (navigate to `/`)
    - Reload Page (full app refresh)
  - Material Design error card
  - Dark theme support
  - Responsive design
- **Services:** ErrorLoggerService, Router
- **Material:** MatCard, MatButton, MatIcon, MatExpansion
- **Content Projection:** `<ng-content>` for wrapped components

---

## 🔧 Infrastructure Components

### Global Services (Not Components)

#### GlobalErrorHandlerService
- **Type:** Error Handler (implements `ErrorHandler`)
- **Function:** Catches all unhandled errors application-wide
- **Integration:**
  - Registered in `app.config.ts`
  - Works with ErrorLoggerService
  - Triggers NotificationService
  - Handles special error types (chunk load, network)

#### HttpInterceptor
- **Type:** Functional Interceptor
- **Function:** Intercepts all HTTP requests/responses
- **Features:**
  - Automatic error handling
  - Smart retry logic with exponential backoff
  - Auth token injection
  - Request/response logging (dev mode)
  - User notifications on errors

---

## 📦 Component Features Matrix

| Component | Lazy Loaded | Has Tests | Material UI | Forms | Routing | Dialogs |
|-----------|-------------|-----------|-------------|-------|---------|---------|
| AppComponent | No | ✅ | ❌ | ❌ | ✅ | ❌ |
| HeaderComponent | No | ✅ | ✅ | ❌ | ✅ | ✅ |
| SidebarComponent | No | ✅ | ✅ | ✅ | ✅ | ❌ |
| TemplateListComponent | No | ✅ | ❌ | ❌ | ✅ | ✅ |
| TemplateCardComponent | No | ✅ | ✅ | ❌ | ❌ | ❌ |
| TemplateEditorComponent | Yes | ✅ | ✅ | ✅ | ✅ | ✅ |
| ExecutionHistoryComponent | Yes | ✅ | ✅ | ✅ | ❌ | ✅ |
| SettingsDialogComponent | No | ✅ | ✅ | ✅ | ❌ | ❌ |
| TemplateExecutionDialogComponent | No | ✅ | ✅ | ❌ | ❌ | ❌ |
| WidgetBuilderDialogComponent | No | ✅ | ✅ | ✅ | ❌ | ❌ |
| ExecutionDetailDialogComponent | No | ✅ | ✅ | ❌ | ❌ | ❌ |
| ErrorBoundaryComponent | No | ✅ | ✅ | ❌ | ✅ | ❌ |

---

## 🔄 Data Flow Diagram

```
┌───────────────────────────────────────────────────────────────────┐
│                         Data Flow                                 │
└───────────────────────────────────────────────────────────────────┘

User Actions → Component Events → Services → API/Storage → State Updates
     │              │                │           │              │
     │              │                │           │              └──→ UI Updates
     │              │                │           │
     │              │                │           └──→ HTTP Interceptor
     │              │                │                   │
     │              │                │                   ├──→ Add Headers
     │              │                │                   ├──→ Handle Errors
     │              │                │                   ├──→ Retry Logic
     │              │                │                   └──→ Notifications
     │              │                │
     │              │                └──→ Services:
     │              │                       • TemplateService
     │              │                       • ExecutionService
     │              │                       • SettingsService
     │              │                       • ThemeService
     │              │                       • NotificationService
     │              │                       • ErrorLoggerService
     │              │
     │              └──→ Component Events:
     │                      • execute
     │                      • edit
     │                      • delete
     │                      • save
     │                      • cancel
     │
     └──→ User Actions:
             • Click buttons
             • Enter text
             • Select options
             • Navigate routes
```

---

## 🎨 Material Design Components Used

| Material Module | Used By | Purpose |
|----------------|---------|---------|
| MatToolbarModule | HeaderComponent | Top navigation bar |
| MatSidenavModule | SidebarComponent | Collapsible sidebar |
| MatCardModule | TemplateCard, ErrorBoundary, ExecutionHistory | Content cards |
| MatButtonModule | All components | Interactive buttons |
| MatIconModule | All components | Material icons |
| MatFormFieldModule | Multiple | Form input wrappers |
| MatInputModule | Multiple | Text inputs |
| MatSelectModule | Multiple | Dropdown selects |
| MatDialogModule | All dialog components | Modal dialogs |
| MatChipsModule | TemplateCard, TemplateEditor | Tag displays |
| MatMenuModule | TemplateCard | Action menus |
| MatDividerModule | Multiple | Visual separators |
| MatTabsModule | SettingsDialog | Tabbed interface |
| MatSlideToggleModule | SettingsDialog | Toggle switches |
| MatSliderModule | SettingsDialog | Range sliders |
| MatExpansionModule | ErrorBoundary, ExecutionDetail | Collapsible panels |
| MatProgressSpinnerModule | TemplateExecution | Loading indicators |
| MatTooltipModule | TemplateEditor | Helpful tooltips |
| MatCheckboxModule | WidgetBuilder | Checkboxes |

---

## 🧪 Testing Status

| Component | Tests Written | Tests Passing | Coverage |
|-----------|---------------|---------------|----------|
| AppComponent | ✅ 4 tests | ✅ 100% | High |
| HeaderComponent | ✅ 8 tests | ✅ 100% | High |
| SidebarComponent | ✅ 5 tests | ✅ 100% | Medium |
| TemplateListComponent | ✅ 1 test | ✅ 100% | Low |
| TemplateCardComponent | ✅ 11 tests | ✅ 100% | High |
| TemplateEditorComponent | ✅ 3 tests | ✅ 100% | Low |
| ExecutionHistoryComponent | ✅ 3 tests | ✅ 100% | Low |
| SettingsDialogComponent | ✅ 15 tests | ✅ 100% | High |
| TemplateExecutionDialogComponent | ✅ 3 tests | ✅ 100% | Medium |
| WidgetBuilderDialogComponent | ✅ 3 tests | ✅ 100% | Medium |
| ExecutionDetailDialogComponent | ✅ 3 tests | ✅ 100% | Medium |
| ErrorBoundaryComponent | ✅ 13 tests | ✅ 100% | High |
| **Phase 7 Services** | ✅ 49 tests | ✅ 100% | High |
| **HTTP Interceptor** | ✅ 11 tests | ✅ 100% | High |

**Total Tests:** 131 tests  
**Status:** All passing ✅

---

## 📁 File Structure

```
src/app/
├── components/
│   ├── layout/
│   │   ├── header/
│   │   │   ├── header.component.ts
│   │   │   ├── header.component.html
│   │   │   ├── header.component.scss
│   │   │   └── header.component.spec.ts
│   │   └── sidebar/
│   │       ├── sidebar.component.ts
│   │       ├── sidebar.component.html
│   │       ├── sidebar.component.scss
│   │       └── sidebar.component.spec.ts
│   ├── template-library/
│   │   ├── template-list/
│   │   │   ├── template-list.component.ts
│   │   │   ├── template-list.component.html
│   │   │   ├── template-list.component.scss
│   │   │   └── template-list.component.spec.ts
│   │   └── template-card/
│   │       ├── template-card.component.ts
│   │       ├── template-card.component.html
│   │       ├── template-card.component.scss
│   │       └── template-card.component.spec.ts
│   ├── template-editor/
│   │   ├── template-editor.component.ts
│   │   ├── template-editor.component.html
│   │   ├── template-editor.component.scss
│   │   └── template-editor.component.spec.ts
│   ├── execution-history/
│   │   ├── execution-history.component.ts
│   │   ├── execution-history.component.html
│   │   ├── execution-history.component.scss
│   │   └── execution-history.component.spec.ts
│   ├── settings-dialog/
│   │   ├── settings-dialog.component.ts
│   │   ├── settings-dialog.component.html
│   │   ├── settings-dialog.component.scss
│   │   └── settings-dialog.component.spec.ts
│   ├── template-execution-dialog/
│   │   ├── template-execution-dialog.component.ts
│   │   ├── template-execution-dialog.component.html
│   │   ├── template-execution-dialog.component.scss
│   │   └── template-execution-dialog.component.spec.ts
│   ├── widget-builder-dialog/
│   │   ├── widget-builder-dialog.component.ts
│   │   ├── widget-builder-dialog.component.html
│   │   ├── widget-builder-dialog.component.scss
│   │   └── widget-builder-dialog.component.spec.ts
│   ├── execution-detail-dialog/
│   │   ├── execution-detail-dialog.component.ts
│   │   ├── execution-detail-dialog.component.html
│   │   ├── execution-detail-dialog.component.scss
│   │   └── execution-detail-dialog.component.spec.ts
│   └── error-boundary/
│       ├── error-boundary.component.ts
│       ├── error-boundary.component.html
│       ├── error-boundary.component.scss
│       └── error-boundary.component.spec.ts
├── services/
│   ├── template.service.ts
│   ├── execution.service.ts
│   ├── notification.service.ts (Phase 7)
│   ├── settings.service.ts (Phase 7)
│   ├── theme.service.ts (Phase 7)
│   ├── error-logger.service.ts (Phase 7)
│   └── global-error-handler.service.ts (Phase 7)
├── interceptors/
│   ├── http.interceptor.ts (Phase 7)
│   └── http.interceptor.spec.ts
├── models/
│   ├── template.model.ts
│   └── execution.model.ts
├── app.component.ts
├── app.component.html
├── app.component.scss
├── app.component.spec.ts
├── app.config.ts
└── app.routes.ts
```

---

## 🚀 Component Relationships

### Parent-Child Relationships

```
AppComponent
├── HeaderComponent (always visible)
├── SidebarComponent (conditional)
│   └── TemplateListComponent
│       └── TemplateCardComponent × N
└── RouterOutlet
    ├── TemplateEditorComponent (route: /editor/new, /editor/:id)
    └── ExecutionHistoryComponent (route: /history)
```

### Dialog Relationships

```
HeaderComponent
└── Opens: SettingsDialogComponent

TemplateListComponent
├── Opens: TemplateExecutionDialogComponent
└── Opens: TemplateEditorComponent (via routing)

TemplateCardComponent (emits events to TemplateListComponent)
├── Execute → Opens: TemplateExecutionDialogComponent
└── Edit → Navigates to: TemplateEditorComponent

TemplateEditorComponent
└── Opens: WidgetBuilderDialogComponent

ExecutionHistoryComponent
└── Opens: ExecutionDetailDialogComponent
```

### Service Dependencies

```
Components → Services → Infrastructure

TemplateEditorComponent
├── TemplateService → HTTP → HttpInterceptor
├── Router
├── ActivatedRoute
└── MatDialog

SettingsDialogComponent
├── SettingsService → LocalStorage
├── ThemeService → LocalStorage + DOM
├── NotificationService → MatSnackBar
└── MatDialogRef

ErrorBoundaryComponent
├── ErrorLoggerService → Memory Storage
└── Router

All HTTP → HttpInterceptor
         ├── NotificationService (for errors)
         └── ErrorLoggerService (for logging)
```

---

## 📊 Component Complexity Matrix

| Component | Lines of Code | Complexity | Dependencies |
|-----------|--------------|------------|--------------|
| AppComponent | ~50 | Low | 3 |
| HeaderComponent | ~100 | Low | 2 |
| SidebarComponent | ~150 | Medium | 3 |
| TemplateListComponent | ~200 | Medium | 4 |
| TemplateCardComponent | ~150 | Low | 1 |
| TemplateEditorComponent | ~400 | High | 6 |
| ExecutionHistoryComponent | ~250 | Medium | 3 |
| SettingsDialogComponent | ~619 | High | 4 |
| TemplateExecutionDialogComponent | ~200 | Medium | 2 |
| WidgetBuilderDialogComponent | ~250 | Medium | 2 |
| ExecutionDetailDialogComponent | ~150 | Low | 1 |
| ErrorBoundaryComponent | ~113 | Low | 2 |

**Legend:**
- **Low:** Simple presentation, few dependencies
- **Medium:** Some logic, moderate dependencies
- **High:** Complex logic, many dependencies, large file

---

## 🔑 Key Takeaways

### Architecture Highlights

1. **Standalone Components** - All components use Angular 18+ standalone architecture
2. **Lazy Loading** - Editor and history components are lazy loaded for performance
3. **Material Design** - Consistent UI/UX with Angular Material
4. **Reactive Forms** - Form management with validation
5. **Dialog-Based** - Settings, execution, and widget builder use Material dialogs
6. **Error Handling** - Global error handler + error boundary component
7. **Theme Support** - Full light/dark theme with system detection
8. **HTTP Interceptor** - Centralized HTTP handling with retry and auth

### Component Patterns

- **Smart Components:** TemplateListComponent, TemplateEditorComponent, ExecutionHistoryComponent
- **Presentational Components:** TemplateCardComponent, HeaderComponent, SidebarComponent
- **Dialog Components:** All *DialogComponents
- **Layout Components:** HeaderComponent, SidebarComponent
- **Utility Components:** ErrorBoundaryComponent

### Best Practices Applied

✅ Single Responsibility Principle  
✅ Component-Service separation  
✅ Reactive state management  
✅ Type safety with TypeScript  
✅ Comprehensive testing  
✅ Material Design consistency  
✅ Responsive design  
✅ Accessibility considerations

---

**Document Version:** 1.0  
**Last Updated:** October 17, 2025  
**Status:** Phase 7 Complete (All 6 P0 features delivered)
