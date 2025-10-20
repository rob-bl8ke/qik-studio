# 1.1 Architecture Overview

**Understanding the high-level design of Qik Studio**

---

## 🏗️ System Architecture

Qik Studio follows a **component-based architecture** using Angular 18's standalone components pattern. The system is organized into distinct layers, each with specific responsibilities.

```
┌─────────────────────────────────────────────────────────────────┐
│                    Presentation Layer                           │
│  (Components, Templates, Styles)                                │
│  • User Interface                                               │
│  • User Interactions                                            │
│  • Visual Presentation                                          │
└──────────────┬──────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────────┐
│                    Business Logic Layer                         │
│  (Services, State Management)                                   │
│  • Application Logic                                            │
│  • Data Transformation                                          │
│  • State Management                                             │
└──────────────┬──────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────────┐
│                   Infrastructure Layer                          │
│  (HTTP Interceptor, Error Handler, Storage)                    │
│  • HTTP Communication                                           │
│  • Error Handling                                               │
│  • Data Persistence                                             │
└──────────────┬──────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────────┐
│                     External Services                           │
│  (Qik API, Browser APIs, Third-party Services)                 │
│  • Qik Template Execution                                       │
│  • LocalStorage                                                 │
│  • Browser APIs                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Core Architectural Principles

### 1. Separation of Concerns
- **Components** handle presentation and user interaction
- **Services** contain business logic and state
- **Infrastructure** manages cross-cutting concerns

### 2. Unidirectional Data Flow
```
User Action → Component → Service → State Update → Component Update → UI Re-render
```

### 3. Reactive Programming
- Services expose **Observables** (RxJS)
- Components **subscribe** to data streams
- State changes propagate automatically

### 4. Dependency Injection
- Services are **injected** into components
- **Single responsibility** for each service
- Easy to test and mock

---

## 📦 Application Structure

### Component Tree

```
AppComponent (Root)
├── HeaderComponent
│   └── Opens: SettingsDialogComponent
├── SidebarComponent
│   └── TemplateListComponent
│       └── TemplateCardComponent × N
│           ├── Opens: TemplateExecutionDialogComponent
│           └── Navigates: TemplateEditorComponent
└── RouterOutlet
    ├── TemplateEditorComponent
    │   └── Opens: WidgetBuilderDialogComponent
    └── ExecutionHistoryComponent
        └── Opens: ExecutionDetailDialogComponent
```

### Service Layer

```
Infrastructure Services (Global)
├── GlobalErrorHandlerService (Error Handler)
├── HttpInterceptor (HTTP)
└── ErrorLoggerService (Logging)

Application Services
├── NotificationService (User Feedback)
├── SettingsService (App Configuration)
└── ThemeService (Appearance)

Domain Services
├── TemplateService (Template CRUD)
├── ExecutionService (Execution Management)
└── QikApiService (Qik API Communication)
```

---

## 🔄 Data Flow Patterns

### Pattern 1: Component → Service → API → Component

```typescript
// 1. User clicks "Save" button
onSave() {
  // 2. Component calls service
  this.templateService.save(template)
    // 3. Service makes HTTP call (via interceptor)
    .subscribe({
      // 4. Success: Update UI
      next: (result) => {
        this.notificationService.success('Saved!');
        this.router.navigate(['/']);
      },
      // 5. Error: Handled by interceptor + error handler
      error: (err) => {
        // User already notified by interceptor
        this.loading = false;
      }
    });
}
```

### Pattern 2: Service State → Multiple Components

```typescript
// Service exposes state
export class ThemeService {
  private themeSubject = new BehaviorSubject<Theme>('light');
  public theme$ = this.themeSubject.asObservable();
}

// Component A subscribes
ngOnInit() {
  this.themeService.theme$.subscribe(theme => {
    this.currentTheme = theme;
  });
}

// Component B changes state
switchTheme() {
  this.themeService.setTheme('dark');
  // Component A automatically updates!
}
```

---

## 🛡️ Error Handling Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  User Interaction / Component Error / HTTP Error           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ├─────────────────────────────────────┐
                        │                                     │
        ┌───────────────▼──────────┐         ┌──────────────▼────────┐
        │  HTTP Interceptor        │         │  Global Error Handler │
        │  (Network errors)        │         │  (Unhandled errors)   │
        └───────────┬──────────────┘         └──────────┬────────────┘
                    │                                    │
                    └────────────┬───────────────────────┘
                                 │
                    ┌────────────▼──────────────┐
                    │  ErrorLoggerService       │
                    │  (Log all errors)         │
                    └────────────┬──────────────┘
                                 │
                    ┌────────────▼──────────────┐
                    │  NotificationService      │
                    │  (Show user message)      │
                    └───────────────────────────┘
```

### Error Flow Example

1. **HTTP request fails** (404, 500, network error)
2. **HTTP Interceptor** catches error
3. **ErrorLoggerService** logs details (timestamp, stack, URL)
4. **NotificationService** shows user-friendly message
5. **ErrorBoundaryComponent** displays fallback UI (if needed)
6. **Console** logs details (development mode only)

---

## 🎨 UI Architecture

### Material Design System

```
Material Theme
├── Primary Color (Blue)
├── Accent Color (Pink)
├── Warn Color (Red)
└── Custom Theme Variables
    ├── Light Theme
    └── Dark Theme
```

