# Quick Reference Guide

**Fast answers to common questions**

---

## 🚀 Common Commands

```bash
# Development
npm start                    # Start dev server (port 4200)
npm test                     # Run all tests
npm run build               # Production build
npm run lint                # Check code quality

# Specific tests
npm test -- --include='**/my.spec.ts'  # Run specific test file
npm test -- --watch=false              # Run tests once (no watch)

# Advanced
ng serve --port 4201                   # Use different port
ng build --configuration=production    # Production build
ng generate component MyComponent      # Generate new component
```

---

## 📂 Key File Locations

```
qik-studio/
├── src/app/
│   ├── components/          # UI components
│   ├── services/            # Business logic
│   ├── interceptors/        # HTTP interceptors
│   ├── models/              # TypeScript interfaces
│   ├── app.component.ts     # Root component
│   └── app.config.ts        # App configuration
├── docs/                    # Documentation
├── angular.json             # Angular config
├── package.json             # Dependencies
└── tsconfig.json            # TypeScript config
```

---

## 🎨 Theme CSS Variables

```css
/* Available in all components */
var(--primary-color)         /* Primary brand color */
var(--accent-color)          /* Accent color */
var(--background-color)      /* Page background */
var(--surface-color)         /* Card/surface background */
var(--text-color)            /* Text color */
var(--border-color)          /* Border color */
var(--error-color)           /* Error state */
var(--warning-color)         /* Warning state */
var(--success-color)         /* Success state */
```

---

## 🔔 NotificationService Quick Usage

```typescript
constructor(private notification: NotificationService) {}

// Success (green)
this.notification.success('Template saved!');

// Error (red)
this.notification.error('Failed to save template');

// Warning (orange)
this.notification.warning('Session expiring soon');

// Info (blue)
this.notification.info('New features available');

// With options
this.notification.error('Critical error', { 
  duration: 10000,
  action: 'Retry'
});
```

---

## ⚙️ SettingsService Quick Usage

```typescript
constructor(private settings: SettingsService) {}

// Get current settings
const current = this.settings.getSettings();

// Subscribe to changes
this.settings.settings$.subscribe(settings => {
  console.log('Theme:', settings.theme);
});

// Update settings
this.settings.setTheme('dark');
this.settings.setAutoSave(true);
this.settings.setTimeout(60);
this.settings.setPaginationSize(20);

// Reset to defaults
this.settings.resetSettings();
```

---

## 🌐 HTTP Service Quick Usage

```typescript
constructor(private http: HttpClient) {}

// GET request
this.http.get<Template[]>('/api/templates').subscribe({
  next: (data) => console.log(data),
  error: (err) => console.error(err)
});

// POST request
this.http.post('/api/templates', template).subscribe();

// PUT request
this.http.put(`/api/templates/${id}`, template).subscribe();

// DELETE request
this.http.delete(`/api/templates/${id}`).subscribe();

// Note: HTTP Interceptor automatically adds:
// - Auth token
// - Custom headers
// - Error handling
// - Retry logic
```

---

## 🧪 Testing Quick Reference

```typescript
// Component test setup
describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyComponent, /* other imports */]
    }).compileComponents();
    
    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

// Service test setup
describe('MyService', () => {
  let service: MyService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MyService]
    });
    service = TestBed.inject(MyService);
  });
});

// HTTP test setup
let httpMock: HttpTestingController;

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [HttpClientTestingModule]
  });
  httpMock = TestBed.inject(HttpTestingController);
});

afterEach(() => {
  httpMock.verify();
});
```

---

## 🔨 Quick Fixes

### Clear cache and rebuild
```bash
rm -rf node_modules package-lock.json dist
npm install
ng serve
```

### Fix port already in use
```bash
# Windows
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:4200 | xargs kill -9
```

### Run specific test
```bash
ng test --include='**/my-component.spec.ts' --watch=false
```

### Debug test
```bash
ng test --browsers=Chrome --watch=true
# Then open Chrome DevTools and add breakpoints
```

---

## 📊 Component Cheat Sheet

