# 2.3 Feature Components

**Last Updated:** October 21, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

Feature components implement the core functionality of Qik Studio. These components handle template management, code editing, and execution tracking.

**Components in this section:**
- **Template Library Components** - Template browsing and management
  - `TemplateListComponent` - Template display and filtering
  - `TemplateCardComponent` - Individual template display card
- **TemplateEditorComponent** - Code editor with Monaco integration
- **ExecutionHistoryComponent** - Template execution tracking and history

---

## 📚 Template Library Components

### TemplateListComponent

**File:** `src/app/components/template-library/template-list/template-list.component.ts`  
**Selector:** `app-template-list`  
**Type:** Feature Component (Smart)

#### Purpose
Displays a filterable and sortable list of templates using the TemplateCardComponent for individual template rendering.

#### Key Features
- **Real-time Filtering** - Search by name and description
- **Multiple Sort Options** - Name, date created, modified, last used
- **Template Actions** - Execute, edit, duplicate, delete, export
- **Reactive Data** - Uses observables for real-time updates
- **Child Component Integration** - Uses TemplateCardComponent for display

#### Input Properties
```typescript
@Input() searchQuery: string = '';   // Search filter text
@Input() sortBy: string = 'name';    // Current sort criteria
```

#### Key Methods

##### `filterAndSortTemplates(): void`
Applies search filtering and sorting to the template list.

```typescript
private filterAndSortTemplates(): void {
  let filtered = [...this.templates];

  // Filter by search query
  if (this.searchQuery) {
    const query = this.searchQuery.toLowerCase();
    filtered = filtered.filter(t => 
      t.name.toLowerCase().includes(query) ||
      (t.description && t.description.toLowerCase().includes(query))
    );
  }

  // Sort by selected criteria
  filtered.sort((a, b) => {
    switch (this.sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'dateCreated':
        return b.createdAt.getTime() - a.createdAt.getTime();
      case 'dateModified':
        return b.modifiedAt.getTime() - a.modifiedAt.getTime();
      case 'dateUsed':
        const aTime = a.lastUsedAt?.getTime() || 0;
        const bTime = b.lastUsedAt?.getTime() || 0;
        return bTime - aTime;
      default:
        return 0;
    }
  });

  this.filteredTemplates = filtered;
}
```

##### Template Action Methods
```typescript
onExecute(template: Template): void {
  this.dialog.open(TemplateExecutionDialogComponent, {
    width: '800px',
    maxWidth: '90vw',
    data: { template }
  });
}

onEdit(template: Template): void {
  this.router.navigate(['/editor', template.id]);
}

onDuplicate(template: Template): void {
  this.templateService.duplicateTemplate(template.id);
}

onDelete(template: Template): void {
  if (confirm(`Are you sure you want to delete "${template.name}"?`)) {
    this.templateService.deleteTemplate(template.id);
  }
}

onExport(template: Template): void {
  const json = this.templateService.exportTemplate(template.id);
  if (json) {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${template.name.replace(/\s+/g, '_')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
```

#### Dependencies
```typescript
imports: [
  CommonModule,              // Angular common directives
  TemplateCardComponent     // Child component for template display
]
```

### TemplateCardComponent

**File:** `src/app/components/template-library/template-card/template-card.component.ts`  
**Selector:** `app-template-card`  
**Type:** Feature Component (Presentational)

#### Purpose
Displays individual template information in a Material Card with action buttons.

#### Key Features
- **Template Metadata Display** - Name, description, tags, dates
- **Action Menu** - Execute, edit, duplicate, delete, export actions
- **Tag Visualization** - Material chips for template categories
- **Responsive Design** - Adapts to different screen sizes
- **Material Design** - Consistent Material card styling

#### Input Properties
```typescript
@Input() template!: Template;   // Template data to display
```

#### Output Events
```typescript
@Output() execute = new EventEmitter<Template>();
@Output() edit = new EventEmitter<Template>();
@Output() duplicate = new EventEmitter<Template>();
@Output() delete = new EventEmitter<Template>();
@Output() export = new EventEmitter<Template>();
```

