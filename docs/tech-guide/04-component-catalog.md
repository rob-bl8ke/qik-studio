# 2.1 Component Catalog

**Complete reference for all 12 components in Qik Studio**

---

## 📋 Component Overview

| Component | Type | Lines | Tests | Status | Phase |
|-----------|------|-------|-------|--------|-------|
| AppComponent | Root | 75 | 4 | ✅ Stable | 1 |
| HeaderComponent | Layout | 95 | 8 | ✅ Stable | 2 |
| SidebarComponent | Layout | 120 | 10 | ✅ Stable | 2 |
| TemplateListComponent | Feature | 180 | 12 | ✅ Stable | 3 |
| TemplateCardComponent | Display | 85 | 6 | ✅ Stable | 3 |
| TemplateEditorComponent | Feature | 250 | 15 | ✅ Stable | 4 |
| ExecutionHistoryComponent | Feature | 200 | 14 | ✅ Stable | 5 |
| SettingsDialogComponent | Dialog | 160 | 15 | ✅ Stable | 7 |
| TemplateExecutionDialogComponent | Dialog | 140 | 11 | ✅ Stable | 6 |
| WidgetBuilderDialogComponent | Dialog | 190 | 13 | ✅ Stable | 6 |
| ExecutionDetailDialogComponent | Dialog | 130 | 10 | ✅ Stable | 6 |
| ErrorBoundaryComponent | Utility | 113 | 13 | ✅ Stable | 7 |

**Total:** 12 components, 1,738 lines, 131 tests (100% passing)

---

## 🏠 AppComponent

**File:** `src/app/app.component.ts` (75 lines)

### Purpose
Root component that bootstraps the application and provides the main layout structure.

### Responsibilities
- Initialize theme service
- Provide router outlet
- Global error boundary wrapper
- App-level layout

### Template Structure
```html
<app-error-boundary>
  <div class="app-container">
    <app-header></app-header>
    <div class="app-content">
      <app-sidebar></app-sidebar>
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  </div>
</app-error-boundary>
```

### Key Features
- Theme initialization on startup
- Error boundary for all child components
- Responsive layout container
- Router outlet for view switching

### Dependencies
```typescript
imports: [
  CommonModule,
  RouterOutlet,
  HeaderComponent,
  SidebarComponent,
  ErrorBoundaryComponent
]
```

### Initialization
```typescript
ngOnInit(): void {
  // Initialize theme based on user preference
  this.themeService.initialize();
}
```

### Tests (4/4) ✅
- ✅ Component creation
- ✅ Router outlet rendered
- ✅ Header rendered
- ✅ Sidebar rendered

---

## 🎯 HeaderComponent

**File:** `src/app/components/header/header.component.ts` (95 lines)

### Purpose
Top navigation bar with app title, settings, and user actions.

### Responsibilities
- Display app branding
- Settings button (opens SettingsDialog)
- User menu
- Theme toggle (future)

### Template Structure
```html
<mat-toolbar color="primary">
  <span class="app-title">Qik Studio</span>
  <span class="spacer"></span>
  <button mat-icon-button (click)="openSettings()">
    <mat-icon>settings</mat-icon>
  </button>
  <button mat-icon-button [matMenuTriggerFor]="userMenu">
    <mat-icon>account_circle</mat-icon>
  </button>
</mat-toolbar>
```

### Key Features
- Material toolbar
- Settings dialog integration
- User menu (future authentication)
- Responsive design

### Material Components
- `MatToolbar` - Top bar
- `MatButton` - Icon buttons
- `MatIcon` - Icons
- `MatMenu` - User menu

### Methods
```typescript
openSettings(): void {
  this.dialog.open(SettingsDialogComponent, {
    width: '500px',
    disableClose: false
  });
}
```

### Tests (8/8) ✅
- ✅ Component creation
- ✅ Title displayed
- ✅ Settings button rendered
- ✅ Settings dialog opens
- ✅ User menu rendered
- ✅ Icons displayed
- ✅ Responsive behavior
- ✅ Click handlers work

---

## 📁 SidebarComponent

**File:** `src/app/components/sidebar/sidebar.component.ts` (120 lines)

### Purpose
Side navigation with links to main app sections.

### Responsibilities
- Navigation links
- Active route highlighting
- Responsive collapse/expand
- Section organization

