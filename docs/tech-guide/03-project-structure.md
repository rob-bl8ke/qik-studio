# 1.3 Project Structure

**Complete guide to file organization and naming conventions**

---

## 📂 Root Directory Structure

```
qik-web/
├── qik-studio/                 # Angular frontend application
│   ├── src/                    # Source code
│   ├── docs/                   # Documentation
│   ├── dist/                   # Build output (generated)
│   ├── node_modules/           # Dependencies (generated)
│   ├── .angular/               # Angular cache (generated)
│   ├── angular.json            # Angular configuration
│   ├── package.json            # Dependencies & scripts
│   ├── tsconfig.json           # TypeScript configuration
│   ├── karma.conf.js           # Test configuration
│   └── README.md               # Project readme
└── qikapi/                     # API documentation
    ├── getting-started.md
    └── README.md
```

---

## 🎯 Source Directory (`src/`)

```
src/
├── app/                        # Application code
│   ├── components/             # UI Components
│   ├── services/               # Business logic services
│   ├── interceptors/           # HTTP interceptors
│   ├── models/                 # TypeScript interfaces
│   ├── app.component.ts        # Root component
│   ├── app.component.html      # Root template
│   ├── app.component.scss      # Root styles
│   ├── app.component.spec.ts   # Root tests
│   ├── app.config.ts           # App configuration
│   └── app.routes.ts           # Route definitions
├── assets/                     # Static assets
│   ├── images/                 # Images
│   └── icons/                  # Icons
├── environments/               # Environment configs
│   ├── environment.ts          # Development
│   └── environment.prod.ts     # Production
├── styles.scss                 # Global styles
├── index.html                  # Main HTML file
└── main.ts                     # Application entry point
```

---

## 🧩 Components Directory

```
src/app/components/
├── header/
│   ├── header.component.ts         # Component logic
│   ├── header.component.html       # Template
│   ├── header.component.scss       # Styles
│   └── header.component.spec.ts    # Tests
├── sidebar/
│   ├── sidebar.component.ts
│   ├── sidebar.component.html
│   ├── sidebar.component.scss
│   └── sidebar.component.spec.ts
├── template-list/
│   ├── template-list.component.ts
│   ├── template-list.component.html
│   ├── template-list.component.scss
│   └── template-list.component.spec.ts
├── template-card/
│   └── ... (same pattern)
├── template-editor/
│   └── ... (same pattern)
├── execution-history/
│   └── ... (same pattern)
├── settings-dialog/
│   └── ... (same pattern)
├── template-execution-dialog/
│   └── ... (same pattern)
├── widget-builder-dialog/
│   └── ... (same pattern)
├── execution-detail-dialog/
│   └── ... (same pattern)
└── error-boundary/
    └── ... (same pattern)
```

### Component File Naming

**Pattern:** `{name}.component.{ext}`

| File Type | Extension | Purpose |
|-----------|-----------|---------|
| Logic | `.component.ts` | TypeScript class |
| Template | `.component.html` | HTML template |
| Styles | `.component.scss` | Component styles |
| Tests | `.component.spec.ts` | Unit tests |

**Example:**
```
header.component.ts      # Component class
header.component.html    # HTML template
header.component.scss    # Scoped styles
header.component.spec.ts # Jasmine tests
```

---

## 🔧 Services Directory

```
src/app/services/
├── template.service.ts             # Template CRUD operations
├── template.service.spec.ts        # Template service tests
├── execution.service.ts            # Execution management
├── execution.service.spec.ts       # Execution service tests
├── qikapi.service.ts               # QikAPI integration
├── qikapi.service.spec.ts          # QikAPI service tests
├── notification.service.ts         # User notifications (Phase 7)
├── notification.service.spec.ts    # Notification tests
├── settings.service.ts             # User preferences (Phase 7)
├── settings.service.spec.ts        # Settings tests
├── theme.service.ts                # Theme management (Phase 7)
├── theme.service.spec.ts           # Theme tests
├── error-logger.service.ts         # Error logging (Phase 7)
├── error-logger.service.spec.ts    # Error logger tests
├── global-error-handler.service.ts # Global error handler (Phase 7)
└── global-error-handler.service.spec.ts
```

### Service File Naming

**Pattern:** `{name}.service.{ext}`

| File Type | Extension | Purpose |
|-----------|-----------|---------|
| Logic | `.service.ts` | Service class |
| Tests | `.service.spec.ts` | Unit tests |

**Injectable Pattern:**
```typescript
@Injectable({
  providedIn: 'root'  // Singleton, available app-wide
})
export class MyService {
  // Service logic
}
```