#### Template Structure
```html
<mat-card class="template-card">
  <mat-card-header>
    <mat-card-title>{{ template.name }}</mat-card-title>
    <mat-card-subtitle>{{ template.description }}</mat-card-subtitle>
    
    <button mat-icon-button [matMenuTriggerFor]="menu">
      <mat-icon>more_vert</mat-icon>
    </button>
  </mat-card-header>

  <mat-card-content>
    <!-- Tags -->
    <div class="tags-section" *ngIf="template.tags.length">
      <mat-chip-set>
        <mat-chip *ngFor="let tag of template.tags">{{ tag }}</mat-chip>
      </mat-chip-set>
    </div>
    
    <!-- Metadata -->
    <div class="metadata">
      <small>Created: {{ template.createdAt | date:'medium' }}</small>
      <small>Modified: {{ template.modifiedAt | date:'medium' }}</small>
    </div>
  </mat-card-content>

  <mat-card-actions>
    <button mat-button (click)="execute.emit(template)">
      <mat-icon>play_arrow</mat-icon>
      Execute
    </button>
    <button mat-button (click)="edit.emit(template)">
      <mat-icon>edit</mat-icon>
      Edit
    </button>
  </mat-card-actions>

  <!-- Action Menu -->
  <mat-menu #menu="matMenu">
    <button mat-menu-item (click)="duplicate.emit(template)">
      <mat-icon>content_copy</mat-icon>
      Duplicate
    </button>
    <button mat-menu-item (click)="export.emit(template)">
      <mat-icon>download</mat-icon>
      Export
    </button>
    <mat-divider></mat-divider>
    <button mat-menu-item (click)="delete.emit(template)" class="delete-action">
      <mat-icon>delete</mat-icon>
      Delete
    </button>
  </mat-menu>
</mat-card>
```

---

## ✏️ TemplateEditorComponent

**File:** `src/app/components/template-editor/template-editor.component.ts`  
**Selector:** `app-template-editor`  
**Type:** Feature Component (Smart)

### Purpose
Provides a comprehensive code editing environment for creating and editing Qik templates with Monaco Editor integration.

### Key Features
- **Monaco Editor Integration** - Full-featured code editor
- **Form Validation** - Reactive forms with validation
- **Tag Management** - Add/remove template tags
- **Template CRUD** - Create, read, update templates
- **Widget Builder Integration** - Generate code via dialog
- **Route-based Mode** - New template vs edit existing

### Properties
```typescript
templateForm: FormGroup;                                    // Reactive form for metadata
editor: monaco.editor.IStandaloneCodeEditor | null = null; // Monaco editor instance
templateId: string | null = null;                          // Current template ID (edit mode)
isEditMode = false;                                        // Edit vs create mode
tags: string[] = [];                                       // Template tags
```

### Lifecycle Methods

#### `ngOnInit(): void`
Initializes component and determines edit mode from route parameters.

```typescript
ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
    this.templateId = params.get('id');
    if (this.templateId) {
      this.isEditMode = true;
      this.loadTemplate(this.templateId);
    }
  });
}
```

#### `ngAfterViewInit(): void`
Initializes Monaco Editor after view initialization.

```typescript
ngAfterViewInit(): void {
  this.initializeMonacoEditor();
}
```

#### `ngOnDestroy(): void`
Cleans up Monaco Editor instance.

```typescript
ngOnDestroy(): void {
  if (this.editor) {
    this.editor.dispose();
  }
}
```

### Key Methods

#### `initializeMonacoEditor(): void`
Creates and configures Monaco Editor instance.

```typescript
private initializeMonacoEditor(): void {
  if (!this.editorContainer) return;

  this.editor = monaco.editor.create(this.editorContainer.nativeElement, {
    value: this.templateForm.get('script')?.value || '',
    language: 'plaintext', // Future: Qik language support
    theme: 'vs',
    automaticLayout: true,
    minimap: { enabled: true },
    lineNumbers: 'on',
    renderWhitespace: 'selection',
    fontSize: 14,
    wordWrap: 'on'
  });

  // Sync editor content with form
  this.editor.onDidChangeModelContent(() => {
    if (this.editor) {
      this.templateForm.patchValue({ 
        script: this.editor.getValue() 
      }, { emitEvent: false });
    }
  });
}
```