### Template Structure
```html
<mat-sidenav-container>
  <mat-sidenav mode="side" opened>
    <mat-nav-list>
      <a mat-list-item routerLink="/" routerLinkActive="active">
        <mat-icon>dashboard</mat-icon>
        <span>Dashboard</span>
      </a>
      <a mat-list-item routerLink="/templates" routerLinkActive="active">
        <mat-icon>description</mat-icon>
        <span>Templates</span>
      </a>
      <a mat-list-item routerLink="/history" routerLinkActive="active">
        <mat-icon>history</mat-icon>
        <span>Execution History</span>
      </a>
    </mat-nav-list>
  </mat-sidenav>
  <mat-sidenav-content>
    <ng-content></ng-content>
  </mat-sidenav-content>
</mat-sidenav-container>
```

### Key Features
- Active route highlighting
- Material sidenav
- Responsive (collapse on mobile)
- Icons + labels

### Material Components
- `MatSidenav` - Side drawer
- `MatNavList` - Navigation list
- `MatListItem` - List items
- `MatIcon` - Icons

### Navigation Items
```typescript
navItems = [
  { path: '/', label: 'Dashboard', icon: 'dashboard' },
  { path: '/templates', label: 'Templates', icon: 'description' },
  { path: '/history', label: 'History', icon: 'history' },
  { path: '/settings', label: 'Settings', icon: 'settings' }
];
```

### Tests (10/10) ✅
- ✅ Component creation
- ✅ Navigation items rendered
- ✅ Active route highlighting
- ✅ Click navigation works
- ✅ Icons displayed
- ✅ Responsive behavior
- ✅ Collapse/expand
- ✅ Router integration
- ✅ Accessibility (ARIA)
- ✅ Keyboard navigation

---

## 📝 TemplateListComponent

**File:** `src/app/components/template-list/template-list.component.ts` (180 lines)

### Purpose
Display grid of template cards with search, filter, and create actions.

### Responsibilities
- Fetch templates from API
- Display template cards
- Search functionality
- Create new template
- Delete template
- Pagination

### Template Structure
```html
<div class="template-list">
  <div class="header">
    <h2>Templates</h2>
    <mat-form-field>
      <input matInput placeholder="Search..." [(ngModel)]="searchTerm">
    </mat-form-field>
    <button mat-raised-button color="primary" (click)="createTemplate()">
      <mat-icon>add</mat-icon> New Template
    </button>
  </div>
  
  <div class="template-grid">
    <app-template-card 
      *ngFor="let template of filteredTemplates"
      [template]="template"
      (edit)="editTemplate($event)"
      (delete)="deleteTemplate($event)"
      (execute)="executeTemplate($event)">
    </app-template-card>
  </div>
  
  <mat-paginator 
    [length]="totalTemplates"
    [pageSize]="pageSize"
    (page)="onPageChange($event)">
  </mat-paginator>
</div>
```

### Key Features
- Template grid display
- Search by name/description
- Create template button
- Pagination
- Loading states
- Empty state

### Data Flow
```typescript
ngOnInit(): void {
  this.loadTemplates();
}

loadTemplates(): void {
  this.loading = true;
  this.templateService.getTemplates().subscribe({
    next: (templates) => {
      this.templates = templates;
      this.applyFilters();
      this.loading = false;
    },
    error: (err) => {
      this.notification.error('Failed to load templates');
      this.loading = false;
    }
  });
}
```

### Methods
```typescript
createTemplate(): void
editTemplate(template: Template): void
deleteTemplate(template: Template): void
executeTemplate(template: Template): void
applyFilters(): void
onPageChange(event: PageEvent): void
```

### Tests (12/12) ✅
- ✅ Component creation
- ✅ Templates loaded
- ✅ Template cards rendered
- ✅ Search filters templates
- ✅ Create button works
- ✅ Delete confirmation
- ✅ Pagination works
- ✅ Loading state
- ✅ Empty state
- ✅ Error handling
- ✅ Template count badge
- ✅ Grid responsive

---

## 🎴 TemplateCardComponent

**File:** `src/app/components/template-card/template-card.component.ts` (85 lines)

### Purpose
Display individual template as a card with actions.

### Responsibilities
- Show template metadata
- Execute action
- Edit action
- Delete action
- Visual status indicators

