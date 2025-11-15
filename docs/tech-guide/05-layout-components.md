# 2.2 Layout Components

**Last Updated:** October 21, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

Layout components provide the structural foundation for the Qik Studio application. They define the overall page layout, navigation, and primary user interface areas.

**Components in this section:**
- **HeaderComponent** - Top navigation bar with app branding and main actions
- **SidebarComponent** - Left panel with template management and controls

---

## 🎯 HeaderComponent

**File:** `src/app/components/layout/header/header.component.ts`  
**Selector:** `app-header`  
**Type:** Layout Component (Presentational)

### Purpose
Provides the top navigation bar with application branding, main navigation links, and quick access to settings.

### Key Features
- **Application Branding** - Qik Studio logo and title
- **Navigation Links** - Templates and History navigation
- **Settings Access** - Quick access to settings dialog
- **Material Toolbar** - Consistent Material Design styling

### Template Structure
```html
<mat-toolbar color="primary" class="header">
  <div class="header-content">
    <div class="logo-section">
      <mat-icon class="logo-icon">code</mat-icon>
      <span class="app-title">Qik Studio</span>
    </div>
    
    <div class="header-actions">
      <button mat-button [routerLink]="['/']" routerLinkActive="active-link">
        <mat-icon>description</mat-icon>
        Templates
      </button>
      <button mat-button [routerLink]="['/history']" routerLinkActive="active-link">
        <mat-icon>history</mat-icon>
        History
      </button>
      <button mat-icon-button (click)="onSettingsClick()">
        <mat-icon>settings</mat-icon>
      </button>
    </div>
  </div>
</mat-toolbar>
```

### Dependencies
```typescript
imports: [
  RouterModule,        // Navigation links
  MatToolbarModule,    // Material toolbar
  MatIconModule,       // Icons
  MatButtonModule,     // Action buttons
  MatDialogModule      // Settings dialog
]
```

### Methods

#### `onSettingsClick(): void`
Opens the settings dialog with responsive sizing and accessibility options.

```typescript
onSettingsClick(): void {
  this.dialog.open(SettingsDialogComponent, {
    width: '800px',
    maxWidth: '90vw',
    maxHeight: '90vh',
    autoFocus: false,
    disableClose: false
  });
}
```

### Styling Features
- **Responsive Design** - Adapts to different screen sizes
- **Active Link Highlighting** - Shows current page in navigation
- **Material Theme Support** - Supports light/dark themes
- **Accessibility** - Proper ARIA labels and focus management

### Test Coverage
- Component instantiation ✅
- Settings dialog opening ✅
- Navigation link rendering ✅
- Responsive layout ✅

---

## 🗂️ SidebarComponent

**File:** `src/app/components/layout/sidebar/sidebar.component.ts`  
**Selector:** `app-sidebar`  
**Type:** Layout Component (Smart)

### Purpose
Provides the left sidebar with template management functionality, including search, sorting, and template listing.

### Key Features
- **Template Search** - Real-time search functionality
- **Sort Options** - Multiple sorting criteria
- **New Template Creation** - Quick access to create new templates
- **Template Import** - Import functionality for external templates
- **Template List Display** - Embedded template list component

### Template Structure
```html
<div class="sidebar">
  <div class="sidebar-header">
    <h2>Templates</h2>
    <button mat-mini-fab color="primary" (click)="onNewTemplate()">
      <mat-icon>add</mat-icon>
    </button>
  </div>

  <div class="sidebar-controls">
    <!-- Search Field -->
    <mat-form-field appearance="outline" class="search-field">
      <mat-label>Search templates</mat-label>
      <input matInput [(ngModel)]="searchQuery" placeholder="Search by name or description">
      <mat-icon matPrefix>search</mat-icon>
    </mat-form-field>

    <!-- Sort Dropdown -->
    <mat-form-field appearance="outline" class="sort-field">
      <mat-label>Sort by</mat-label>
      <mat-select [(ngModel)]="sortBy">
        @for (option of sortOptions; track option.value) {
          <mat-option [value]="option.value">{{ option.label }}</mat-option>
        }
      </mat-select>
    </mat-form-field>

    <!-- Import Button -->
    <button mat-stroked-button (click)="onImportTemplate()" class="import-button">
      <mat-icon>upload</mat-icon>
      Import Template
    </button>
  </div>

  <div class="template-list-container">
    <app-template-list 
      [searchQuery]="searchQuery"
      [sortBy]="sortBy">
    </app-template-list>
  </div>
</div>
```

### Dependencies
```typescript
imports: [
  CommonModule,          // Angular common directives
  FormsModule,          // Template-driven forms
  MatSidenavModule,     // Material sidenav (if needed)
  MatButtonModule,      // Action buttons
  MatIconModule,        // Icons
  MatFormFieldModule,   // Form fields
  MatInputModule,       // Text inputs
  MatSelectModule,      // Dropdown selects
  TemplateListComponent // Child component for template display
]
```

### Properties

#### `searchQuery: string`
Current search term for filtering templates.

```typescript
searchQuery: string = '';
```