#### `onSave(): void`
Saves template (create or update based on mode).

```typescript
onSave(): void {
  if (this.templateForm.invalid) return;

  const formValue = this.templateForm.value;
  const script = this.editor?.getValue() || formValue.script;

  if (this.isEditMode && this.templateId) {
    this.templateService.updateTemplate(this.templateId, {
      name: formValue.name,
      description: formValue.description,
      script: script,
      tags: this.tags
    });
  } else {
    this.templateService.createTemplate({
      name: formValue.name,
      description: formValue.description,
      script: script,
      tags: this.tags
    });
  }

  this.router.navigate(['/']);
}
```

#### `openWidgetBuilder(): void`
Opens widget builder dialog and inserts generated code.

```typescript
openWidgetBuilder(): void {
  const dialogRef = this.dialog.open(WidgetBuilderDialogComponent, {
    width: '600px',
    data: null
  });

  dialogRef.afterClosed().subscribe((result: WidgetConfig | undefined) => {
    if (result && this.editor) {
      const script = this.generateQikScript(result);
      const position = this.editor.getPosition();
      
      if (position) {
        const range = new monaco.Range(
          position.lineNumber, position.column,
          position.lineNumber, position.column
        );
        
        this.editor.executeEdits('insert-widget', [{
          range: range,
          text: script + '\n',
          forceMoveMarkers: true
        }]);
        
        this.editor.setPosition(new monaco.Position(
          position.lineNumber + 1, 1
        ));
        this.editor.focus();
      }
    }
  });
}
```

#### Tag Management
```typescript
addTag(event: MatChipInputEvent): void {
  const value = (event.value || '').trim();
  if (value && !this.tags.includes(value)) {
    this.tags.push(value);
  }
  event.chipInput!.clear();
}

removeTag(tag: string): void {
  const index = this.tags.indexOf(tag);
  if (index >= 0) {
    this.tags.splice(index, 1);
  }
}
```

### Dependencies
```typescript
imports: [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  MatButtonModule,
  MatIconModule,
  MatFormFieldModule,
  MatInputModule,
  MatChipsModule,
  MatToolbarModule,
  MatTooltipModule
]
```

---

## 📊 ExecutionHistoryComponent

**File:** `src/app/components/execution-history/execution-history.component.ts`  
**Selector:** `app-execution-history`  
**Type:** Feature Component (Smart)

### Purpose
Displays and manages the history of template executions with filtering, sorting, and detailed view capabilities.

### Key Features
- **Material Table** - Paginated execution history display
- **Search and Filter** - Filter executions by multiple criteria
- **Execution Statistics** - Summary stats and analytics
- **Detailed Views** - Open execution details in dialog
- **Export Functionality** - Export execution data
- **Responsive Design** - Table adapts to screen size

### Properties
```typescript
executions: TemplateExecution[] = [];          // All executions
filteredExecutions: TemplateExecution[] = [];  // Filtered results
displayedColumns: string[] = [                 // Table columns
  'timestamp', 'templateName', 'inputs', 'outputs', 'actions'
];

// Filter properties
searchText: string = '';
sortBy: 'newest' | 'oldest' | 'template' = 'newest';
```

### Statistics Properties
```typescript
get totalExecutions(): number {
  return this.executions.length;
}

get uniqueTemplates(): number {
  return new Set(this.executions.map(e => e.templateId)).size;
}

get successRate(): number {
  const successful = this.executions.filter(e => e.status === 'success').length;
  return this.executions.length > 0 ? (successful / this.executions.length) * 100 : 0;
}

get averageExecutionTime(): number {
  const times = this.executions
    .filter(e => e.executionTimeMs !== undefined)
    .map(e => e.executionTimeMs!);
  return times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
}
```

### Key Methods

#### `ngOnInit(): void`
Loads execution history and sets up filtering.

```typescript
ngOnInit(): void {
  this.loadExecutions();
  this.applyFilters();
}
```