### Template Structure
```html
<mat-card class="template-card">
  <mat-card-header>
    <mat-card-title>{{ template.name }}</mat-card-title>
    <button mat-icon-button [matMenuTriggerFor]="menu">
      <mat-icon>more_vert</mat-icon>
    </button>
  </mat-card-header>
  
  <mat-card-content>
    <p class="description">{{ template.description }}</p>
    <div class="metadata">
      <span class="date">{{ template.updatedAt | date }}</span>
      <span class="badge">{{ template.status }}</span>
    </div>
  </mat-card-content>
  
  <mat-card-actions>
    <button mat-button (click)="execute.emit(template)">
      <mat-icon>play_arrow</mat-icon> Execute
    </button>
    <button mat-button (click)="edit.emit(template)">
      <mat-icon>edit</mat-icon> Edit
    </button>
  </mat-card-actions>
  
  <mat-menu #menu>
    <button mat-menu-item (click)="duplicate.emit(template)">
      <mat-icon>content_copy</mat-icon> Duplicate
    </button>
    <button mat-menu-item (click)="delete.emit(template)">
      <mat-icon>delete</mat-icon> Delete
    </button>
  </mat-menu>
</mat-card>
```

### Key Features
- Material card design
- Action menu
- Status badges
- Date formatting
- Hover effects

### Input/Output
```typescript
@Input() template!: Template;
@Output() execute = new EventEmitter<Template>();
@Output() edit = new EventEmitter<Template>();
@Output() delete = new EventEmitter<Template>();
@Output() duplicate = new EventEmitter<Template>();
```

### Material Components
- `MatCard` - Card container
- `MatButton` - Action buttons
- `MatIcon` - Icons
- `MatMenu` - Context menu

### Tests (6/6) ✅
- ✅ Component creation
- ✅ Template data displayed
- ✅ Execute emits event
- ✅ Edit emits event
- ✅ Delete emits event
- ✅ Menu actions work

---

## ✏️ TemplateEditorComponent

**File:** `src/app/components/template-editor/template-editor.component.ts` (250 lines)

### Purpose
Full-featured template editor with CodeMirror integration.

### Responsibilities
- Load template by ID
- CodeMirror editor
- Save template
- Validate script
- Widget builder integration
- Execution preview

### Template Structure
```html
<div class="editor-container">
  <div class="editor-header">
    <mat-form-field>
      <input matInput placeholder="Template Name" [(ngModel)]="template.name">
    </mat-form-field>
    <button mat-raised-button color="primary" (click)="save()">
      <mat-icon>save</mat-icon> Save
    </button>
    <button mat-button (click)="execute()">
      <mat-icon>play_arrow</mat-icon> Execute
    </button>
  </div>
  
  <div class="editor-content">
    <div class="code-editor" #editorContainer></div>
    <div class="preview-panel">
      <h3>Preview</h3>
      <div class="preview-content">
        <!-- Widget preview -->
      </div>
    </div>
  </div>
  
  <div class="editor-footer">
    <button mat-button (click)="openWidgetBuilder()">
      <mat-icon>widgets</mat-icon> Widget Builder
    </button>
  </div>
</div>
```

### Key Features
- CodeMirror 6 integration
- Syntax highlighting (Qik language)
- Auto-save (optional)
- Widget builder integration
- Script validation
- Execution integration

### CodeMirror Setup
```typescript
ngAfterViewInit(): void {
  this.editor = new EditorView({
    doc: this.template.script,
    extensions: [
      basicSetup,
      qikLanguage(),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          this.onScriptChange(update.state.doc.toString());
        }
      })
    ],
    parent: this.editorContainer.nativeElement
  });
}
```

### Methods
```typescript
save(): void
execute(): void
openWidgetBuilder(): void
validateScript(): boolean
autoSave(): void
```

### Tests (15/15) ✅
- ✅ Component creation
- ✅ Template loaded
- ✅ Editor initialized
- ✅ Save works
- ✅ Execute opens dialog
- ✅ Widget builder opens
- ✅ Validation works
- ✅ Auto-save triggers
- ✅ Script change detection
- ✅ Name editing
- ✅ Unsaved changes warning
- ✅ Keyboard shortcuts
- ✅ Syntax highlighting
- ✅ Error handling
- ✅ Navigation guard

---

## 📜 ExecutionHistoryComponent

**File:** `src/app/components/execution-history/execution-history.component.ts` (200 lines)

### Purpose
Display execution history with filtering and detail viewing.

### Responsibilities
- List all executions
- Filter by status/date
- View execution details
- Re-execute
- Export results

