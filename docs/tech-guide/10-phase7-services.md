# 3.4 Phase 7 Services Guide

**Complete guide to all services introduced in Phase 7**

---

## 📋 Overview

Phase 7 introduced **6 new services** to enhance application infrastructure:

1. **NotificationService** - User notifications
2. **SettingsService** - User preferences
3. **ThemeService** - Theme management
4. **ErrorLoggerService** - Error logging
5. **GlobalErrorHandlerService** - Global error handling
6. **HTTP Interceptor** - Request/response handling

---

## 🔔 NotificationService

**File:** `src/app/services/notification.service.ts`

### Purpose
Display user-facing notifications using Material Snackbar.

### Features
- Success, info, warning, error notifications
- Configurable duration
- Custom actions (optional)
- Consistent styling

### API

```typescript
interface NotificationOptions {
  duration?: number;      // Default: 3000ms
  action?: string;        // Action button label
  verticalPosition?: 'top' | 'bottom';
  horizontalPosition?: 'start' | 'center' | 'end';
}

class NotificationService {
  // Show success notification (green)
  success(message: string, options?: NotificationOptions): void
  
  // Show info notification (blue)
  info(message: string, options?: NotificationOptions): void
  
  // Show warning notification (orange)
  warning(message: string, options?: NotificationOptions): void
  
  // Show error notification (red)
  error(message: string, options?: NotificationOptions): void
}
```

### Usage Examples

```typescript
constructor(private notification: NotificationService) {}

// Simple success message
this.notification.success('Template saved successfully');

// Error with longer duration
this.notification.error('Failed to load template', { 
  duration: 5000 
});

// Warning with action button
this.notification.warning('Session expiring soon', {
  action: 'Extend',
  duration: 10000
});

// Info at top of screen
this.notification.info('New features available', {
  verticalPosition: 'top'
});
```

### Integration Points
- **Template save operations** → Success notifications
- **API errors** → Error notifications (via HTTP Interceptor)
- **Form validation** → Warning notifications
- **Background operations** → Info notifications

### Testing
```typescript
it('should show success notification', () => {
  service.success('Test message');
  expect(snackBar.open).toHaveBeenCalledWith(
    'Test message',
    undefined,
    jasmine.objectContaining({ 
      panelClass: ['notification-success'] 
    })
  );
});
```

**Tests:** 11/11 passing ✅

---

## ⚙️ SettingsService

**File:** `src/app/services/settings.service.ts`

### Purpose
Manage user preferences with persistence to localStorage.

### Features
- Theme preference (light/dark/system)
- Auto-save on execution (boolean)
- Default timeout (seconds)
- Pagination size
- Persistent storage
- Observable state updates

### Data Model

```typescript
interface Settings {
  theme: 'light' | 'dark' | 'system';
  autoSaveOnExecution: boolean;
  defaultTimeout: number;        // seconds
  paginationSize: number;        // items per page
}

const defaultSettings: Settings = {
  theme: 'system',
  autoSaveOnExecution: true,
  defaultTimeout: 30,
  paginationSize: 10
};
```

### API

```typescript
class SettingsService {
  // Observable of current settings
  settings$: Observable<Settings>
  
  // Get current settings (synchronous)
  getSettings(): Settings
  
  // Update all settings
  updateSettings(settings: Settings): void
  
  // Reset to defaults
  resetSettings(): void
  
  // Individual property updates
  setTheme(theme: 'light' | 'dark' | 'system'): void
  setAutoSave(enabled: boolean): void
  setTimeout(seconds: number): void
  setPaginationSize(size: number): void
}
```

### Usage Examples

```typescript
constructor(private settings: SettingsService) {
  // Subscribe to settings changes
  this.settings.settings$.subscribe(settings => {
    console.log('Settings updated:', settings);
  });
}

// Get current settings
const current = this.settings.getSettings();
console.log('Current theme:', current.theme);

// Update theme
this.settings.setTheme('dark');

// Update multiple settings
this.settings.updateSettings({
  theme: 'light',
  autoSaveOnExecution: false,
  defaultTimeout: 60,
  paginationSize: 20
});

// Reset to defaults
this.settings.resetSettings();
```

