# 3.5 Error Handling

**Last Updated:** October 22, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

Error handling in Qik Studio follows a comprehensive multi-layered approach, ensuring that errors are caught, logged, and communicated to users in a graceful manner. The system provides both automatic error recovery and user-friendly error reporting.

**Error Handling Components:**
- **GlobalErrorHandlerService** - Catches all unhandled application errors
- **ErrorLoggerService** - Centralized error logging and tracking
- **ErrorBoundaryComponent** - UI component for displaying error states
- **HTTP Interceptor** - Handles API and network errors
- **Service-Level Handling** - Error handling within individual services

---

## 🎯 Error Handling Architecture

### Error Flow Diagram
```
Application Error
├── GlobalErrorHandlerService (catches unhandled errors)
│   ├── ErrorLoggerService (logs error)
│   ├── NotificationService (shows user message)
│   └── Router (navigates to error page if critical)
├── HTTP Errors → HTTP Interceptor
│   ├── Retry Logic (automatic recovery)
│   ├── ErrorLoggerService (logs HTTP errors)
│   └── NotificationService (user notifications)
└── Component Errors → ErrorBoundaryComponent
    ├── Display friendly error UI
    ├── Recovery options
    └── Error details (development mode)
```

### Service Registration
**File:** `src/app/app.config.ts`

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    // ... other providers ...
    { provide: ErrorHandler, useClass: GlobalErrorHandlerService }
  ]
};
```

---

## 🔧 GlobalErrorHandlerService

**File:** `src/app/services/global-error-handler.service.ts`  
**Purpose:** Catches all unhandled errors in the Angular application

### Core Implementation
```typescript
@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  private errorLogger!: ErrorLoggerService;
  private notificationService!: NotificationService;
  private router!: Router;

  constructor(private injector: Injector) {
    // Use injector to avoid circular dependency issues
    setTimeout(() => {
      this.errorLogger = this.injector.get(ErrorLoggerService);
      this.notificationService = this.injector.get(NotificationService);
      this.router = this.injector.get(Router);
    });
  }

  /**
   * Main error handler implementation
   * @param error The error that was thrown
   */
  handleError(error: Error | any): void {
    // Log the error
    if (this.errorLogger) {
      this.errorLogger.logError(error);
    }

    // Extract meaningful error message
    const errorMessage = this.getErrorMessage(error);

    // Show notification to user
    if (this.notificationService) {
      this.notificationService.error(errorMessage);
    }

    // Handle specific error types
    if (this.isChunkLoadError(error)) {
      this.handleChunkLoadError();
    } else if (this.isNetworkError(error)) {
      this.handleNetworkError();
    }

    // Log to console in development mode
    if (!this.isProduction()) {
      console.error('Global error handler caught:', error);
    }
  }
}
```

### Error Classification Methods

#### `getErrorMessage(error: any): string`
Extracts user-friendly messages from various error types.

```typescript
private getErrorMessage(error: any): string {
  if (typeof error === 'string') {
    return error;
  }
  
  if (error instanceof Error) {
    return error.message || 'An unexpected error occurred';
  }
  
  if (error?.message) {
    return error.message;
  }
  
  if (error?.rejection?.message) {
    // Handle promise rejection errors
    return error.rejection.message;
  }
  
  return 'An unexpected error occurred';
}
```

#### Error Type Detection
```typescript
/**
 * Check if error is a chunk loading error (lazy loading failure)
 */
private isChunkLoadError(error: any): boolean {
  const message = this.getErrorMessage(error).toLowerCase();
  return message.includes('loading chunk') || 
         message.includes('chunk load error') ||
         message.includes('failed to fetch');
}

/**
 * Check if error is a network error
 */
private isNetworkError(error: any): boolean {
  const message = this.getErrorMessage(error).toLowerCase();
  return message.includes('network') || 
         message.includes('connection') ||
         message.includes('timeout');
}
```

### Specialized Error Handlers

#### Chunk Loading Errors
```typescript
/**
 * Handle chunk loading errors (usually caused by deployment updates)
 */
private handleChunkLoadError(): void {
  if (this.notificationService) {
    this.notificationService.warning(
      'The application has been updated. Please refresh the page.',
      'Close',
      10000
    );
  }
}
```

#### Network Errors
```typescript
/**
 * Handle network errors
 */