---

## 🌐 Interceptors Directory

```
src/app/interceptors/
├── http.interceptor.ts         # HTTP interceptor (Phase 7)
└── http.interceptor.spec.ts    # Interceptor tests
```

### Interceptor File Naming

**Pattern:** `{name}.interceptor.{ext}`

**Functional Interceptor Pattern:**
```typescript
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  // Interceptor logic
  return next(req);
};
```

---

## 📊 Models Directory

```
src/app/models/
├── template.model.ts           # Template interface
├── execution.model.ts          # Execution interface
├── widget.model.ts             # Widget interface
└── qikapi.model.ts             # QikAPI response types
```

### Model File Naming

**Pattern:** `{name}.model.ts`

**Interface Pattern:**
```typescript
export interface Template {
  id: string;
  name: string;
  script: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateCreateRequest {
  name: string;
  script: string;
}

export interface TemplateUpdateRequest {
  name?: string;
  script?: string;
}
```

---

## 🎨 Assets Directory

```
src/assets/
├── images/
│   ├── logo.svg
│   ├── placeholder.png
│   └── error-illustration.svg
└── icons/
    ├── favicon.ico
    └── app-icon.png
```

### Asset Organization

**Images:**
- SVG preferred for scalability
- PNG for photos/complex images
- Keep file sizes small (<100KB)

**Icons:**
- Material Icons used (via `mat-icon`)
- Custom icons in `assets/icons/`

---

## 🌍 Environments Directory

```
src/environments/
├── environment.ts              # Development config
└── environment.prod.ts         # Production config
```

### Environment Configuration

**Development (`environment.ts`):**
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  version: '1.0.0',
  enableLogging: true
};
```

**Production (`environment.prod.ts`):**
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.qik.example.com',
  version: '1.0.0',
  enableLogging: false
};
```

---

## 📄 Documentation Directory

```
docs/
├── tech-guide/                 # Technical guide (NEW)
│   ├── README.md               # Master index
│   ├── 01-architecture-overview.md
│   ├── 02-technology-stack.md
│   ├── 03-project-structure.md (this file)
│   └── ... (44 more sections)
├── features/                   # Feature documentation
│   ├── FEATURE-1-COMPLETE.md
│   ├── FEATURE-2-COMPLETE.md
│   └── ...
├── phases/                     # Phase documentation
│   ├── PHASE-1-PROGRESS.md
│   ├── PHASE-7-COMPLETE.md
│   └── ...
├── architecture/               # Architecture docs
│   ├── COMPONENT-ARCHITECTURE.md
│   └── ...
├── testing/                    # Testing documentation
│   ├── TESTING-SUMMARY.md
│   └── ...
└── PROJECT-HANDOFF.md         # Project handoff
```

---

## ⚙️ Configuration Files

### `angular.json`
- **Purpose:** Angular CLI configuration
- **Contains:**
  - Build configurations
  - Asset paths
  - Style paths
  - Test configuration
  - Dev server settings

### `package.json`
- **Purpose:** Node.js project metadata
- **Contains:**
  - Dependencies
  - Dev dependencies
  - Scripts (`start`, `build`, `test`)
  - Project metadata

### `tsconfig.json`
- **Purpose:** TypeScript compiler configuration
- **Contains:**
  - Compiler options
  - Strict mode settings
  - Module resolution
  - Path mappings

### `karma.conf.js`
- **Purpose:** Karma test runner configuration
- **Contains:**
  - Test frameworks (Jasmine)
  - Browsers (Chrome)
  - Code coverage settings
  - File patterns

---

## 📝 Naming Conventions

### File Names

| Type | Pattern | Example |
|------|---------|---------|
| Component | `{name}.component.ts` | `header.component.ts` |
| Service | `{name}.service.ts` | `template.service.ts` |
| Interceptor | `{name}.interceptor.ts` | `http.interceptor.ts` |
| Model | `{name}.model.ts` | `template.model.ts` |
| Pipe | `{name}.pipe.ts` | `date-format.pipe.ts` |
| Directive | `{name}.directive.ts` | `highlight.directive.ts` |
| Guard | `{name}.guard.ts` | `auth.guard.ts` |

**Rules:**
- kebab-case for file names
- Descriptive names
- Clear type suffix

### Class Names

| Type | Pattern | Example |
|------|---------|---------|
| Component | `{Name}Component` | `HeaderComponent` |
| Service | `{Name}Service` | `TemplateService` |
| Interceptor | `{name}Interceptor` | `httpInterceptor` |
| Model | `{Name}` | `Template` |
| Pipe | `{Name}Pipe` | `DateFormatPipe` |
| Directive | `{Name}Directive` | `HighlightDirective` |
| Guard | `{Name}Guard` | `AuthGuard` |