### Integration Points
- **SettingsDialogComponent** → UI for editing settings
- **ThemeService** → Reads theme preference
- **TemplateExecutionDialogComponent** → Reads defaultTimeout
- **Template lists** → Reads paginationSize
- **Template execution** → Reads autoSaveOnExecution

### Storage
```typescript
// Stored in localStorage as JSON
localStorage.getItem('qik-studio-settings')
// {
//   "theme": "dark",
//   "autoSaveOnExecution": true,
//   "defaultTimeout": 30,
//   "paginationSize": 10
// }
```

### Testing
```typescript
it('should update theme setting', () => {
  service.setTheme('dark');
  expect(service.getSettings().theme).toBe('dark');
  expect(localStorage.getItem('qik-studio-settings'))
    .toContain('"theme":"dark"');
});
```

**Tests:** 20/20 passing ✅

---

## 🎨 ThemeService

**File:** `src/app/services/theme.service.ts`

### Purpose
Manage application theme (light/dark/system) with CSS class toggling.

### Features
- Three theme modes: light, dark, system
- System theme detection
- OS preference monitoring
- Persistent theme (via SettingsService)
- CSS class-based switching

### How It Works

```typescript
// 1. Theme stored in SettingsService
settings: { theme: 'light' | 'dark' | 'system' }

// 2. ThemeService applies CSS class to <body>
<body class="light-theme">  <!-- or dark-theme -->

// 3. CSS variables defined for each theme
.light-theme {
  --background-color: #ffffff;
  --text-color: #000000;
}

.dark-theme {
  --background-color: #1e1e1e;
  --text-color: #ffffff;
}

// 4. Components use CSS variables
.component {
  background: var(--background-color);
  color: var(--text-color);
}
```

### API

```typescript
class ThemeService {
  // Observable of current theme
  currentTheme$: Observable<'light' | 'dark'>
  
  // Initialize theme (call in AppComponent)
  initialize(): void
  
  // Set theme
  setTheme(theme: 'light' | 'dark' | 'system'): void
  
  // Get current applied theme (resolves 'system')
  getCurrentTheme(): 'light' | 'dark'
}
```

### Usage Examples

```typescript
constructor(private theme: ThemeService) {
  // Subscribe to theme changes
  this.theme.currentTheme$.subscribe(theme => {
    console.log('Theme changed to:', theme);
  });
}

// Initialize in AppComponent
ngOnInit() {
  this.theme.initialize();
}

// Set specific theme
this.theme.setTheme('dark');

// Set system theme (auto light/dark based on OS)
this.theme.setTheme('system');

// Get current theme
const current = this.theme.getCurrentTheme();
// Returns 'light' or 'dark' (never 'system')
```

### System Theme Detection

```typescript
// Detects OS preference
const prefersDark = window.matchMedia(
  '(prefers-color-scheme: dark)'
);

// Listens for changes
prefersDark.addEventListener('change', (e) => {
  if (e.matches) {
    // User switched OS to dark mode
    applyTheme('dark');
  }
});
```

### Integration Points
- **AppComponent** → Initializes theme on app start
- **SettingsDialogComponent** → Theme selector UI
- **SettingsService** → Reads/writes theme preference
- **All components** → Inherit theme via CSS variables

### CSS Variables (styles.scss)

```scss
// Light theme
.light-theme {
  --primary-color: #3f51b5;
  --accent-color: #ff4081;
  --background-color: #fafafa;
  --surface-color: #ffffff;
  --text-color: #000000;
  --border-color: #e0e0e0;
}

// Dark theme
.dark-theme {
  --primary-color: #7986cb;
  --accent-color: #ff80ab;
  --background-color: #121212;
  --surface-color: #1e1e1e;
  --text-color: #ffffff;
  --border-color: #333333;
}
```

