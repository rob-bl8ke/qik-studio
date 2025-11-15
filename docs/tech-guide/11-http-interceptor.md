# 3.4 HTTP Interceptor

**Last Updated:** October 22, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

The HTTP Interceptor in Qik Studio provides a centralized layer for processing all HTTP requests and responses. Built using Angular's functional interceptor pattern, it handles authentication, error processing, retry logic, and logging.

**Key Features:**
- **Request Enhancement** - Add headers, authentication tokens, and metadata
- **Response Processing** - Handle errors, timing, and logging
- **Retry Logic** - Automatic retry with exponential backoff
- **Error Coordination** - Integration with notification and logging services
- **Development Support** - Detailed logging and debugging information

---

## 🔧 Implementation

**File:** `src/app/interceptors/http.interceptor.ts`  
**Type:** Functional Interceptor (Angular 18+)  
**Registration:** `app.config.ts` via `withInterceptors([httpInterceptor])`

### Interceptor Function Signature
```typescript
export const httpInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>, 
  next: HttpHandlerFn
) => {
  // Implementation
};
```

### Service Dependencies
```typescript
const notificationService = inject(NotificationService);
const errorLogger = inject(ErrorLoggerService);
```

---

## 📤 Request Processing

### Header Injection
The interceptor automatically adds standard headers to all requests:

```typescript
// Clone request to add headers
let modifiedReq = req;

// Add authentication token if available
const token = getAuthToken();
if (token) {
  modifiedReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
}

// Add custom headers
modifiedReq = modifiedReq.clone({
  setHeaders: {
    'X-App-Version': '1.0.0',
    'X-Request-ID': generateRequestId()
  }
});
```

### Authentication Token Management
```typescript
/**
 * Get authentication token from storage
 * TODO: Implement actual token retrieval from your auth service
 */
function getAuthToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
}
```

### Request ID Generation
```typescript
/**
 * Generate a unique request ID for tracking
 */
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
```

### Development Logging
```typescript
// Log request in development mode
if (isDevelopmentMode()) {
  console.log('HTTP Request:', {
    method: modifiedReq.method,
    url: modifiedReq.url,
    headers: modifiedReq.headers.keys(),
    body: modifiedReq.body
  });
}
```

---

## 🔄 Retry Logic

### Intelligent Retry Strategy
The interceptor implements smart retry logic with exponential backoff:

```typescript
retry({
  count: 2,
  delay: (error, retryCount) => {
    // Only retry on specific error codes
    if (error instanceof HttpErrorResponse) {
      // Retry on server errors (5xx) and specific client errors
      if (error.status >= 500 || error.status === 408 || error.status === 429) {
        const delayMs = Math.min(1000 * Math.pow(2, retryCount - 1), 5000);
        console.log(`Retrying request (attempt ${retryCount}) after ${delayMs}ms`);
        return timer(delayMs);
      }
    }
    // Don't retry, throw the error
    return throwError(() => error);
  }
})
```

### Retry Conditions
- **500-599 (Server Errors)** - Always retry
- **408 (Request Timeout)** - Retry for timeout issues
- **429 (Too Many Requests)** - Retry with backoff
- **Other Errors** - No retry, immediate failure

### Exponential Backoff Algorithm
```typescript
// Retry delay calculation
const delayMs = Math.min(
  1000 * Math.pow(2, retryCount - 1),  // Exponential: 1s, 2s, 4s
  5000                                 // Max 5 seconds
);
```

**Retry Timeline:**
- **First Retry:** 1 second delay
- **Second Retry:** 2 seconds delay
- **Third Attempt:** Would be 4 seconds (but limited to 2 retries)

---

## ❌ Error Handling

### Error Processing Pipeline
```typescript
catchError((error: HttpErrorResponse) => {
  // Log the error
  errorLogger.logError(error);

  // Calculate request duration
  const duration = Date.now() - startTime;

  // Log error in development
  if (isDevelopmentMode()) {
    console.error('HTTP Error:', {
      method: req.method,
      url: req.url,
      status: error.status,
      statusText: error.statusText,
      duration: `${duration}ms`,
      error: error.error
    });
  }

  // Handle different error types
  const errorMessage = getErrorMessage(error);
  
  // Show appropriate notifications
  handleErrorNotifications(error);

  return throwError(() => error);
})
```

### Error Classification and Notifications

#### Network Errors (Status 0)
```typescript
if (error.status === 0) {
  notificationService.error('Network error. Please check your connection.');
}
```

#### Authentication Errors (Status 401)
```typescript
else if (error.status === 401) {
  notificationService.warning('Your session has expired. Please sign in again.');
  // TODO: Redirect to login page
  // router.navigate(['/login']);
}
```

#### Authorization Errors (Status 403)
```typescript
else if (error.status === 403) {
  notificationService.error('You do not have permission to perform this action.');
}
```

#### Not Found Errors (Status 404)
```typescript
else if (error.status === 404) {
  notificationService.warning('The requested resource was not found.');
}
```