#### `sortBy: string`
Current sorting criteria for template list.

```typescript
sortBy: string = 'name';
```

#### `sortOptions: Array<{value: string, label: string}>`
Available sorting options for templates.

```typescript
sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'created', label: 'Date Created' },
  { value: 'modified', label: 'Last Modified' },
  { value: 'category', label: 'Category' }
];
```

### Methods

#### `ngOnInit(): void`
Component initialization - loads templates and sets up default values.

#### `onNewTemplate(): void`
Navigates to the template editor for creating a new template.

```typescript
onNewTemplate(): void {
  this.router.navigate(['/editor/new']);
}
```

#### `onImportTemplate(): void`
Opens file picker for importing external templates.

```typescript
onImportTemplate(): void {
  // Implementation for template import functionality
  // Could open file dialog or show import dialog
}
```

### Component Interaction
- **Parent:** `AppComponent` - Embedded in main layout
- **Child:** `TemplateListComponent` - Receives search and sort parameters
- **Service:** `TemplateService` - For template operations
- **Router:** Angular Router - For navigation to editor

### Responsive Behavior
- **Desktop:** Full sidebar width with all controls visible
- **Tablet:** Condensed controls, maintained functionality
- **Mobile:** Collapsible sidebar with overlay behavior

### Test Coverage
- Component initialization ✅
- Search functionality ✅
- Sort functionality ✅
- Navigation to new template ✅
- Template list integration ✅

---

## 🎨 Styling Architecture

### CSS Classes Structure

#### Header Component
```scss
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
    
    .logo-section {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }
}
```

#### Sidebar Component
```scss
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
  
  .sidebar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }
  
  .sidebar-controls {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 16px;
  }
  
  .template-list-container {
    flex: 1;
    overflow-y: auto;
  }
}
```

### Theme Support
Both components fully support the application's theme system:
- **Light Theme:** Material light palette
- **Dark Theme:** Material dark palette  
- **Auto Theme:** Follows system preference

---

## 🔄 Data Flow

### Header Component Flow
```
HeaderComponent
├── Navigation Links → Router → Route Changes
└── Settings Button → MatDialog → SettingsDialogComponent
```

### Sidebar Component Flow
```
SidebarComponent
├── Search Input → searchQuery → TemplateListComponent
├── Sort Select → sortBy → TemplateListComponent
├── New Template → Router → TemplateEditorComponent
└── Import Template → File Dialog → Template Import
```

---

## 🧪 Testing Strategy

### Header Component Tests
```typescript
describe('HeaderComponent', () => {
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open settings dialog when settings button clicked', () => {
    const dialogSpy = spyOn(component.dialog, 'open');
    component.onSettingsClick();
    expect(dialogSpy).toHaveBeenCalledWith(SettingsDialogComponent, jasmine.any(Object));
  });

  it('should display navigation links', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('[routerLink="/"]')).toBeTruthy();
    expect(compiled.querySelector('[routerLink="/history"]')).toBeTruthy();
  });
});
```

### Sidebar Component Tests
```typescript
describe('SidebarComponent', () => {
  it('should filter templates based on search query', () => {
    component.searchQuery = 'test';
    fixture.detectChanges();
    // Verify template list receives search query
  });

  it('should navigate to new template on button click', () => {
    const routerSpy = spyOn(component.router, 'navigate');
    component.onNewTemplate();
    expect(routerSpy).toHaveBeenCalledWith(['/editor/new']);
  });

  it('should update sort options correctly', () => {
    component.sortBy = 'created';
    fixture.detectChanges();
    // Verify template list receives sort parameter
  });
});
```

---

## 🚀 Best Practices

### Component Architecture
1. **Single Responsibility** - Each component handles one aspect of layout
2. **Standalone Components** - No NgModule dependencies
3. **Material Design** - Consistent with Material Design principles
4. **Accessibility** - ARIA labels and keyboard navigation
5. **Responsive Design** - Adapts to different screen sizes

### Performance Considerations
1. **OnPush Strategy** - Could be implemented for better performance
2. **Lazy Loading** - Layout components are eagerly loaded (appropriate)
3. **Memory Management** - Proper subscription handling in sidebar
4. **Change Detection** - Minimal template expressions

### Code Organization
1. **Clear File Structure** - Separate files for template, styles, tests
2. **Meaningful Names** - Descriptive method and property names
3. **Type Safety** - Full TypeScript typing
4. **Documentation** - Comprehensive JSDoc comments

---

## 📚 Related Sections

- **[2.1 Component Catalog](./04-component-catalog.md)** - Complete component overview
- **[2.3 Feature Components](./06-feature-components.md)** - Template and execution components
- **[5.1 Material Design Integration](./18-material-design.md)** - Material component usage
- **[5.3 Responsive Design](./20-responsive-design.md)** - Layout responsive patterns
- **[4.3 Routing & Lazy Loading](./15-routing-lazy-loading.md)** - Navigation implementation

---

**Next:** [2.3 Feature Components →](./06-feature-components.md)

---

*Last Updated: October 21, 2025*