### Testing
```typescript
it('should apply dark theme class', () => {
  service.setTheme('dark');
  expect(document.body.classList.contains('dark-theme')).toBe(true);
});

it('should detect system theme', () => {
  // Mock window.matchMedia
  service.setTheme('system');
  expect(service.getCurrentTheme()).toBe('dark'); // If OS is dark
});
```

**Tests:** 18/18 passing ✅

---

## 📝 ErrorLoggerService

**File:** `src/app/services/error-logger.service.ts`

### Purpose
Centralized error logging to console and future remote services.

### Features
- Structured error logging
- Contextual information
- Stack trace capture
- Development vs. production modes
- Extensible for remote logging

### Error Structure

```typescript
interface LoggedError {
  timestamp: Date;
  message: string;
  stack?: string;
  context?: Record<string, any>;
  userAgent: string;
  url: string;
}
```

### API

```typescript
class ErrorLoggerService {
  // Log error with context
  logError(error: Error | HttpErrorResponse, context?: Record<string, any>): void
  
  // Get recent errors (for debugging)
  getRecentErrors(count?: number): LoggedError[]
  
  // Clear error log
  clearErrors(): void
}
```

### Usage Examples

```typescript
constructor(private logger: ErrorLoggerService) {}

// Log simple error
try {
  dangerousOperation();
} catch (error) {
  this.logger.logError(error);
}

// Log with context
try {
  saveTemplate(template);
} catch (error) {
  this.logger.logError(error, {
    templateId: template.id,
    operation: 'save',
    userId: this.currentUser.id
  });
}

// Log HTTP error
this.http.get('/api/data').subscribe({
  error: (err: HttpErrorResponse) => {
    this.logger.logError(err, {
      endpoint: '/api/data',
      method: 'GET'
    });
  }
});

// Get recent errors (debugging)
const errors = this.logger.getRecentErrors(10);
console.table(errors);
```

### Console Output

```typescript
// Development mode
console.error('🔴 ERROR:', {
  timestamp: '2025-10-18T10:30:00Z',
  message: 'Template not found',
  stack: 'Error: Template not found\n  at TemplateService...',
  context: { templateId: 'abc123', operation: 'load' },
  userAgent: 'Mozilla/5.0...',
  url: 'http://localhost:4200/editor/abc123'
});
```

### Future: Remote Logging

```typescript
// Can be extended to send to remote service
logError(error: Error, context?: any): void {
  // Current: Console logging
  console.error('🔴 ERROR:', loggedError);
  
  // Future: Remote logging
  if (environment.production) {
    this.http.post('/api/errors', loggedError).subscribe();
    // Or use service like Sentry, LogRocket, etc.
  }
}
```

### Integration Points
- **GlobalErrorHandlerService** → Logs all unhandled errors
- **HTTP Interceptor** → Logs HTTP errors
- **ErrorBoundaryComponent** → Logs component errors
- **Services** → Manual error logging

### Testing
```typescript
it('should log error with context', () => {
  const error = new Error('Test error');
  const context = { testId: 123 };
  
  service.logError(error, context);
  
  const recent = service.getRecentErrors(1);
  expect(recent[0].message).toBe('Test error');
  expect(recent[0].context).toEqual(context);
});
```

**Tests:** 7/7 passing ✅

---

## 🚨 GlobalErrorHandlerService

**File:** `src/app/services/global-error-handler.service.ts`

### Purpose
Catch all unhandled errors in the application.

### Features
- Implements Angular `ErrorHandler`
- Catches template errors
- Catches service errors
- Delegates to ErrorLoggerService
- User notifications for critical errors

### How It Works

```typescript
// Angular calls this for ANY unhandled error
class GlobalErrorHandlerService implements ErrorHandler {
  handleError(error: any): void {
    // 1. Log error
    this.errorLogger.logError(error);
    
    // 2. Determine severity
    const isCritical = this.isCriticalError(error);
    
    // 3. Notify user if critical
    if (isCritical) {
      this.notification.error(
        'An unexpected error occurred. Please refresh the page.',
        { duration: 10000 }
      );
    }
    
    // 4. Console log (always)
    console.error('Unhandled error:', error);
  }
}
```