private handleNetworkError(): void {
  if (this.notificationService) {
    this.notificationService.warning(
      'Network connection issue detected. Please check your internet connection.',
      'Close',
      10000
    );
  }
}
```

---

## 📝 ErrorLoggerService

**File:** `src/app/services/error-logger.service.ts`  
**Purpose:** Centralized error logging and tracking

### Error Log Interface
```typescript
interface ErrorLog {
  timestamp: Date;
  message: string;
  stack?: string;
  url?: string;
  userAgent?: string;
}
```

### Core Functionality
```typescript
@Injectable({
  providedIn: 'root'
})
export class ErrorLoggerService {
  private errors: ErrorLog[] = [];
  private readonly MAX_ERRORS = 50; // Keep last 50 errors

  /**
   * Log an error with context information
   * @param error The error to log
   */
  logError(error: any): void {
    const errorLog: ErrorLog = {
      timestamp: new Date(),
      message: this.extractMessage(error),
      stack: error?.stack,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    // Add to in-memory storage
    this.errors.unshift(errorLog);

    // Keep only last MAX_ERRORS
    if (this.errors.length > this.MAX_ERRORS) {
      this.errors = this.errors.slice(0, this.MAX_ERRORS);
    }

    // Log to console in development
    if (this.isDevelopmentMode()) {
      console.error('Error logged:', errorLog);
    }

    // TODO: Send to external logging service (e.g., Sentry, LogRocket, etc.)
    // this.sendToExternalService(errorLog);
  }
}
```

### Error Retrieval Methods
```typescript
/**
 * Get recent errors
 * @param count Number of errors to retrieve
 * @returns Array of recent error logs
 */
getRecentErrors(count: number = 10): ErrorLog[] {
  return this.errors.slice(0, count);
}

/**
 * Get all logged errors
 * @returns Array of all error logs
 */
getAllErrors(): ErrorLog[] {
  return [...this.errors];
}

/**
 * Clear all logged errors
 */
clearErrors(): void {
  this.errors = [];
}
```

### Message Extraction
```typescript
/**
 * Extract error message from various error types
 */
private extractMessage(error: any): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error?.message) {
    return error.message;
  }
  return 'An unknown error occurred';
}
```

---

## 🎨 ErrorBoundaryComponent

**File:** `src/app/components/error-boundary/error-boundary.component.ts`  
**Purpose:** UI component for displaying error states and recovery options

### Component Interface
```typescript
@Component({
  selector: 'app-error-boundary',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatExpansionModule
  ],
  templateUrl: './error-boundary.component.html',
  styleUrl: './error-boundary.component.scss'
})
export class ErrorBoundaryComponent {
  hasError = false;
  errorMessage: string | null = null;
  errorStack: string | null = null;
  showDetails = false;
  isDevelopment = !this.isProduction();
}
```

### Error Handling Methods
```typescript
/**
 * Handle an error and display the error boundary
 * @param error The error that occurred
 * @param customMessage Optional custom message to display
 */
handleError(error: any, customMessage?: string): void {
  this.hasError = true;
  this.errorMessage = customMessage || this.extractErrorMessage(error);
  this.errorStack = error?.stack || null;

  // Log the error
  this.errorLogger.logError(error);

  // Show notification
  this.notificationService.error(
    this.errorMessage || 'An unexpected error occurred'
  );
}

/**
 * Clear the error state and return to normal display
 */
clearError(): void {
  this.hasError = false;
  this.errorMessage = null;
  this.errorStack = null;
  this.showDetails = false;
}
```

### Recovery Actions
```typescript
/**
 * Navigate to home page
 */
goHome(): void {
  this.clearError();
  this.router.navigate(['/']);
}

/**
 * Reload the entire application
 */
reloadApp(): void {
  window.location.reload();
}

/**
 * Try to recover by clearing error state
 */
