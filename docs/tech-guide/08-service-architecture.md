# 3.1 Service Architecture

**Last Updated:** October 21, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

The service architecture in Qik Studio follows Angular's dependency injection pattern with a clear separation of concerns. Services are organized into logical layers, each responsible for specific aspects of the application functionality.

**Service Categories:**
- **Core Services** - Template and API communication
- **Phase 7 Services** - Settings, theme, notification, and error handling
- **Infrastructure** - HTTP interceptors and global error handlers
- **Data Layer** - Local storage and state management

---

## 🎯 Service Hierarchy

### Service Dependency Graph
```
AppComponent
├── ThemeService
├── NotificationService (via GlobalErrorHandler)
└── ErrorLoggerService (via GlobalErrorHandler)

TemplateEditorComponent / TemplateListComponent
├── TemplateService
├── QikApiService
└── Router

SettingsDialogComponent
├── SettingsService
├── ThemeService
└── NotificationService

HTTP Layer
├── httpInterceptor
│   ├── NotificationService
│   └── ErrorLoggerService
└── GlobalErrorHandlerService
    ├── ErrorLoggerService
    ├── NotificationService
    └── Router
```

### Service Registration
All services use Angular's `providedIn: 'root'` pattern for singleton behavior:

```typescript
@Injectable({
  providedIn: 'root'
})
export class ServiceName {
  // Service implementation
}
```

---

## 📊 Core Services Layer

### TemplateService
**Purpose:** Template CRUD operations and execution history management  
**Responsibilities:**
- Template creation, updating, deletion
- Template import/export functionality
- Execution history tracking
- Local storage persistence
- State management via BehaviorSubjects

**Key Methods:**
```typescript
// Template Operations
createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'modifiedAt'>): Template
updateTemplate(id: string, updates: Partial<Template>): Template | null
deleteTemplate(id: string): boolean
duplicateTemplate(id: string): Template | null

// Execution Operations
saveExecution(execution: Omit<TemplateExecution, 'id' | 'timestamp'>): TemplateExecution
getExecutions(): TemplateExecution[]
getTemplateExecutions(templateId: string): TemplateExecution[]

// Data Management
exportTemplate(id: string): string | null
importTemplate(json: string): Template | null
```

**State Management:**
```typescript
private templatesSubject = new BehaviorSubject<Template[]>([]);
private executionsSubject = new BehaviorSubject<TemplateExecution[]>([]);

public templates$: Observable<Template[]> = this.templatesSubject.asObservable();
public executions$: Observable<TemplateExecution[]> = this.executionsSubject.asObservable();
```

### QikApiService
**Purpose:** Communication with Qik API backend  
**Responsibilities:**
- Script execution and interpretation
- Widget metadata extraction
- Function documentation retrieval
- API health checking
- HTTP error handling

**Key Methods:**
```typescript
// Primary API Operations
interpretScript(request: InterpretScriptRequest): Observable<InterpretScriptResponse>
extractWidgets(request: ExtractWidgetsRequest): Observable<ExtractWidgetsResponse>
evaluateExpression(request: EvaluateExpressionRequest): Observable<EvaluateExpressionResponse>

// Metadata Operations
getFunctions(): Observable<QikFunction[]>
healthCheck(): Observable<HealthCheckResponse>
```

**API Interfaces:**
```typescript
export interface InterpretScriptRequest {
  script: string;
  variables?: { [key: string]: string };
}

export interface InterpretScriptResponse {
  values: { [key: string]: string };
  symbols: string[];
  inputSymbols: string[];
  success: boolean;
  errorMessage: string | null;
}

export interface WidgetMetadata {
  variableName: string;
  title: string;
  type: string;
  defaultValue: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
}
```

---

## 🎨 Phase 7 Services Layer

### SettingsService
**Purpose:** Application settings and data management  
**Responsibilities:**
- Settings persistence and retrieval
- Data export/import operations
- Settings validation and defaults
- Cross-service settings coordination

**Key Methods:**
```typescript
// Settings Operations
getSettings(): Observable<AppSettings>
updateSettings(updates: Partial<AppSettings>): void
resetSettings(): void

// Data Management
exportAllData(): ExportData
importAllData(data: ExportData): boolean
clearAllData(): void
```

### ThemeService
**Purpose:** Application theme management  
**Responsibilities:**
- Theme switching (light/dark/auto)
- System preference detection
- CSS class management
- Theme persistence via settings

**Key Methods:**
```typescript
// Theme Management
initializeTheme(): void
setTheme(theme: 'light' | 'dark' | 'auto'): void
getCurrentTheme(): 'light' | 'dark' | 'auto'
isDarkMode(): boolean
toggleTheme(): void

// System Integration
getSystemPreference(): boolean
private watchSystemPreference(): void
```