### Component Styling Layers

1. **Global Styles** (`styles.scss`) - App-wide styles
2. **Material Theme** (`theme.scss`) - Material customization
3. **Component Styles** (`.component.scss`) - Component-specific

---

## 🔐 Authentication & Authorization

### Current Implementation (Token-Based)

```typescript
// 1. User logs in (future feature)
login(email, password) {
  this.api.login(email, password).subscribe(response => {
    // 2. Store token
    localStorage.setItem('auth_token', response.token);
    
    // 3. All subsequent requests include token automatically
    // (HTTP Interceptor handles this)
  });
}

// 4. HTTP Interceptor adds token to all requests
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next(req);
};
```

---

## 📱 Responsive Design Strategy

### Breakpoints

```scss
// Mobile: 0 - 599px
@media (max-width: 599px) { }

// Tablet: 600px - 959px
@media (min-width: 600px) and (max-width: 959px) { }

// Desktop: 960px+
@media (min-width: 960px) { }
```

### Mobile-First Approach
1. Design for mobile first
2. Enhance for larger screens
3. Use Material Layout components (Flex, Grid)
4. Hide/show elements based on screen size

---

## 🚀 Performance Optimization

### Lazy Loading

```typescript
// Routes with lazy loading
export const routes: Routes = [
  {
    path: 'editor',
    loadComponent: () => import('./components/template-editor/...')
  },
  {
    path: 'history',
    loadComponent: () => import('./components/execution-history/...')
  }
];
```

### Change Detection Strategy

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush // Optimize re-renders
})
```

### Bundle Optimization
- **Code splitting** via lazy loading
- **Tree shaking** removes unused code
- **AOT compilation** for production
- **Minification** reduces bundle size

---

## 🧪 Testing Architecture

### Test Pyramid

```
         ┌─────────────────┐
         │   E2E Tests     │  (Future - User flows)
         │   (0 tests)     │
         └─────────────────┘
               ▲
         ┌─────────────────┐
         │ Integration     │  (Future - Component integration)
         │   (0 tests)     │
         └─────────────────┘
               ▲
    ┌──────────────────────────┐
    │     Unit Tests           │  (Current - 131 tests)
    │  (Components + Services) │
    └──────────────────────────┘
```

### Testing Strategy
- **Unit tests** for all services and components
- **TestBed** for component testing
- **Jasmine spies** for mocking
- **100% test pass rate** before deployment

---

## 📦 Build & Deployment

### Build Process

```bash
# Development build
ng build

# Production build
ng build --configuration production
```

### Output Structure

```
dist/qik-studio/
├── index.html           (Main HTML)
├── main.*.js           (Main bundle)
├── polyfills.*.js      (Polyfills)
├── styles.*.css        (Styles)
└── assets/             (Static assets)
```

### Deployment Targets
- **Static hosting** (Firebase, Netlify, Vercel)
- **Server deployment** (Node.js, nginx)
- **Container** (Docker)

---

## 🔧 Configuration

### Environment-Based Config

```typescript
// Development
window.__env = { production: false };

// Production
window.__env = { production: true };
```

### App Configuration (`app.config.ts`)

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),                    // Routing
    provideHttpClient(                        // HTTP
      withInterceptors([httpInterceptor])
    ),
    { provide: ErrorHandler,                  // Error handling
      useClass: GlobalErrorHandlerService }
  ]
};
```

---

## 📊 Key Metrics

| Metric | Value |
|--------|-------|
| Components | 12 |
| Services | 9 |
| Routes | 3 main + lazy loaded |
| Test Files | 15+ |
| Total Tests | 131 |
| Bundle Size (prod) | ~300KB gzipped |
| First Load Time | <2s |

---

## 🎯 Design Decisions

### Why Standalone Components?
- **Simpler** - No NgModules needed
- **Faster** - Better tree-shaking
- **Modern** - Angular 18 best practice
- **Flexible** - Easy to lazy load

### Why RxJS for State?
- **Reactive** - Automatic updates
- **Composable** - Easy to combine streams
- **Powerful** - Rich operator library
- **Standard** - Angular's chosen pattern

### Why Material Design?
- **Consistent** - Proven design system
- **Accessible** - Built-in a11y
- **Responsive** - Mobile-first
- **Themeable** - Easy customization

---

## 🔮 Future Architecture Considerations

### Potential Enhancements

1. **State Management Library**
   - Consider NgRx or Akita for complex state
   - Currently: Services with BehaviorSubject works well

2. **Micro-frontends**
   - Split into smaller apps if needed
   - Currently: Monolithic works fine

3. **PWA Features**
   - Offline support
   - Service worker
   - App shell

4. **Real-time Features**
   - WebSocket integration
   - Live collaboration
   - Push notifications

---

## 📚 Related Sections

- **[1.2 Technology Stack](./02-technology-stack.md)** - Detailed technology breakdown
- **[2.1 Component Catalog](./04-component-catalog.md)** - All components explained
- **[3.1 Service Architecture](./08-service-architecture.md)** - Service layer details
- **[7.1 Data Flow Architecture](./27-data-flow.md)** - Complete data flow diagrams

---

**Next:** [1.2 Technology Stack →](./02-technology-stack.md)

---

*Last Updated: October 18, 2025*