tryRecover(): void {
  this.clearError();
  this.notificationService.info('Error cleared. You can continue using the application.');
}
```

### Template Structure
```html
<div class="error-boundary" *ngIf="hasError">
  <div class="error-container">
    <mat-card class="error-card">
      <!-- Error Icon -->
      <div class="error-icon">
        <mat-icon>error_outline</mat-icon>
      </div>

      <!-- Error Title -->
      <mat-card-header>
        <mat-card-title>Oops! Something went wrong</mat-card-title>
        <mat-card-subtitle>{{ errorMessage }}</mat-card-subtitle>
      </mat-card-header>

      <!-- Error Content -->
      <mat-card-content>
        <p class="error-description">
          We're sorry for the inconvenience. The application encountered an unexpected error.
          Don't worry, your data is safe!
        </p>

        <!-- Suggested Actions -->
        <div class="error-actions">
          <h3>What you can do:</h3>
          <ul>
            <li>
              <mat-icon>refresh</mat-icon>
              Try reloading the page
            </li>
            <li>
              <mat-icon>home</mat-icon>
              Go back to the home page
            </li>
            <li>
              <mat-icon>bug_report</mat-icon>
              Report this issue if it persists
            </li>
          </ul>
        </div>

        <!-- Error Details (Development Mode) -->
        <div class="error-details" *ngIf="isDevelopment">
          <mat-expansion-panel>
            <mat-expansion-panel-header>
              <mat-panel-title>
                <mat-icon>code</mat-icon>
                Technical Details
              </mat-panel-title>
            </mat-expansion-panel-header>
            
            <div class="stack-trace" *ngIf="errorStack">
              <pre>{{ errorStack }}</pre>
            </div>
            
            <div *ngIf="!errorStack">
              <p>No stack trace available</p>
            </div>
          </mat-expansion-panel>
        </div>
      </mat-card-content>

      <!-- Action Buttons -->
      <mat-card-actions align="end">
        <button mat-button (click)="goHome()">
          <mat-icon>home</mat-icon>
          Go Home
        </button>
        <button mat-raised-button color="primary" (click)="reloadApp()">
          <mat-icon>refresh</mat-icon>
          Reload Page
        </button>
      </mat-card-actions>
    </mat-card>
  </div>
</div>