#### Server Errors (Status 500+)
```typescript
else if (error.status >= 500) {
  notificationService.error('Server error. Please try again later.');
}
```

#### Rate Limiting (Status 429)
```typescript
else if (error.status === 429) {
  notificationService.warning('Too many requests. Please slow down and try again.');
}
```

#### Generic Errors
```typescript
else {
  notificationService.error(errorMessage || 'An error occurred while processing your request.');
}
```

### Error Message Extraction
```typescript
/**
 * Extract error message from HTTP error response
 */
function getErrorMessage(error: HttpErrorResponse): string {
  if (error.error?.message) {
    return error.error.message;
  }
  
  if (error.error?.error) {
    return error.error.error;
  }
  
  if (typeof error.error === 'string') {
    return error.error;
  }
  
  return error.message || 'An unexpected error occurred';
}
```

---

## 📊 Response Processing

### Timing and Metrics
```typescript
const startTime = Date.now();

return next(modifiedReq).pipe(
  // ... error handling and retry logic ...
  
  finalize(() => {
    const duration = Date.now() - startTime;
    
    if (isDevelopmentMode()) {
      console.log('HTTP Request completed:', {
        method: req.method,
        url: req.url,
        duration: `${duration}ms`
      });
    }

    // TODO: Update loading state
    // This is where you could integrate with a loading service
    // loadingService.hideLoading(requestId);
  })
);
```

### Development Logging
```typescript
if (isDevelopmentMode()) {
  console.log('HTTP Request completed:', {
    method: req.method,
    url: req.url,
    duration: `${duration}ms`
  });
}
```

### Loading State Integration (Future)
```typescript
// TODO: Implement loading service integration
// loadingService.showLoading(requestId);
// ... on finalize ...
// loadingService.hideLoading(requestId);
```

---

## 🔧 Configuration and Registration

### App Configuration
**File:** `src/app/app.config.ts`

```typescript
import { ApplicationConfig, provideZoneChangeDetection, ErrorHandler } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { httpInterceptor } from './interceptors/http.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // ... other providers ...
    provideHttpClient(
      withInterceptors([httpInterceptor])  // Register the interceptor
    ),
    // ... other providers ...
  ]
};
```

### Development Mode Detection
```typescript
/**
 * Check if running in development mode
 */
function isDevelopmentMode(): boolean {
  return typeof window !== 'undefined' && 
         !(window as any).__env?.production;
}
```

---

## 🧪 Testing the Interceptor

### Unit Testing Setup
```typescript
describe('httpInterceptor', () => {
  let httpMock: HttpTestingController;
  let notificationService: jasmine.SpyObj<NotificationService>;
  let errorLogger: jasmine.SpyObj<ErrorLoggerService>;

  beforeEach(() => {
    const notificationSpy = jasmine.createSpyObj('NotificationService', ['error', 'warning']);
    const errorLoggerSpy = jasmine.createSpyObj('ErrorLoggerService', ['logError']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        { provide: NotificationService, useValue: notificationSpy },
        { provide: ErrorLoggerService, useValue: errorLoggerSpy },
        provideHttpClient(withInterceptors([httpInterceptor]))
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
    notificationService = TestBed.inject(NotificationService) as jasmine.SpyObj<NotificationService>;
    errorLogger = TestBed.inject(ErrorLoggerService) as jasmine.SpyObj<ErrorLoggerService>;
  });

  afterEach(() => {
    httpMock.verify();
  });
});
```

### Testing Request Enhancement
```typescript
it('should add custom headers to requests', () => {
  const httpClient = TestBed.inject(HttpClient);
  
  httpClient.get('/api/test').subscribe();
  
  const req = httpMock.expectOne('/api/test');
  
  expect(req.request.headers.get('X-App-Version')).toBe('1.0.0');
  expect(req.request.headers.get('X-Request-ID')).toBeTruthy();
  
  req.flush({ data: 'test' });
});
```

### Testing Authentication Token
```typescript
it('should add authorization header when token exists', () => {
  spyOn(localStorage, 'getItem').and.returnValue('test-token');
  
  const httpClient = TestBed.inject(HttpClient);
  httpClient.get('/api/secure').subscribe();
  
  const req = httpMock.expectOne('/api/secure');
  
  expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
  
  req.flush({ data: 'secure data' });
});
```

### Testing Error Handling
```typescript
it('should handle 401 errors with appropriate notification', () => {
  const httpClient = TestBed.inject(HttpClient);
  
  httpClient.get('/api/test').subscribe({
    next: () => fail('Should have failed'),
    error: (error) => {
      expect(error.status).toBe(401);
    }
  });
  
  const req = httpMock.expectOne('/api/test');
  req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  
  expect(notificationService.warning).toHaveBeenCalledWith(
    'Your session has expired. Please sign in again.'
  );
});
```

