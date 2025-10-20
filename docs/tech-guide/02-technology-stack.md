# 1.2 Technology Stack

**Complete breakdown of all technologies used in Qik Studio**

---

## 🎯 Core Framework

### Angular 18.2.21
- **Type:** Frontend Framework
- **Purpose:** Application structure, component system, routing
- **Key Features:**
  - Standalone components (no NgModules)
  - Signals (future-ready)
  - Improved TypeScript support
  - Better tree-shaking
  - Enhanced performance

**Why Angular 18?**
- Modern, maintained framework
- Enterprise-grade architecture
- Strong TypeScript integration
- Excellent tooling
- Large ecosystem

---

## 🎨 UI Framework

### Angular Material 18.x
- **Type:** UI Component Library
- **Purpose:** Pre-built, accessible, Material Design components
- **Components Used:**
  - MatToolbar, MatSidenav, MatCard
  - MatButton, MatIcon, MatMenu
  - MatDialog, MatTabs, MatExpansion
  - MatFormField, MatInput, MatSelect
  - MatChips, MatDivider, MatTooltip
  - MatSlider, MatSlideToggle, MatCheckbox
  - MatProgressSpinner, MatSnackBar

**Customization:**
```scss
// Custom theme in styles.scss
@use '@angular/material' as mat;

$primary: mat.define-palette(mat.$indigo-palette);
$accent: mat.define-palette(mat.$pink-palette);
$theme: mat.define-light-theme((
  color: (primary: $primary, accent: $accent)
));
```

---

## 📝 Code Editor

### CodeMirror 6
- **Type:** Code Editor Component
- **Purpose:** Template script editing with syntax highlighting
- **Features:**
  - Qik language syntax highlighting
  - Line numbers
  - Code folding
  - Auto-completion (future)
  - Custom themes

**Integration:**
```typescript
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
```

---

## 🔄 Reactive Programming

### RxJS 7.x
- **Type:** Reactive Extensions Library
- **Purpose:** Asynchronous data streams and state management
- **Key Operators Used:**
  - `map`, `filter`, `switchMap`, `catchError`
  - `retry`, `finalize`, `tap`, `timer`
  - `BehaviorSubject`, `Observable`, `of`, `throwError`

**Usage Pattern:**
```typescript
export class DataService {
  private dataSubject = new BehaviorSubject<Data[]>([]);
  public data$ = this.dataSubject.asObservable();
  
  loadData() {
    return this.http.get<Data[]>('/api/data').pipe(
      tap(data => this.dataSubject.next(data)),
      catchError(err => {
        console.error(err);
        return of([]);
      })
    );
  }
}
```

---

## 🌐 HTTP Client

### Angular HttpClient
- **Type:** HTTP Communication
- **Purpose:** REST API calls, file uploads/downloads
- **Features:**
  - Interceptor support
  - Automatic JSON parsing
  - TypeScript types
  - Observable-based
  - Retry and error handling

**Enhanced with:**
- Custom HTTP Interceptor (Phase 7)
- Automatic error handling
- Token injection
- Request tracking

---

## 🎭 Form Management

### Angular Reactive Forms
- **Type:** Form Handling
- **Purpose:** Complex forms with validation
- **Features:**
  - FormBuilder for easy form creation
  - Built-in validators
  - Custom validators
  - Reactive updates
  - Type-safe

**Example:**
```typescript
constructor(private fb: FormBuilder) {
  this.form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    enabled: [true]
  });
}
```

---

## 🧭 Routing

### Angular Router
- **Type:** Client-side Routing
- **Purpose:** Navigation, lazy loading, route guards
- **Features:**
  - Lazy loading support
  - Route parameters
  - Query parameters
  - Navigation guards (future)
  - Preloading strategies

**Routes:**
```typescript
export const routes: Routes = [
  { path: '', component: HomeView },
  { 
    path: 'editor/:id', 
    loadComponent: () => import('./template-editor/...')
  },
  { 
    path: 'history',
    loadComponent: () => import('./execution-history/...')
  }
];
```

---

## 🧪 Testing

### Jasmine 5.x
- **Type:** Testing Framework
- **Purpose:** Test structure and assertions
- **Syntax:**
  - `describe()` - Test suites
  - `it()` - Individual tests
  - `expect()` - Assertions
  - `beforeEach()` - Setup

### Karma 6.x
- **Type:** Test Runner
- **Purpose:** Execute tests in browsers
- **Browsers:** Chrome (headless in CI)

**Test Pattern:**
```typescript
describe('MyService', () => {
  let service: MyService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MyService]
    });
    service = TestBed.inject(MyService);
  });
  
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
```

---

## 🎨 Styling

### SCSS (Sass)
- **Type:** CSS Preprocessor
- **Purpose:** Advanced styling with variables, nesting, mixins
- **Features:**
  - Variables for colors, sizes
  - Nesting for organization
  - Mixins for reusable styles
  - Functions for calculations

**Structure:**
```scss
// Variables
$primary-color: #3f51b5;
$spacing: 16px;

// Nesting
.component {
  padding: $spacing;
  
  &__header {
    color: $primary-color;
  }
}

// Mixins
@mixin flex-center {
  display: flex;
  justify-content: center;
  align-items: center;
}
```

---

## 📦 Build Tools

### Angular CLI 18.x
- **Type:** Command Line Interface
- **Purpose:** Project generation, building, testing
- **Commands:**
  - `ng serve` - Development server
  - `ng build` - Production build
  - `ng test` - Run tests
  - `ng generate` - Generate files