| Component | Selector | Purpose |
|-----------|----------|---------|
| HeaderComponent | `app-header` | Top navigation |
| SidebarComponent | `app-sidebar` | Side navigation |
| TemplateListComponent | `app-template-list` | Template grid |
| TemplateCardComponent | `app-template-card` | Template card |
| TemplateEditorComponent | `app-template-editor` | Template editor |
| ExecutionHistoryComponent | `app-execution-history` | Execution list |
| SettingsDialogComponent | N/A | Settings dialog |
| ErrorBoundaryComponent | `app-error-boundary` | Error display |

---

## 🎯 Material Components Quick Import

```typescript
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBarModule } from '@angular/material/snack-bar';
```

---

## 🔍 Debugging Quick Tips

```typescript
// Get component in console
ng.getComponent($0)  // $0 = selected element

// Trigger change detection
ng.applyChanges($0)

// Check if in dev mode
import { isDevMode } from '@angular/core';
console.log('Dev mode:', isDevMode());

// Log HTTP requests (already done by interceptor)
// Check console for: 🌐 HTTP Request: ...

// Check theme
console.log(document.body.classList);  // light-theme or dark-theme

// Check settings
console.log(localStorage.getItem('qik-studio-settings'));

// Check auth token
console.log(localStorage.getItem('auth_token'));
```

---

## 📦 Environment Variables

```typescript
// Access environment
import { environment } from './environments/environment';

console.log('API URL:', environment.apiUrl);
console.log('Production:', environment.production);

// Common environment properties:
environment.apiUrl        // API base URL
environment.production    // true in production
environment.version       // App version
```

---

## 🎨 Custom Styling Pattern

```scss
// Component SCSS
.my-component {
  // Use CSS variables for theme support
  background: var(--surface-color);
  color: var(--text-color);
  border: 1px solid var(--border-color);
  
  // Custom styles
  padding: 16px;
  border-radius: 8px;
  
  // Nested elements
  &__header {
    font-size: 1.2rem;
    font-weight: 600;
  }
  
  // Responsive
  @media (max-width: 768px) {
    padding: 8px;
  }
}
```

---

## 🔗 Useful Links

### Documentation
- [Angular Docs](https://angular.dev)
- [Material Design](https://material.angular.io)
- [RxJS Docs](https://rxjs.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

### Tools
- [Angular DevTools](https://angular.dev/tools/devtools)
- [VS Code Angular Extension](https://marketplace.visualstudio.com/items?itemName=Angular.ng-template)

### Internal Docs
- [Architecture Overview](./01-architecture-overview.md)
- [Component Catalog](./04-component-catalog.md)
- [Phase 7 Services](./10-phase7-services.md)
- [Common Issues](./36-common-issues.md)

---

## 💡 Pro Tips

1. **Use Angular DevTools** - Install Chrome extension for component inspection
2. **Enable strict mode** - Already enabled in tsconfig.json
3. **Use OnPush** - Consider for performance-critical components
4. **Lazy load routes** - Already implemented for editor/history
5. **Test early** - Write tests as you code (TDD)
6. **Use RxJS operators** - Don't subscribe in subscribe
7. **Unsubscribe** - Use `takeUntil` or async pipe
8. **Type everything** - Avoid `any` type
9. **Follow style guide** - Angular style guide enforced
10. **Read error messages** - They're usually helpful!

---

## 🚨 Emergency Procedures

### App completely broken
```bash
# 1. Hard refresh browser (Ctrl+Shift+R)
# 2. Clear browser cache
# 3. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
# 4. Rebuild
ng serve
```

### Tests all failing
```bash
# 1. Stop test runner
# 2. Clear cache
rm -rf .angular
# 3. Reinstall
npm install
# 4. Run tests
npm test
```

### Can't save work
```bash
# 1. Copy code to clipboard
# 2. Check git status
git status
# 3. Commit changes
git add .
git commit -m "WIP: Emergency save"
# 4. Push if needed
git push
```

---

## 📞 Getting Help

1. **Check console** - Most errors show there
2. **Check docs** - [Common Issues](./36-common-issues.md)
3. **Search error message** - Google/Stack Overflow
4. **Check Angular docs** - Official documentation
5. **Ask team** - Share error + steps to reproduce

---

*Keep this page bookmarked for quick reference!*

---

*Last Updated: October 18, 2025*
