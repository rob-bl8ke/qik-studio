# 9.4 Common Issues & Solutions

**Comprehensive troubleshooting guide for Qik Studio**

---

## 🎯 Quick Problem Finder

| Symptom | Section |
|---------|---------|
| App won't start | [Build & Startup Issues](#build--startup-issues) |
| Tests failing | [Test Issues](#test-issues) |
| API calls failing | [HTTP & API Issues](#http--api-issues) |
| Theme not working | [Theme & Styling Issues](#theme--styling-issues) |
| Component errors | [Component Issues](#component-issues) |
| Performance slow | [Performance Issues](#performance-issues) |
| Build errors | [Build & Deployment Issues](#build--deployment-issues) |

---

## 🔨 Build & Startup Issues

### Issue: `ng serve` fails with "Module not found"

**Error:**
```
Error: Cannot find module '@angular/core'
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Prevention:**
- Always run `npm install` after pulling changes
- Use `npm ci` in CI/CD for consistent installs

---

### Issue: Port 4200 already in use

**Error:**
```
Port 4200 is already in use
```

**Solution:**
```bash
# Option 1: Use different port
ng serve --port 4201

# Option 2: Kill process using port 4200 (Windows)
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Option 3: Kill process (Mac/Linux)
lsof -ti:4200 | xargs kill -9
```

---

### Issue: Angular CLI version mismatch

**Error:**
```
Your global Angular CLI version (15.x) is greater than your local version (18.x)
```

**Solution:**
```bash
# Update global CLI
npm install -g @angular/cli@18

# Or use local version
npx ng serve
```

---

## 🧪 Test Issues

### Issue: Tests fail with "Cannot read properties of null"

**Error:**
```typescript
TypeError: Cannot read properties of null (reading 'nativeElement')
```

**Cause:** Missing component initialization or fixture detection.

**Solution:**
```typescript
beforeEach(() => {
  fixture = TestBed.createComponent(MyComponent);
  component = fixture.componentInstance;
  
  // IMPORTANT: Trigger change detection!
  fixture.detectChanges();
});

it('should work', () => {
  // Access DOM after detectChanges()
  const element = fixture.nativeElement.querySelector('.my-class');
  expect(element).toBeTruthy();
});
```

---

### Issue: HTTP tests fail with "Expected one matching request"

**Error:**
```
Expected one matching request for criteria "Match URL: /api/data"
```

**Cause:** Request not mocked or URL doesn't match.

**Solution:**
```typescript
it('should fetch data', () => {
  service.getData().subscribe();
  
  // IMPORTANT: Exact URL match required
  const req = httpMock.expectOne('/api/data');
  expect(req.request.method).toBe('GET');
  
  // Flush response
  req.flush({ data: 'test' });
  
  // IMPORTANT: Verify no outstanding requests
  httpMock.verify();
});
```

**Common mistakes:**
```typescript
// ❌ Wrong: URL has query params
httpMock.expectOne('/api/data');  // Actual: /api/data?page=1

// ✅ Right: Use matcher
httpMock.expectOne(req => req.url.includes('/api/data'));

// ❌ Wrong: Multiple requests expected
httpMock.expectOne('/api/data');  // Called twice!

// ✅ Right: Use match() for multiple
const reqs = httpMock.match('/api/data');
expect(reqs.length).toBe(2);
```

---

### Issue: Async tests timeout

**Error:**
```
Timeout - Async callback was not invoked within timeout
```

**Cause:** Observable not completing or timer not flushed.

**Solution:**
```typescript
// Use fakeAsync + tick for timers
it('should work', fakeAsync(() => {
  let result;
  
  service.delayedOperation().subscribe(val => result = val);
  
  // Fast-forward time
  tick(1000);
  
  expect(result).toBe('done');
}));

// Use done() callback for observables
it('should complete', (done) => {
  service.getData().subscribe({
    next: (data) => {
      expect(data).toBeTruthy();
      done();  // Signal completion
    }
  });
});
```

---

### Issue: Material components not found in tests

**Error:**
```
'mat-dialog' is not a known element
```

**Solution:**
```typescript
beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [
      MyComponent,
      // IMPORTANT: Import Material modules
      MatDialogModule,
      MatButtonModule,
      NoopAnimationsModule  // Disable animations
    ]
  });
});
```

---

## 🌐 HTTP & API Issues

### Issue: CORS errors in development

**Error:**
```
Access to fetch at 'http://api.example.com' has been blocked by CORS policy
```

**Solution:**

**Option 1: Proxy configuration** (Recommended for dev)
```json
// proxy.conf.json
{
  "/api": {
    "target": "http://api.example.com",
    "secure": false,
    "changeOrigin": true,
    "pathRewrite": {
      "^/api": ""
    }
  }
}
```

```json
// angular.json
"serve": {
  "options": {
    "proxyConfig": "proxy.conf.json"
  }
}
```

**Option 2: Backend configuration**
```typescript
// Server must send CORS headers
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

---

### Issue: 401 Unauthorized errors

**Error:**
```
HTTP Error: 401 Unauthorized
```

**Cause:** Missing or expired auth token.

**Solution:**
```typescript
// 1. Check token exists
const token = localStorage.getItem('auth_token');
console.log('Token:', token);

// 2. Check token format
// Should be: Bearer eyJhbGc...

// 3. Check token expiration
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Expires:', new Date(payload.exp * 1000));

// 4. Refresh token if expired
if (Date.now() > payload.exp * 1000) {
  // Request new token
}
```

**HTTP Interceptor automatically:**
- Adds token to requests
- Shows "Session expired" notification
- Logs error

---

### Issue: Network error (status 0)

**Error:**
```
HttpErrorResponse { status: 0, statusText: 'Unknown Error' }
```

**Causes:**
1. Server not running
2. Wrong URL
3. CORS blocked
4. Network offline

**Solution:**
```typescript
// 1. Check server is running
curl http://localhost:3000/api/health

// 2. Check URL in environment
console.log('API URL:', environment.apiUrl);

// 3. Check network
navigator.onLine  // true if online

// 4. HTTP Interceptor shows notification:
// "Network error. Check your internet connection."
```

---

### Issue: Request stuck in "pending"

**Symptom:** HTTP request never completes.

**Causes:**
1. Server not responding
2. Missing `subscribe()`
3. Server sending incorrect headers

**Solution:**
```typescript
// ❌ Wrong: Observable not subscribed
this.http.get('/api/data');  // Nothing happens!

// ✅ Right: Subscribe to execute
this.http.get('/api/data').subscribe({
  next: (data) => console.log(data),
  error: (err) => console.error(err)
});

// Add timeout to prevent hanging
this.http.get('/api/data').pipe(
  timeout(5000),  // 5 second timeout
  catchError((err) => {
    if (err.name === 'TimeoutError') {
      console.error('Request timed out');
    }
    return of(null);
  })
).subscribe();
```

---

## 🎨 Theme & Styling Issues

### Issue: Theme not applying

**Symptom:** Application stays in light/dark mode despite settings.

**Solution:**
```typescript
// 1. Check body class
console.log(document.body.classList);  // Should have 'light-theme' or 'dark-theme'

// 2. Check settings
const settings = this.settingsService.getSettings();
console.log('Theme setting:', settings.theme);

// 3. Reinitialize theme service
this.themeService.initialize();

// 4. Check CSS variables
const bg = getComputedStyle(document.body)
  .getPropertyValue('--background-color');
console.log('Background color:', bg);
```

---

### Issue: System theme not detecting OS preference

**Symptom:** System theme always shows light/dark.

**Solution:**
```typescript
// 1. Check browser support
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
console.log('Supports prefers-color-scheme:', mediaQuery.media !== 'not all');
console.log('OS prefers dark:', mediaQuery.matches);

// 2. Manually trigger theme update
this.themeService.setTheme('system');

// 3. Test OS theme change
// Change OS settings and check console:
mediaQuery.addEventListener('change', (e) => {
  console.log('OS theme changed to:', e.matches ? 'dark' : 'light');
});
```

---

### Issue: Material components have wrong colors

**Symptom:** Buttons/cards don't match theme.

**Solution:**
```scss
// Check styles.scss has theme applied
@use '@angular/material' as mat;
@include mat.core();

$theme: mat.define-light-theme(...);
@include mat.all-component-themes($theme);

// For custom colors, use CSS variables
.my-component {
  background: var(--surface-color);  // ✅ Correct
  // NOT: background: #ffffff;       // ❌ Won't change with theme
}
```

---

## 🧩 Component Issues

### Issue: Component not displaying

**Symptom:** Component exists but doesn't render.

**Solutions:**

**1. Check component is standalone:**
```typescript
@Component({
  selector: 'app-my-component',
  standalone: true,  // REQUIRED in Angular 18
  imports: [CommonModule],
  template: `...`
})
```

**2. Check component is imported:**
```typescript
@Component({
  imports: [
    CommonModule,
    MyComponent  // Import child components
  ]
})
```

**3. Check selector usage:**
```html
<!-- ✅ Correct -->
<app-my-component></app-my-component>

<!-- ❌ Wrong: typo in selector -->
<app-mycomponent></app-mycomponent>
```

---

### Issue: ExpressionChangedAfterItHasBeenCheckedError

**Error:**
```
ExpressionChangedAfterItHasBeenCheckedError: 
Expression has changed after it was checked
```

**Cause:** Value changed during change detection.

**Solution:**
```typescript
// ❌ Wrong: Changing value in ngAfterViewInit
ngAfterViewInit() {
  this.value = 'new';  // Triggers error!
}

// ✅ Right: Use setTimeout
ngAfterViewInit() {
  setTimeout(() => {
    this.value = 'new';
  }, 0);
}

// ✅ Better: Use ChangeDetectorRef
constructor(private cdr: ChangeDetectorRef) {}

ngAfterViewInit() {
  this.value = 'new';
  this.cdr.detectChanges();
}
```

---

### Issue: Material dialog not closing

**Symptom:** Dialog stays open after `close()` called.

**Solution:**
```typescript
// ✅ Correct: Use dialogRef
constructor(public dialogRef: MatDialogRef<MyDialogComponent>) {}

close() {
  this.dialogRef.close();  // Correct
}

// Return data on close
closeWithData() {
  this.dialogRef.close({ result: 'success' });
}

// Parent component
this.dialog.open(MyDialogComponent).afterClosed().subscribe(result => {
  console.log('Dialog result:', result);
});
```

---

## ⚡ Performance Issues

### Issue: Application slow on initial load

**Symptoms:**
- Long white screen
- Large bundle size
- Slow Time to Interactive

**Solutions:**

**1. Enable production mode:**
```bash
ng build --configuration=production
```

**2. Analyze bundle size:**
```bash
ng build --stats-json
npx webpack-bundle-analyzer dist/qik-studio/stats.json
```

**3. Lazy load routes:**
```typescript
{
  path: 'editor',
  loadComponent: () => import('./template-editor/...')
}
```

**4. Use OnPush change detection:**
```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
```

---

### Issue: Component re-rendering too often

**Symptom:** Performance tab shows excessive change detection.

**Solution:**
```typescript
// ❌ Wrong: Function in template
<div>{{ calculateValue() }}</div>  // Called on EVERY change detection!

// ✅ Right: Pre-calculate in component
ngOnInit() {
  this.value = this.calculateValue();
}

<div>{{ value }}</div>

// ❌ Wrong: New object in template
<app-child [data]="{id: 1}"></app-child>  // New object every time!

// ✅ Right: Store object in component
data = {id: 1};
<app-child [data]="data"></app-child>
```

---

## 🏗️ Build & Deployment Issues

### Issue: Build fails with "Insufficient memory"

**Error:**
```
FATAL ERROR: Ineffective mark-compacts near heap limit
```

**Solution:**
```bash
# Increase Node memory
NODE_OPTIONS=--max_old_space_size=4096 ng build

# Or in package.json
"scripts": {
  "build": "NODE_OPTIONS=--max_old_space_size=4096 ng build"
}
```

---

### Issue: Build succeeds but app crashes in production

**Symptom:** Works in dev, fails in prod build.

**Common causes:**

**1. Environment variables not set:**
```typescript
// ❌ Wrong: Hardcoded dev URL
const apiUrl = 'http://localhost:3000';

// ✅ Right: Use environment
import { environment } from './environments/environment';
const apiUrl = environment.apiUrl;
```

**2. AOT compilation errors:**
```bash
# Test AOT build locally
ng build --configuration=production

# Check for errors
```

**3. Missing providers:**
```typescript
// ✅ Ensure services are providedIn: 'root'
@Injectable({
  providedIn: 'root'  // REQUIRED for tree-shaking
})
```

---

## 🔍 Debugging Tips

### Enable verbose logging

```typescript
// app.config.ts
import { isDevMode } from '@angular/core';

if (isDevMode()) {
  // Enable Angular debug tools
  enableDebugTools(appRef.components[0]);
}
```

### Check Angular DevTools

**Chrome Extension:** Angular DevTools
- Component tree
- Change detection profiling
- Injector tree
- Routing info

### Common console commands

```typescript
// Get component instance
ng.getComponent($0)  // $0 = selected element

// Get directive
ng.getDirectives($0)

// Trigger change detection
ng.applyChanges($0)

// Get injector
ng.getInjector($0)
```

---

## 📞 Getting Help

### Before asking for help:

1. **Check console** - Look for errors (red text)
2. **Check network tab** - Verify API calls
3. **Check Angular version** - `ng version`
4. **Try clearing cache** - Hard refresh (Ctrl+Shift+R)
5. **Try clean install** - Delete node_modules, reinstall

### What to include in bug reports:

```
**Environment:**
- OS: Windows 11
- Node: v18.17.0
- Angular: 18.2.21
- Browser: Chrome 120

**Steps to reproduce:**
1. Navigate to /editor
2. Click "Save"
3. Error appears

**Expected:** Template saves successfully
**Actual:** Error: "Template not found"

**Console errors:**
[Paste error from console]

**Additional context:**
[Screenshots, network tab, etc.]
```

---

## 📚 Related Sections

- **[8.1 Getting Started](./31-getting-started.md)** - Initial setup
- **[8.3 Debugging Guide](./35-debugging.md)** - Advanced debugging
- **[6.1 Testing Strategy](./22-testing-strategy.md)** - Test troubleshooting
- **[10.1 Build Process](./40-build-process.md)** - Build issues

---

**Next:** [9.3 Debugging Guide →](./35-debugging.md)

---

*Last Updated: October 18, 2025*