### Webpack 5 (via Angular CLI)
- **Type:** Module Bundler
- **Purpose:** Bundle JavaScript, CSS, assets
- **Features:**
  - Code splitting
  - Tree shaking
  - Minification
  - Source maps

### TypeScript 5.x
- **Type:** Programming Language
- **Purpose:** Type-safe JavaScript
- **Configuration:** `tsconfig.json`
  - Strict mode enabled
  - ES2022 target
  - Module resolution: bundler

---

## 🔧 Development Tools

### VS Code Extensions (Recommended)
- **Angular Language Service** - IntelliSense for templates
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Angular Snippets** - Code snippets
- **Material Icon Theme** - File icons

### Browser DevTools
- **Angular DevTools** - Component inspection
- **Chrome DevTools** - Standard debugging
- **Redux DevTools** - State inspection (if using NgRx)

---

## 📚 Additional Libraries

### Date/Time Utilities
- **Built-in:** JavaScript `Date`, `Intl.DateTimeFormat`
- **Future:** Consider `date-fns` or `luxon` for complex operations

### String Utilities
- **Built-in:** JavaScript string methods
- **Future:** Consider `lodash` if needed

### UUID Generation
- **Current:** `crypto.randomUUID()` (browser API)
- **Alternative:** `uuid` npm package

---

## 🌍 Browser APIs

### LocalStorage
```typescript
localStorage.setItem('key', 'value');
localStorage.getItem('key');
localStorage.removeItem('key');
localStorage.clear();
```

### Window API
```typescript
window.location.reload();
window.matchMedia('(prefers-color-scheme: dark)');
window.__env (custom environment object)
```

### Fetch API (via HttpClient)
- Used indirectly through Angular HttpClient
- Handles CORS, preflight requests
- Observable wrappers

---

## 📊 Dependency Versions

### Core Dependencies

```json
{
  "@angular/animations": "^18.2.21",
  "@angular/cdk": "^18.2.21",
  "@angular/common": "^18.2.21",
  "@angular/compiler": "^18.2.21",
  "@angular/core": "^18.2.21",
  "@angular/forms": "^18.2.21",
  "@angular/material": "^18.2.21",
  "@angular/platform-browser": "^18.2.21",
  "@angular/platform-browser-dynamic": "^18.2.21",
  "@angular/router": "^18.2.21",
  "rxjs": "~7.8.0",
  "tslib": "^2.3.0",
  "zone.js": "~0.14.10"
}
```

### Dev Dependencies

```json
{
  "@angular-devkit/build-angular": "^18.2.21",
  "@angular/cli": "^18.2.21",
  "@angular/compiler-cli": "^18.2.21",
  "jasmine-core": "~5.4.0",
  "karma": "~6.4.0",
  "karma-chrome-launcher": "~3.2.0",
  "karma-coverage": "~2.2.0",
  "karma-jasmine": "~5.1.0",
  "karma-jasmine-html-reporter": "~2.1.0",
  "typescript": "~5.5.2"
}
```

---

## 🔒 Security Considerations

### Dependencies
- **Regular updates** - Keep dependencies current
- **Security audits** - Run `npm audit`
- **Trusted sources** - Only use well-maintained packages

### Angular Security Features
- **XSS Protection** - Template escaping
- **CSRF Protection** - Token-based (when implemented)
- **Content Security Policy** - Can be configured
- **Sanitization** - DomSanitizer for dynamic content

---

## 🚀 Performance Features

### Built-in Optimizations
- **Ahead-of-Time (AOT) Compilation** - Faster rendering
- **Tree Shaking** - Remove unused code
- **Lazy Loading** - Load on demand
- **Change Detection** - OnPush strategy available
- **Bundle Splitting** - Separate vendor bundles

### Angular Performance Tools
- **Angular DevTools** - Performance profiling
- **Lighthouse** - Web performance audits
- **Chrome Performance Tab** - Detailed profiling

---

## 📦 Package Management

### npm
- **Version:** 10.x
- **Lock File:** `package-lock.json`
- **Scripts:**
  ```json
  {
    "start": "ng serve",
    "build": "ng build",
    "test": "ng test",
    "lint": "ng lint"
  }
  ```

### Alternative: yarn or pnpm
- Can be used instead of npm
- Same functionality
- Different lock files

---

## 🔄 Update Strategy

### Angular Updates
```bash
# Check for updates
ng update

# Update Angular core
ng update @angular/core @angular/cli

# Update Material
ng update @angular/material
```

### Dependency Updates
```bash
# Check outdated packages
npm outdated

# Update package
npm update package-name

# Update all (careful!)
npm update
```

---

## 🎯 Technology Choices: Rationale

| Technology | Why Chosen | Alternatives Considered |
|------------|------------|------------------------|
| Angular 18 | Enterprise-grade, TypeScript, mature ecosystem | React, Vue |
| Material Design | Consistent, accessible, proven | Custom UI, Bootstrap |
| RxJS | Angular standard, powerful reactive patterns | Promises only, Signals |
| SCSS | Features, compatibility, tooling | CSS-in-JS, Tailwind |
| Jasmine/Karma | Angular default, good documentation | Jest, Vitest |
| CodeMirror 6 | Modern, extensible, performant | Monaco Editor, Ace |

---

## 📚 Related Sections

- **[4.1 Standalone Components](./13-standalone-components.md)** - Angular 18 architecture
- **[4.2 Reactive Programming](./14-reactive-programming.md)** - RxJS patterns
- **[5.1 Material Design Integration](./18-material-design.md)** - UI components
- **[6.2 Unit Testing](./23-unit-testing.md)** - Testing with Jasmine

---

**Next:** [1.3 Project Structure →](./03-project-structure.md)

---

*Last Updated: October 18, 2025*