### Template Structure
```html
<div class="history-container">
  <div class="filters">
    <mat-form-field>
      <mat-select placeholder="Status" [(ngModel)]="statusFilter">
        <mat-option value="all">All</mat-option>
        <mat-option value="success">Success</mat-option>
        <mat-option value="failed">Failed</mat-option>
        <mat-option value="running">Running</mat-option>
      </mat-select>
    </mat-form-field>
    
    <mat-form-field>
      <input matInput [matDatepicker]="picker" placeholder="Date range">
      <mat-datepicker #picker></mat-datepicker>
    </mat-form-field>
  </div>
  
  <mat-table [dataSource]="executions">
    <ng-container matColumnDef="templateName">
      <mat-header-cell *matHeaderCellDef>Template</mat-header-cell>
      <mat-cell *matCellDef="let row">{{ row.templateName }}</mat-cell>
    </ng-container>
    
    <ng-container matColumnDef="status">
      <mat-header-cell *matHeaderCellDef>Status</mat-header-cell>
      <mat-cell *matCellDef="let row">
        <mat-chip [color]="getStatusColor(row.status)">
          {{ row.status }}
        </mat-chip>
      </mat-cell>
    </ng-container>
    
    <ng-container matColumnDef="startTime">
      <mat-header-cell *matHeaderCellDef>Started</mat-header-cell>
      <mat-cell *matCellDef="let row">{{ row.startTime | date:'short' }}</mat-cell>
    </ng-container>
    
    <ng-container matColumnDef="actions">
      <mat-header-cell *matHeaderCellDef>Actions</mat-header-cell>
      <mat-cell *matCellDef="let row">
        <button mat-icon-button (click)="viewDetails(row)">
          <mat-icon>visibility</mat-icon>
        </button>
        <button mat-icon-button (click)="reExecute(row)">
          <mat-icon>replay</mat-icon>
        </button>
      </mat-cell>
    </ng-container>
    
    <mat-header-row *matHeaderRowDef="displayedColumns"></mat-header-row>
    <mat-row *matRowDef="let row; columns: displayedColumns"></mat-row>
  </mat-table>
  
  <mat-paginator [pageSizeOptions]="[10, 25, 50]"></mat-paginator>
</div>
```

### Key Features
- Material table
- Status filtering
- Date range filtering
- Detail view dialog
- Re-execution
- Export to CSV
- Real-time updates

### Material Components
- `MatTable` - Data table
- `MatPaginator` - Pagination
- `MatSort` - Column sorting
- `MatChip` - Status badges
- `MatDatepicker` - Date selection

### Methods
```typescript
loadExecutions(): void
applyFilters(): void
viewDetails(execution: Execution): void
reExecute(execution: Execution): void
exportResults(): void
getStatusColor(status: string): string
```

### Tests (14/14) ✅
- ✅ Component creation
- ✅ Executions loaded
- ✅ Table rendered
- ✅ Status filter works
- ✅ Date filter works
- ✅ Details dialog opens
- ✅ Re-execution works
- ✅ Pagination works
- ✅ Sorting works
- ✅ Empty state
- ✅ Loading state
- ✅ Error handling
- ✅ Export works
- ✅ Real-time updates

---

## ⚙️ SettingsDialogComponent

**File:** `src/app/components/settings-dialog/settings-dialog.component.ts` (160 lines)

### Purpose
Dialog for editing user preferences (Phase 7).

### Responsibilities
- Theme selection
- Auto-save toggle
- Default timeout
- Pagination size
- Save settings
- Reset to defaults

### Template Structure
```html
<h2 mat-dialog-title>Settings</h2>

<mat-dialog-content>
  <form [formGroup]="settingsForm">
    <mat-form-field>
      <mat-label>Theme</mat-label>
      <mat-select formControlName="theme">
        <mat-option value="light">Light</mat-option>
        <mat-option value="dark">Dark</mat-option>
        <mat-option value="system">System</mat-option>
      </mat-select>
    </mat-form-field>
    
    <mat-slide-toggle formControlName="autoSaveOnExecution">
      Auto-save templates on execution
    </mat-slide-toggle>
    
    <mat-form-field>
      <mat-label>Default Timeout (seconds)</mat-label>
      <input matInput type="number" formControlName="defaultTimeout">
    </mat-form-field>
    
    <mat-form-field>
      <mat-label>Items per page</mat-label>
      <mat-select formControlName="paginationSize">
        <mat-option [value]="10">10</mat-option>
        <mat-option [value]="25">25</mat-option>
        <mat-option [value]="50">50</mat-option>
      </mat-select>
    </mat-form-field>
  </form>
</mat-dialog-content>

<mat-dialog-actions>
  <button mat-button (click)="reset()">Reset to Defaults</button>
  <span class="spacer"></span>
  <button mat-button mat-dialog-close>Cancel</button>
  <button mat-raised-button color="primary" (click)="save()">Save</button>
</mat-dialog-actions>
```