### Error Categories

```typescript
private isCriticalError(error: any): boolean {
  // Critical: Chunk loading failed (lazy routes)
  if (error.message?.includes('ChunkLoadError')) return true;
  
  // Critical: Cannot read properties of null/undefined
  if (error.message?.includes('Cannot read')) return true;
  
  // Critical: Network issues
  if (error instanceof HttpErrorResponse && error.status === 0) return true;
  
  // Non-critical: Everything else
  return false;
}
```

### Integration

```typescript
// Registered in app.config.ts
providers: [
  {
    provide: ErrorHandler,
    useClass: GlobalErrorHandlerService
  }
]
```

### Usage (Automatic)

```typescript
// This error will be caught automatically
function riskyOperation() {
  throw new Error('Something went wrong!');
}

// Component error
ngOnInit() {
  const data = null;
  console.log(data.property); // TypeError caught!
}

// Template error
<!-- This will be caught -->
<div>{{ undefinedVariable.property }}</div>
```

### User Experience

```typescript
// Critical error → User notified
'An unexpected error occurred. Please refresh the page.'

// Non-critical → Logged only (no notification)
// Prevents notification spam
```

### Testing
```typescript
it('should handle and log error', () => {
  const error = new Error('Test error');
  
  handler.handleError(error);
  
  expect(errorLogger.logError).toHaveBeenCalledWith(error);
  expect(consoleError).toHaveBeenCalled();
});

it('should notify user for critical errors', () => {
  const error = new Error('ChunkLoadError');
  
  handler.handleError(error);
  
  expect(notification.error).toHaveBeenCalledWith(
    jasmine.stringContaining('unexpected error')
  );
});
```

**Tests:** 6/6 passing ✅

---

## 🌐 HTTP Interceptor

**File:** `src/app/interceptors/http.interceptor.ts`

### Purpose
Intercept all HTTP requests/responses for cross-cutting concerns.

### Features
- ✅ Automatic error handling
- ✅ Retry logic with exponential backoff
- ✅ Auth token injection
- ✅ Custom headers (version, request ID)
- ✅ Error logging
- ✅ User notifications
- ✅ Development logging

### Architecture

```typescript
export const httpInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. REQUEST PHASE
  //    - Add auth token
  //    - Add custom headers
  //    - Log request (dev mode)
  
  // 2. SEND REQUEST
  return next(modifiedRequest).pipe(
    
    // 3. RETRY PHASE (if error)
    retry({...}),
    
    // 4. ERROR HANDLING
    catchError((error) => {...}),
    
    // 5. FINALIZE (always)
    finalize(() => {...})
  );
};
```

### Request Enhancement

```typescript
// Original request
GET /api/templates

// Enhanced request
GET /api/templates
Headers:
  Authorization: Bearer eyJhbGc...
  X-App-Version: 1.0.0
  X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

### Retry Logic

```typescript
// Retry configuration
retry({
  count: 2,  // Max 2 retries (3 attempts total)
  delay: (error, retryCount) => {
    // Only retry server errors (5xx), timeouts (408), rate limits (429)
    if (error.status >= 500 || error.status === 408 || error.status === 429) {
      // Exponential backoff: 1s, 2s, 4s (max 5s)
      const delayMs = Math.min(1000 * Math.pow(2, retryCount - 1), 5000);
      return timer(delayMs);
    }
    
    // Don't retry client errors (4xx)
    return throwError(() => error);
  }
})

// Example timeline:
// Attempt 1: 0s    → 500 error
// Attempt 2: 1s    → 500 error  (wait 1s)
// Attempt 3: 3s    → Success!   (wait 2s)
```

### Error Handling Matrix

| Status | User Message | Retry? | Log? |
|--------|--------------|--------|------|
| 0 (Network) | "Network error. Check connection." | ❌ | ✅ |
| 401 (Unauthorized) | "Session expired. Please sign in." | ❌ | ✅ |
| 403 (Forbidden) | "No permission for this action." | ❌ | ✅ |
| 404 (Not Found) | "Resource not found." | ❌ | ✅ |
| 408 (Timeout) | "Request timed out." | ✅ | ✅ |
| 429 (Rate Limit) | "Too many requests. Try later." | ✅ | ✅ |
| 500-599 (Server) | "Server error. Try later." | ✅ | ✅ |

### Usage Examples

```typescript
// No changes needed in components!
// Interceptor handles everything automatically