**Rules:**
- PascalCase for classes
- camelCase for functions
- Descriptive names

### Selector Names

```typescript
@Component({
  selector: 'app-{name}',  // ✅ Correct: app prefix
  // NOT: '{name}'         // ❌ Wrong: no prefix
})
```

**Examples:**
- `app-header`
- `app-template-list`
- `app-execution-history`

---

## 🗂️ Directory Organization Rules

### By Feature (Not Type)

**❌ Wrong: Organize by type**
```
src/app/
├── components/
│   ├── all-components-here/
├── services/
│   ├── all-services-here/
└── models/
    ├── all-models-here/
```

**✅ Correct: Organize by feature** (for large apps)
```
src/app/
├── templates/
│   ├── template-list/
│   ├── template-editor/
│   ├── template.service.ts
│   └── template.model.ts
├── execution/
│   ├── execution-history/
│   ├── execution.service.ts
│   └── execution.model.ts
└── shared/
    ├── components/
    ├── services/
    └── models/
```

**Current structure:** Type-based (suitable for current app size)  
**Future consideration:** Feature-based if app grows significantly

---

## 📦 Build Output (`dist/`)

```
dist/qik-studio/
├── browser/                    # Browser bundle
│   ├── index.html              # Main HTML
│   ├── main-{hash}.js          # Main bundle
│   ├── polyfills-{hash}.js     # Polyfills
│   ├── runtime-{hash}.js       # Webpack runtime
│   ├── styles-{hash}.css       # Styles
│   └── assets/                 # Static assets
└── 3rdpartylicenses.txt        # License info
```

### Bundle Files

| File | Purpose | Size (approx) |
|------|---------|---------------|
| `main-{hash}.js` | Application code | ~200KB |
| `polyfills-{hash}.js` | Browser compatibility | ~50KB |
| `runtime-{hash}.js` | Webpack runtime | ~2KB |
| `styles-{hash}.css` | CSS styles | ~50KB |

**Hash:** Changes when content changes (cache busting)

---

## 🔍 Finding Files Quickly

### By Feature
```bash
# Find all template-related files
find src/app -name '*template*'

# Find all services
find src/app/services -name '*.service.ts'

# Find all tests
find src -name '*.spec.ts'
```

### VS Code Search
- `Ctrl+P` - Quick open file
- `Ctrl+Shift+F` - Search in files
- `Ctrl+T` - Go to symbol

### Angular CLI Generate
```bash
# Generate component
ng generate component components/my-component

# Generate service
ng generate service services/my-service

# Generate interceptor
ng generate interceptor interceptors/my-interceptor
```

---

## 📊 File Size Guidelines

| File Type | Target Size | Max Size | Notes |
|-----------|-------------|----------|-------|
| Component | <200 lines | <400 lines | Split if too large |
| Service | <300 lines | <500 lines | Split if too large |
| Test | <300 lines | <600 lines | OK to be larger |
| Template | <100 lines | <200 lines | Split into sub-components |
| Styles | <100 lines | <200 lines | Use shared styles |

**When to split:**
- Component has multiple responsibilities
- File is hard to navigate
- Tests are taking too long to run
- Too many dependencies

---

## 🎯 Import Path Guidelines

### Absolute Imports (Preferred)
```typescript
import { TemplateService } from 'app/services/template.service';
import { Template } from 'app/models/template.model';
```

### Relative Imports (When Nearby)
```typescript
import { HeaderComponent } from '../header/header.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
```

### Path Aliases (Future)
```typescript
// Can configure in tsconfig.json
import { TemplateService } from '@services/template.service';
import { Template } from '@models/template.model';
```

---

## 🔐 File Permissions

### Git Tracking
```
# Tracked (committed)
src/
docs/
angular.json
package.json
tsconfig.json
README.md

# Not tracked (.gitignore)
node_modules/
dist/
.angular/
*.log
.DS_Store
*.local
```

---

## 📚 Related Sections

- **[1.1 Architecture Overview](./01-architecture-overview.md)** - System architecture
- **[1.2 Technology Stack](./02-technology-stack.md)** - Technologies used
- **[2.1 Component Catalog](./04-component-catalog.md)** - All components
- **[3.1 Service Architecture](./08-service-architecture.md)** - Service patterns
- **[8.1 Getting Started](./31-getting-started.md)** - First-time setup

---

**Next:** [2.1 Component Catalog →](./04-component-catalog.md)

---

*Last Updated: October 18, 2025*