### Testing Retry Logic
```typescript
it('should retry server errors with exponential backoff', fakeAsync(() => {
  const httpClient = TestBed.inject(HttpClient);
  let responseReceived = false;
  
  httpClient.get('/api/test').subscribe({
    next: () => responseReceived = true,
    error: () => {} // Ignore final error
  });

  // First request fails with 500
  let req = httpMock.expectOne('/api/test');
  req.flush({ error: 'Server Error' }, { status: 500, statusText: 'Internal Server Error' });
  
  // Wait for first retry delay (1000ms)
  tick(1000);
  
  // Second request (first retry) fails
  req = httpMock.expectOne('/api/test');
  req.flush({ error: 'Server Error' }, { status: 500, statusText: 'Internal Server Error' });
  
  // Wait for second retry delay (2000ms)
  tick(2000);
  
  // Third request (second retry) succeeds
  req = httpMock.expectOne('/api/test');
  req.flush({ data: 'success' });
  
  expect(responseReceived).toBeTruthy();
}));
```

### Testing Network Errors
```typescript
it('should handle network errors appropriately', () => {
  const httpClient = TestBed.inject(HttpClient);
  
  httpClient.get('/api/test').subscribe({
    next: () => fail('Should have failed'),
    error: (error) => {
      expect(error.status).toBe(0);
    }
  });
  
  const req = httpMock.expectOne('/api/test');
  req.error(new ErrorEvent('Network Error'));
  
  expect(notificationService.error).toHaveBeenCalledWith(
    'Network error. Please check your connection.'
  );
});
```

---

## 🚀 Performance Considerations

### Efficient Processing
1. **Minimal Request Cloning** - Only clone when necessary
2. **Lazy Service Injection** - Services injected only when needed
3. **Conditional Logging** - Development logging disabled in production
4. **Smart Retry Logic** - Avoid retrying non-retryable errors
5. **Memory Management** - No memory leaks from observables

### Request Optimization
1. **Header Caching** - Static headers could be cached
2. **Token Validation** - Check token expiry before adding
3. **Request Deduplication** - Could implement for identical requests
4. **Compression Support** - Add Accept-Encoding headers
5. **Cache Headers** - Add appropriate cache control

### Error Handling Efficiency
1. **Error Classification** - Quick error type detection
2. **Notification Throttling** - Prevent duplicate notifications
3. **Logging Batching** - Could batch error logs
4. **Context Preservation** - Maintain error context efficiently
5. **Recovery Strategies** - Graceful degradation patterns

---

## 🔧 Extension Points

### Adding Custom Headers
```typescript
// Add API key for specific endpoints
if (req.url.includes('/api/external/')) {
  modifiedReq = modifiedReq.clone({
    setHeaders: {
      'X-API-Key': environment.externalApiKey
    }
  });
}
```

### Custom Retry Logic
```typescript
// Custom retry for specific endpoints
if (req.url.includes('/api/critical/')) {
  return next(modifiedReq).pipe(
    retry({
      count: 5,  // More retries for critical endpoints
      delay: (error, retryCount) => {
        // Custom delay logic
        return timer(retryCount * 2000);
      }
    })
  );
}
```

### Loading State Integration
```typescript
// Start loading
const loadingId = this.loadingService.startLoading(req.url);

return next(modifiedReq).pipe(
  finalize(() => {
    this.loadingService.stopLoading(loadingId);
  })
);
```

### Request/Response Transformation
```typescript
// Transform request body for specific APIs
if (req.url.includes('/api/legacy/')) {
  const transformedBody = this.transformToLegacyFormat(req.body);
  modifiedReq = req.clone({ body: transformedBody });
}
```

---

## 📚 Best Practices

### Interceptor Design
1. **Single Responsibility** - Each interceptor should have one clear purpose
2. **Order Matters** - Consider interceptor execution order
3. **Error Propagation** - Always re-throw errors after processing
4. **State Immutability** - Never modify original request objects
5. **Service Integration** - Proper dependency injection patterns

### Error Handling
1. **User-Friendly Messages** - Convert technical errors to user messages
2. **Consistent Notifications** - Standardized notification patterns
3. **Logging Strategy** - Comprehensive error logging
4. **Recovery Mechanisms** - Provide ways to recover from errors
5. **Context Preservation** - Maintain error context for debugging

### Performance
1. **Minimal Processing** - Keep interceptor logic lightweight
2. **Conditional Execution** - Skip unnecessary processing
3. **Memory Management** - Proper cleanup of subscriptions
4. **Caching Strategy** - Cache static data appropriately
5. **Monitoring Integration** - Add performance metrics

---

## 📚 Related Sections

- **[3.1 Service Architecture](./08-service-architecture.md)** - Overall service design
- **[3.3 Phase 7 Services](./10-phase7-services.md)** - Notification and Error Logger services
- **[3.5 Error Handling](./12-error-handling.md)** - Global error handling strategy
- **[8.5 Debugging Techniques](./35-debugging.md)** - Debugging HTTP issues
- **[9.1 Common Issues](./36-common-issues.md)** - HTTP-related troubleshooting

---

**Next:** [3.5 Error Handling →](./12-error-handling.md)

---

*Last Updated: October 22, 2025*