#### `loadExecutions(): void`
Retrieves execution history from service.

```typescript
private loadExecutions(): void {
  this.executions = this.templateService.getExecutionHistory();
  this.applyFilters();
}
```

#### `applyFilters(): void`
Applies search and sort filters to execution list.

```typescript
applyFilters(): void {
  let filtered = [...this.executions];

  // Search filter
  if (this.searchText) {
    const search = this.searchText.toLowerCase();
    filtered = filtered.filter(execution => 
      execution.templateName.toLowerCase().includes(search) ||
      execution.status.toLowerCase().includes(search) ||
      execution.inputs.some(input => 
        input.key.toLowerCase().includes(search) ||
        input.value.toLowerCase().includes(search)
      )
    );
  }

  // Sort
  filtered.sort((a, b) => {
    switch (this.sortBy) {
      case 'newest':
        return b.timestamp.getTime() - a.timestamp.getTime();
      case 'oldest':
        return a.timestamp.getTime() - b.timestamp.getTime();
      case 'template':
        return a.templateName.localeCompare(b.templateName);
      default:
        return 0;
    }
  });

  this.filteredExecutions = filtered;
}
```

#### Action Methods
```typescript
viewDetails(execution: TemplateExecution): void {
  this.dialog.open(ExecutionDetailDialogComponent, {
    width: '800px',
    maxWidth: '90vw',
    data: { execution }
  });
}

rerunExecution(execution: TemplateExecution): void {
  // Find template and open execution dialog
  const template = this.templateService.getTemplate(execution.templateId);
  if (template) {
    this.dialog.open(TemplateExecutionDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: { 
        template,
        prefillInputs: execution.inputs 
      }
    });
  }
}

deleteExecution(execution: TemplateExecution): void {
  if (confirm('Are you sure you want to delete this execution?')) {
    this.templateService.deleteExecution(execution.id);
    this.loadExecutions();
  }
}

exportExecutions(): void {
  const data = this.filteredExecutions.map(execution => ({
    timestamp: execution.timestamp.toISOString(),
    templateName: execution.templateName,
    status: execution.status,
    executionTimeMs: execution.executionTimeMs,
    inputs: execution.inputs,
    outputs: execution.outputs,
    errors: execution.errors
  }));

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `qik_executions_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
```

### Template Structure
```html
<mat-card class="execution-history-card">
  <mat-card-header>
    <mat-card-title>Execution History</mat-card-title>
    <mat-card-subtitle>
      {{ totalExecutions }} executions | {{ uniqueTemplates }} templates
    </mat-card-subtitle>
  </mat-card-header>

  <mat-card-content>
    <!-- Statistics -->
    <div class="stats-section">
      <div class="stat-item">
        <span class="stat-label">Success Rate</span>
        <span class="stat-value">{{ successRate | number:'1.1-1' }}%</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">Avg Time</span>
        <span class="stat-value">{{ averageExecutionTime | number:'1.0-0' }}ms</span>
      </div>
    </div>

    <!-- Filters -->
    <div class="filters-section">
      <mat-form-field appearance="outline">
        <mat-label>Search executions</mat-label>
        <input matInput [(ngModel)]="searchText" (ngModelChange)="applyFilters()">
        <mat-icon matPrefix>search</mat-icon>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Sort by</mat-label>
        <mat-select [(ngModel)]="sortBy" (ngModelChange)="applyFilters()">
          <mat-option value="newest">Newest First</mat-option>
          <mat-option value="oldest">Oldest First</mat-option>
          <mat-option value="template">Template Name</mat-option>
        </mat-select>
      </mat-form-field>
    </div>

    <!-- Execution Table -->
    <mat-table [dataSource]="filteredExecutions" class="executions-table">
      <!-- Columns defined here -->
    </mat-table>
  </mat-card-content>

  <mat-card-actions>
    <button mat-button (click)="exportExecutions()" [disabled]="!filteredExecutions.length">
      <mat-icon>download</mat-icon>
      Export Results
    </button>
  </mat-card-actions>