constructor(private http: HttpClient) {}

// This request automatically gets:
// - Auth token
// - Custom headers
// - Retry on 5xx errors
// - Error notifications
// - Error logging
this.http.get<Template[]>('/api/templates').subscribe({
  next: (templates) => console.log('Success:', templates),
  error: (err) => {
    // User already notified by interceptor
    // Error already logged
    // Just handle component-specific logic
  }
});
```

### Development Logging

```typescript
// Console output in dev mode
🌐 HTTP Request: {
  method: 'GET',
  url: '/api/templates',
  headers: {...},
  body: null,
  requestId: '550e8400-e29b-41d4-a716-446655440000'
}

// On completion
✅ HTTP Request completed: {
  method: 'GET',
  url: '/api/templates',
  duration: '1.23s',
  status: 200
}

// On error
❌ HTTP Request failed: {
  method: 'GET',
  url: '/api/templates',
  status: 500,
  retries: 2,
  duration: '5.45s'
}
```

### Integration

```typescript
// Registered in app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([httpInterceptor])
    )
  ]
};
```

### Testing
```typescript
it('should add auth token to request', () => {
  localStorage.setItem('auth_token', 'test-token');
  
  service.get('/api/test').subscribe();
  
  const req = httpMock.expectOne('/api/test');
  expect(req.request.headers.get('Authorization'))
    .toBe('Bearer test-token');
});

it('should retry on 500 error', fakeAsync(() => {
  service.get('/api/test').subscribe();
  
  // First attempt - 500 error
  httpMock.expectOne('/api/test').flush(null, { 
    status: 500, statusText: 'Error' 
  });
  
  tick(1000); // Wait for retry delay
  
  // Second attempt - success
  httpMock.expectOne('/api/test').flush({ data: 'ok' });
}));
```

**Tests:** 11/11 passing ✅

---

## 📊 Service Comparison

| Service | Purpose | State | Storage | Testing |
|---------|---------|-------|---------|---------|
| NotificationService | User feedback | None | None | 11/11 ✅ |
| SettingsService | User preferences | BehaviorSubject | localStorage | 20/20 ✅ |
| ThemeService | Theme management | BehaviorSubject | via Settings | 18/18 ✅ |
| ErrorLoggerService | Error logging | Array | Memory | 7/7 ✅ |
| GlobalErrorHandler | Catch errors | None | None | 6/6 ✅ |
| HTTP Interceptor | Request/response | None | None | 11/11 ✅ |

---

## 🔗 Service Dependencies

```
HTTP Interceptor
├── NotificationService  (user notifications)
└── ErrorLoggerService   (error logging)

GlobalErrorHandler
├── NotificationService  (critical errors)
└── ErrorLoggerService   (all errors)

ThemeService
└── SettingsService      (theme preference)

SettingsService
└── (none - independent)

ErrorLoggerService
└── (none - independent)

NotificationService
└── MatSnackBar          (Material component)
```

---

## 📚 Related Sections

- **[2.1 Component Catalog](./04-component-catalog.md)** - Components using these services
- **[3.1 Service Architecture](./08-service-architecture.md)** - Service design patterns
- **[3.3 HTTP Interceptor Deep Dive](./11-http-interceptor.md)** - HTTP interceptor details
- **[3.5 Error Handling](./12-error-handling.md)** - Complete error handling flow
- **[6.2 Unit Testing](./23-unit-testing.md)** - How services are tested

---

**Next:** [3.5 Error Handling →](./12-error-handling.md)

---

*Last Updated: October 18, 2025*