### NotificationService
**Purpose:** User notification management  
**Responsibilities:**
- Toast/snackbar notifications
- Success/error/warning messaging
- Notification queuing and display
- User feedback coordination

**Key Methods:**
```typescript
// Notification Operations
success(message: string, duration?: number): void
error(message: string, duration?: number): void
warning(message: string, duration?: number): void
info(message: string, duration?: number): void

// Advanced Operations
showAction(message: string, action: string, callback: () => void): void
clearAll(): void
```

### ErrorLoggerService
**Purpose:** Centralized error logging  
**Responsibilities:**
- Error collection and formatting
- Console logging with context
- Error categorization
- Development debugging support

**Key Methods:**
```typescript
// Logging Operations
logError(error: any, context?: string): void
logWarning(message: string, context?: string): void
logInfo(message: string, context?: string): void

// Specialized Logging
logHttpError(error: HttpErrorResponse, context?: string): void
logComponentError(error: any, componentName: string): void
```

---

## 🔧 Infrastructure Services Layer

### httpInterceptor (Functional Interceptor)
**Purpose:** HTTP request/response processing  
**Responsibilities:**
- Request header injection
- Authentication token management
- Retry logic for failed requests
- Error notification coordination
- Request/response logging

**Key Features:**
```typescript
// Request Processing
- Authentication token injection
- Custom header addition (X-App-Version, X-Request-ID)
- Request logging in development mode

// Error Handling
- Automatic retry with exponential backoff
- Error categorization and user notifications
- Development logging and debugging

// Response Processing
- Response timing measurement
- Loading state management hooks
- Error logging integration
```

**Retry Logic:**
```typescript
retry({
  count: 2,
  delay: (error, retryCount) => {
    if (error instanceof HttpErrorResponse) {
      // Retry on server errors (5xx) and specific client errors
      if (error.status >= 500 || error.status === 408 || error.status === 429) {
        const delayMs = Math.min(1000 * Math.pow(2, retryCount - 1), 5000);
        return timer(delayMs);
      }
    }
    return throwError(() => error);
  }
})
```

### GlobalErrorHandlerService
**Purpose:** Application-wide error handling  
**Responsibilities:**
- Unhandled error capture
- Error logging coordination
- User notification on critical errors
- Development error display

**Implementation:**
```typescript
@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  constructor(
    private errorLogger: ErrorLoggerService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  handleError(error: any): void {
    // Log the error
    this.errorLogger.logError(error, 'GlobalErrorHandler');

    // Show user notification for unhandled errors
    if (this.shouldNotifyUser(error)) {
      this.notificationService.error(
        'An unexpected error occurred. Please try again.'
      );
    }

    // Navigate to error boundary on critical errors
    if (this.isCriticalError(error)) {
      this.router.navigate(['/error']);
    }
  }
}
```

---

## 📁 Data Management Architecture

### Local Storage Strategy
Services use a consistent approach to local storage:

```typescript
// Storage Keys Pattern
private readonly STORAGE_KEY = 'qik-studio.feature-name';

// Save Operation
private save(data: DataType[]): void {
  try {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    this.dataSubject.next(data);
  } catch (error) {
    console.error('Failed to save data:', error);
  }
}

// Load Operation
private loadFromStorage(): void {
  try {
    const json = localStorage.getItem(this.STORAGE_KEY);
    if (json) {
      const data = JSON.parse(json) as DataType[];
      // Handle date deserialization
      data.forEach(item => {
        if (item.createdAt) {
          item.createdAt = new Date(item.createdAt);
        }
      });
      this.dataSubject.next(data);
    }
  } catch (error) {
    console.error('Failed to load from storage:', error);
  }
}
```

### Reactive State Pattern
Services expose data through observables:

```typescript
// Private BehaviorSubject for internal state
private dataSubject = new BehaviorSubject<DataType[]>([]);

// Public Observable for components
public data$: Observable<DataType[]> = this.dataSubject.asObservable();

// Synchronous getter for immediate access
public getData(): DataType[] {
  return this.dataSubject.value;
}
```

---

## 🔄 Service Communication Patterns

### Direct Injection
Most common pattern - inject service directly into components:

```typescript
@Component({...})
export class MyComponent {
  constructor(
    private templateService: TemplateService,
    private notificationService: NotificationService
  ) {}
}
```

### Cross-Service Communication
Services communicate through shared observables:

```typescript
// SettingsService updates theme
updateSettings(updates: Partial<AppSettings>): void {
  // Settings change triggers theme update
  if (updates.theme) {
    this.themeService.setTheme(updates.theme);
  }
}

// ThemeService listens to settings changes
initializeTheme(): void {
  this.settingsService.getSettings().subscribe(settings => {
    this.setTheme(settings.theme);
  });
}
```

### Event-Driven Communication
Services use observables for event notifications:

```typescript
// ErrorLoggerService publishes errors
private errorSubject = new Subject<ErrorEvent>();
public errors$ = this.errorSubject.asObservable();

// NotificationService subscribes to errors
constructor(errorLogger: ErrorLoggerService) {
  errorLogger.errors$.subscribe(errorEvent => {
    this.error(errorEvent.message);
  });
}
```

---

## 🧪 Testing Services

### Service Testing Pattern
```typescript
describe('TemplateService', () => {
  let service: TemplateService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TemplateService);
    
    // Clear localStorage for clean tests
    localStorage.clear();
  });

  it('should create template with generated ID', () => {
    const templateData = {
      name: 'Test Template',
      script: 'test script',
      description: 'Test description',
      tags: ['test']
    };

    const created = service.createTemplate(templateData);
    
    expect(created.id).toBeTruthy();
    expect(created.name).toBe(templateData.name);
    expect(created.createdAt).toBeInstanceOf(Date);
  });

  it('should persist templates to localStorage', () => {
    service.createTemplate({ name: 'Test', script: '', tags: [] });
    
    const stored = localStorage.getItem('qik-studio.templates');
    expect(stored).toBeTruthy();
    
    const templates = JSON.parse(stored!);
    expect(templates.length).toBe(1);
    expect(templates[0].name).toBe('Test');
  });
});
```

### API Service Testing
```typescript
describe('QikApiService', () => {
  let service: QikApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(QikApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should interpret script successfully', () => {
    const mockResponse: InterpretScriptResponse = {
      values: { result: 'test output' },
      symbols: ['result'],
      inputSymbols: [],
      success: true,
      errorMessage: null
    };

    service.interpretScript({ script: 'test script' }).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(req => 
      req.url.includes('/interpret') && req.method === 'POST'
    );
    req.flush(mockResponse);
  });

  afterEach(() => {
    httpMock.verify();
  });
});
```

### Service Integration Testing
```typescript
describe('Service Integration', () => {
  it('should coordinate theme changes across services', () => {
    const settingsService = TestBed.inject(SettingsService);
    const themeService = TestBed.inject(ThemeService);
    
    spyOn(themeService, 'setTheme');
    
    settingsService.updateSettings({ theme: 'dark' });
    
    expect(themeService.setTheme).toHaveBeenCalledWith('dark');
  });
});
```

---

## 🚀 Performance Considerations

### Service Optimization
1. **Singleton Pattern** - All services use `providedIn: 'root'` for single instances
2. **BehaviorSubject Caching** - Cached state prevents unnecessary API calls
3. **Local Storage Persistence** - Reduces initial load times
4. **Lazy Service Loading** - Services loaded only when needed
5. **Memory Management** - Proper subscription cleanup in components

### HTTP Optimization
1. **Request Retry Logic** - Reduces user-perceived failures
2. **Error Caching** - Prevents duplicate error notifications
3. **Request Deduplication** - Could be implemented for identical requests
4. **Response Caching** - Consider for function documentation
5. **Connection Pooling** - Browser handles automatically

### Data Management
1. **Batch Updates** - Group related operations
2. **Incremental Loading** - For large datasets
3. **Compression** - For large export files
4. **Selective Persistence** - Only save changed data
5. **Background Sync** - Could implement for offline support

---

## 📚 Best Practices

### Service Design
1. **Single Responsibility** - Each service has one clear purpose
2. **Interface Segregation** - Services expose only necessary methods
3. **Dependency Injection** - Proper DI for testability
4. **Error Boundaries** - Services handle their own errors
5. **State Encapsulation** - Private state with public observables

### Error Handling
1. **Centralized Logging** - All errors go through ErrorLoggerService
2. **User-Friendly Messages** - Technical errors converted to user messages
3. **Graceful Degradation** - Services continue working when possible
4. **Development Support** - Detailed logging in development mode
5. **Error Recovery** - Automatic retries and fallback strategies

### Testing Strategy
1. **Unit Testing** - Each service tested in isolation
2. **Integration Testing** - Service interactions tested
3. **Mock Services** - Use spies and mocks for dependencies
4. **State Testing** - Verify state changes and persistence
5. **Error Testing** - Test error conditions and recovery

---

## 📚 Related Sections

- **[3.2 Core Services](./09-core-services.md)** - Detailed TemplateService and QikApiService
- **[3.3 Phase 7 Services](./10-phase7-services.md)** - Settings, Theme, Notification services
- **[3.4 HTTP Interceptor](./11-http-interceptor.md)** - Detailed interceptor implementation
- **[3.5 Error Handling](./12-error-handling.md)** - Global error handling strategy
- **[4.4 Dependency Injection](./16-dependency-injection.md)** - DI patterns and providers

---

**Next:** [3.2 Core Services →](./09-core-services.md)

---

*Last Updated: October 21, 2025*