</mat-card>
```

---

## 🔄 Component Interactions

### Data Flow Diagram
```
SidebarComponent
├── searchQuery/sortBy → TemplateListComponent
└── TemplateListComponent → TemplateCardComponent[]

TemplateCardComponent
├── execute → TemplateExecutionDialogComponent
├── edit → TemplateEditorComponent
└── delete/duplicate → TemplateService

TemplateEditorComponent
├── save → TemplateService → SidebarComponent (refresh)
├── widget builder → WidgetBuilderDialogComponent
└── cancel → Router (navigate home)

ExecutionHistoryComponent
├── view details → ExecutionDetailDialogComponent
├── rerun → TemplateExecutionDialogComponent
└── delete → TemplateService
```

### Service Dependencies
- **TemplateService** - All components use this for template operations
- **Router** - Navigation between components
- **MatDialog** - Dialog-based interactions
- **ActivatedRoute** - Route parameter handling (editor)

---

## 🧪 Testing Strategy

### Template List Tests
```typescript
describe('TemplateListComponent', () => {
  it('should filter templates by search query', () => {
    component.searchQuery = 'test';
    component.ngOnChanges();
    expect(component.filteredTemplates.length).toBeLessThanOrEqual(component.templates.length);
  });

  it('should emit execute event from template card', () => {
    const template = mockTemplates[0];
    spyOn(component, 'onExecute');
    // Trigger execute from child component
    expect(component.onExecute).toHaveBeenCalledWith(template);
  });
});
```

### Template Editor Tests
```typescript
describe('TemplateEditorComponent', () => {
  it('should initialize Monaco editor after view init', () => {
    spyOn(component, 'initializeMonacoEditor');
    component.ngAfterViewInit();
    expect(component.initializeMonacoEditor).toHaveBeenCalled();
  });

  it('should save template with form data', () => {
    spyOn(templateService, 'createTemplate');
    component.templateForm.patchValue({ name: 'Test', script: 'test script' });
    component.onSave();
    expect(templateService.createTemplate).toHaveBeenCalled();
  });
});
```

### Execution History Tests
```typescript
describe('ExecutionHistoryComponent', () => {
  it('should calculate correct statistics', () => {
    component.executions = mockExecutions;
    expect(component.totalExecutions).toBe(mockExecutions.length);
    expect(component.uniqueTemplates).toBeGreaterThan(0);
  });

  it('should filter executions by search text', () => {
    component.searchText = 'success';
    component.applyFilters();
    const allSuccess = component.filteredExecutions.every(e => 
      e.status.includes('success') || e.templateName.includes('success')
    );
    expect(allSuccess).toBeTruthy();
  });
});
```

---

## 🚀 Best Practices

### Component Design
1. **Single Responsibility** - Each component focuses on one feature area
2. **Reactive Patterns** - Use observables for data flow
3. **Input/Output Architecture** - Clear component contracts
4. **Material Design** - Consistent UI components
5. **Error Handling** - Graceful error states

### Performance Optimization
1. **OnPush Change Detection** - Consider for large lists
2. **Lazy Loading** - Editor and history are lazy loaded
3. **Virtual Scrolling** - For large execution histories
4. **Proper Unsubscription** - Prevent memory leaks
5. **Monaco Editor Disposal** - Cleanup heavy resources

### Code Quality
1. **TypeScript Strict Mode** - Full type safety
2. **Reactive Forms** - Validation and form state
3. **Service Injection** - Proper dependency management
4. **Component Testing** - Comprehensive test coverage
5. **Accessibility** - ARIA labels and keyboard navigation

---

## 📚 Related Sections

- **[2.1 Component Catalog](./04-component-catalog.md)** - Complete component overview
- **[2.4 Dialog Components](./07-dialog-components.md)** - Dialog-based interactions
- **[3.2 Core Services](./09-core-services.md)** - TemplateService integration
- **[4.1 Standalone Components](./13-standalone-components.md)** - Angular 18 architecture
- **[6.3 Component Testing](./24-component-testing.md)** - Testing strategies

---

**Next:** [2.4 Dialog Components →](./07-dialog-components.md)

---

*Last Updated: October 21, 2025*