<!-- Normal content slot (when no error) -->
<ng-content *ngIf="!hasError"></ng-content>
```

---

## 🌐 HTTP Error Handling

### Integration with HTTP Interceptor
The HTTP interceptor provides the first line of defense for API errors:

```typescript
// In http.interceptor.ts
catchError((error: HttpErrorResponse) => {
  // Log the error
  errorLogger.logError(error);

  // Show appropriate user notifications
  if (error.status === 0) {
    notificationService.error('Network error. Please check your connection.');
  } else if (error.status === 401) {
    notificationService.warning('Your session has expired. Please sign in again.');
  } else if (error.status >= 500) {
    notificationService.error('Server error. Please try again later.');
  }

  return throwError(() => error);
})
```

### Service-Level Error Handling
```typescript
// Example in QikApiService
interpretScript(request: InterpretScriptRequest): Observable<InterpretScriptResponse> {
  return this.http.post<InterpretScriptResponse>(
    `${this.apiUrl}/interpret`,
    request,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}

private handleError(error: any): Observable<never> {
  let errorMessage = 'An error occurred while communicating with the Qik API';
  
  if (error.error instanceof ErrorEvent) {
    // Client-side error
    errorMessage = `Error: ${error.error.message}`;
  } else {
    // Server-side error
    errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    
    if (error.error && error.error.errorMessage) {
      errorMessage = error.error.errorMessage;
    }
  }
  
  console.error('Qik API Error:', errorMessage);
  return throwError(() => new Error(errorMessage));
}
```

---

## 🎯 Error Handling Patterns

### Component Error Handling
```typescript
// In component
async executeTemplate() {
  try {
    this.isLoading = true;
    const result = await this.qikApiService.interpretScript(request).toPromise();
    // Handle success
  } catch (error) {
    // Error is automatically handled by:
    // 1. HTTP Interceptor (notifications, logging)
    // 2. GlobalErrorHandler (if uncaught)
    
    // Component can add specific handling
    this.errorBoundary.handleError(error, 'Failed to execute template');
  } finally {
    this.isLoading = false;
  }
}
```

### Promise Error Handling
```typescript
// Async/await pattern
async performAsyncOperation() {
  try {
    const result = await this.someAsyncOperation();
    return result;
  } catch (error) {
    // Log and handle locally if needed
    this.errorLogger.logError(error);
    throw error; // Re-throw for global handler
  }
}

// Observable pattern
performObservableOperation() {
  return this.someObservableOperation().pipe(
    catchError(error => {
      // Handle locally if needed
      this.errorLogger.logError(error);
      
      // Show user notification
      this.notificationService.error('Operation failed');
      
      // Return fallback value or re-throw
      return throwError(() => error);
    })
  );
}
```

### Form Error Handling
```typescript
// Reactive form with error handling
onSubmit() {
  if (this.form.invalid) {
    this.notificationService.warning('Please fix form errors before submitting');
    this.markFormGroupTouched(this.form);
    return;
  }

  this.submitForm().subscribe({
    next: (result) => {
      this.notificationService.success('Form submitted successfully');
    },
    error: (error) => {
      // Error automatically handled by interceptor and global handler
      // Add form-specific handling if needed
      this.form.setErrors({ submitError: error.message });
    }
  });
}
```

---

## 🧪 Testing Error Handling

### Testing GlobalErrorHandlerService
```typescript
describe('GlobalErrorHandlerService', () => {
  let service: GlobalErrorHandlerService;
  let notificationService: jasmine.SpyObj<NotificationService>;
  let errorLogger: jasmine.SpyObj<ErrorLoggerService>;

  beforeEach(() => {
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['error', 'warning']);
    const errorLoggerSpy = jasmine.createSpyObj('ErrorLoggerService', ['logError']);

    TestBed.configureTestingModule({
      providers: [
        GlobalErrorHandlerService,
        { provide: NotificationService, useValue: notificationSpy },
        { provide: ErrorLoggerService, useValue: errorLoggerSpy }
      ]
    });

    service = TestBed.inject(GlobalErrorHandlerService);
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    errorLogger = TestBed.inject(ErrorLoggerService) as jasmine.SpyObj<ErrorLoggerService>;
  });

  it('should handle errors and log them', () => {
    const error = new Error('Test error');
    
    service.handleError(error);
    
    expect(errorLogger.logError).toHaveBeenCalledWith(error);
    expect(notificationService.error).toHaveBeenCalledWith('Test error');
  });

  it('should handle chunk load errors with special message', () => {
    const chunkError = new Error('Loading chunk 1 failed');
    
    service.handleError(chunkError);
    
    expect(notificationService.warning).toHaveBeenCalledWith(
      'The application has been updated. Please refresh the page.',
      'Close',
      10000
    );
  });
});
```

### Testing ErrorLoggerService
```typescript
describe('ErrorLoggerService', () => {
  let service: ErrorLoggerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ErrorLoggerService);
  });

  it('should log errors with context information', () => {
    const error = new Error('Test error');
    
    service.logError(error);
    
    const logs = service.getAllErrors();
    expect(logs.length).toBe(1);
    expect(logs[0].message).toBe('Test error');
    expect(logs[0].timestamp).toBeInstanceOf(Date);
    expect(logs[0].url).toBe(window.location.href);
  });

  it('should limit stored errors to MAX_ERRORS', () => {
    // Log more than MAX_ERRORS
    for (let i = 0; i < 60; i++) {
      service.logError(new Error(`Error ${i}`));
    }
    
    const logs = service.getAllErrors();
    expect(logs.length).toBe(50); // MAX_ERRORS limit
  });

  it('should clear all errors when requested', () => {
    service.logError(new Error('Test error'));
    expect(service.getAllErrors().length).toBe(1);
    
    service.clearErrors();
    expect(service.getAllErrors().length).toBe(0);
  });
});
```

### Testing ErrorBoundaryComponent
```typescript
describe('ErrorBoundaryComponent', () => {
  let component: ErrorBoundaryComponent;
  let fixture: ComponentFixture<ErrorBoundaryComponent>;
  let errorLogger: jasmine.SpyObj<ErrorLoggerService>;
  let notificationService: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    const errorLoggerSpy = jasmine.createSpyObj('ErrorLoggerService', ['logError']);
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['error', 'info']);

    TestBed.configureTestingModule({
      imports: [ErrorBoundaryComponent],
      providers: [
        { provide: ErrorLoggerService, useValue: errorLoggerSpy },
        { provide: NotificationService, useValue: notificationSpy }
      ]
    });

    fixture = TestBed.createComponent(ErrorBoundaryComponent);
    component = fixture.componentInstance;
    errorLogger = TestBed.inject(ErrorLoggerService) as jasmine.SpyObj<ErrorLoggerService>;
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
  });

  it('should display error boundary when error occurs', () => {
    const error = new Error('Test error');
    
    component.handleError(error);
    fixture.detectChanges();
    
    expect(component.hasError).toBeTruthy();
    expect(component.errorMessage).toBe('Test error');
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.error-boundary')).toBeTruthy();
    expect(compiled.textContent).toContain('Oops! Something went wrong');
  });

  it('should clear error state when recovery is attempted', () => {
    component.handleError(new Error('Test error'));
    expect(component.hasError).toBeTruthy();
    
    component.tryRecover();
    
    expect(component.hasError).toBeFalsy();
    expect(notificationService.info).toHaveBeenCalled();
  });

  it('should show technical details only in development mode', () => {
    component.isDevelopment = true;
    const error = new Error('Test error');
    error.stack = 'Stack trace here';
    
    component.handleError(error);
    fixture.detectChanges();
    
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.error-details')).toBeTruthy();
  });
});
```

---

## 🚀 Best Practices

### Error Handling Strategy
1. **Fail Gracefully** - Never crash the entire application
2. **User-Friendly Messages** - Convert technical errors to understandable messages
3. **Comprehensive Logging** - Log all errors with context
4. **Recovery Options** - Provide ways for users to recover
5. **Progressive Enhancement** - Degrade gracefully when services fail

### Error Prevention
1. **Input Validation** - Validate all user inputs
2. **Type Safety** - Use TypeScript strictly
3. **Null Checks** - Always check for null/undefined
4. **Async Handling** - Proper promise and observable error handling
5. **Resource Management** - Clean up subscriptions and resources

### Development vs Production
1. **Development** - Show detailed error information
2. **Production** - Show user-friendly messages only
3. **Logging** - Detailed logging in development, minimal in production
4. **External Services** - Send errors to monitoring services in production
5. **Performance** - Minimize error handling overhead in production

### Error Communication
1. **Consistent Messaging** - Standardized error message formats
2. **Contextual Help** - Provide relevant help based on error type
3. **Action Guidance** - Tell users what they can do about errors
4. **Status Indicators** - Show loading, error, and success states clearly
5. **Accessibility** - Ensure error messages are accessible to all users

---

## 🔧 Extension and Integration

### External Logging Services
```typescript
// Integration with Sentry
private sendToExternalService(errorLog: ErrorLog): void {
  if (this.isProduction()) {
    // Sentry.captureException(errorLog);
  }
}