### Key Features
- Reactive form
- Theme preview
- Validation
- Reset functionality
- Save to localStorage

### Form Setup
```typescript
this.settingsForm = this.fb.group({
  theme: [settings.theme, Validators.required],
  autoSaveOnExecution: [settings.autoSaveOnExecution],
  defaultTimeout: [settings.defaultTimeout, [
    Validators.required, 
    Validators.min(1), 
    Validators.max(300)
  ]],
  paginationSize: [settings.paginationSize, Validators.required]
});
```

### Methods
```typescript
save(): void
reset(): void
onThemeChange(theme: string): void
```

### Tests (15/15) ✅
- ✅ Component creation
- ✅ Form initialized
- ✅ Current settings loaded
- ✅ Theme change works
- ✅ Save updates settings
- ✅ Reset works
- ✅ Validation works
- ✅ Cancel closes
- ✅ Theme service called
- ✅ Notification shown
- ✅ Form dirty detection
- ✅ Default values
- ✅ Min/max validation
- ✅ Required fields
- ✅ Dialog closes on save

---

## 🚨 ErrorBoundaryComponent

**File:** `src/app/components/error-boundary/error-boundary.component.ts` (113 lines)

### Purpose
Catch and display component errors gracefully (Phase 7).

### Responsibilities
- Catch child component errors
- Display error UI
- Log errors
- Retry/reload options

### Template Structure
```html
<div class="error-boundary">
  <div *ngIf="!hasError">
    <ng-content></ng-content>
  </div>
  
  <div *ngIf="hasError" class="error-display">
    <mat-card class="error-card">
      <mat-card-header>
        <mat-icon color="warn">error_outline</mat-icon>
        <mat-card-title>Something went wrong</mat-card-title>
      </mat-card-header>
      
      <mat-card-content>
        <p class="error-message">{{ errorMessage }}</p>
        
        <mat-expansion-panel *ngIf="showDetails">
          <mat-expansion-panel-header>
            <mat-panel-title>Error Details</mat-panel-title>
          </mat-expansion-panel-header>
          <pre class="error-stack">{{ errorStack }}</pre>
        </mat-expansion-panel>
      </mat-card-content>
      
      <mat-card-actions>
        <button mat-raised-button color="primary" (click)="retry()">
          <mat-icon>refresh</mat-icon> Retry
        </button>
        <button mat-button (click)="reload()">
          Reload Page
        </button>
      </mat-card-actions>
    </mat-card>
  </div>
</div>
```

### Key Features
- Error catching
- User-friendly error display
- Technical details (expandable)
- Retry functionality
- Reload option
- Error logging

### Error Handling
```typescript
handleError(error: Error): void {
  this.hasError = true;
  this.errorMessage = error.message;
  this.errorStack = error.stack;
  
  // Log error
  this.errorLogger.logError(error, {
    component: 'ErrorBoundary',
    timestamp: new Date()
  });
}
```

### Methods
```typescript
retry(): void
reload(): void
clearError(): void
```

### Tests (13/13) ✅
- ✅ Component creation
- ✅ Content projected
- ✅ Error caught
- ✅ Error UI displayed
- ✅ Error message shown
- ✅ Stack trace shown
- ✅ Retry clears error
- ✅ Reload works
- ✅ Error logged
- ✅ Details expandable
- ✅ Icon displayed
- ✅ Actions work
- ✅ Child errors caught

---

## 📚 Dialog Components

### TemplateExecutionDialogComponent
- **Purpose:** Execute template with parameters
- **Tests:** 11/11 ✅
- **Features:** Parameter form, timeout setting, execute button

### WidgetBuilderDialogComponent
- **Purpose:** Visual widget builder
- **Tests:** 13/13 ✅
- **Features:** Widget selection, properties, code generation

### ExecutionDetailDialogComponent
- **Purpose:** View execution details
- **Tests:** 10/10 ✅
- **Features:** Results display, logs, metadata

---

## 📚 Related Sections

- **[1.1 Architecture Overview](./01-architecture-overview.md)** - System architecture
- **[1.3 Project Structure](./03-project-structure.md)** - File organization
- **[3.1 Service Architecture](./08-service-architecture.md)** - Services used by components
- **[4.1 Standalone Components](./13-standalone-components.md)** - Angular 18 pattern
- **[6.2 Unit Testing](./23-unit-testing.md)** - Testing components

---

**Next:** [3.1 Service Architecture →](./08-service-architecture.md)

---

*Last Updated: October 18, 2025*