// Integration with LogRocket
private sendToLogRocket(errorLog: ErrorLog): void {
  if (this.isProduction()) {
    // LogRocket.captureException(errorLog);
  }
}
```

### Custom Error Types
```typescript
// Define custom error classes
export class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NetworkError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'NetworkError';
  }
}

// Handle custom errors in global handler
if (error instanceof ValidationError) {
  this.notificationService.warning(`Validation Error: ${error.message}`);
  // Focus on the problematic field
  this.focusField(error.field);
}
```

### Error Analytics
```typescript
// Track error patterns
private trackErrorPattern(error: ErrorLog): void {
  // Send to analytics service
  // analytics.track('error_occurred', {
  //   message: error.message,
  //   url: error.url,
  //   timestamp: error.timestamp
  // });
}
```

---

## 📚 Related Sections

- **[3.1 Service Architecture](./08-service-architecture.md)** - Overall service design
- **[3.3 Phase 7 Services](./10-phase7-services.md)** - Notification service integration
- **[3.4 HTTP Interceptor](./11-http-interceptor.md)** - HTTP error handling
- **[6.2 Unit Testing](./23-unit-testing.md)** - Testing error scenarios
- **[8.5 Debugging Techniques](./35-debugging.md)** - Error debugging strategies

---

**Next:** [4.1 Standalone Components →](./13-standalone-components.md)

---

*Last Updated: October 22, 2025*