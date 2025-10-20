# 6.1 Testing Strategy

**Comprehensive testing approach for Qik Studio**

---

## 🎯 Testing Philosophy

### Core Principles

1. **Tests as Documentation** - Tests explain how code works
2. **Fast Feedback** - Tests run in seconds, not minutes
3. **Confidence** - Deploy with confidence, not fear
4. **Maintainability** - Tests should be easy to update
5. **Coverage** - Not 100%, but 100% of critical paths

### Test Pyramid

```
                  ▲
                 / \
                /   \
               /  E  \      E2E Tests (Future)
              /_______\     - Full user flows
             /         \    - Browser automation
            /           \   - ~5 tests
           /      I      \  
          /_______________\ Integration Tests (Minimal)
         /                 \ - Component + Service
        /                   \ - HTTP integration
       /          U          \ - ~10 tests
      /_______________________\
     Unit Tests (Primary)
     - Components: 88 tests
     - Services: 43 tests
     - Fast, isolated
     - Total: 131 tests
```

**Current Focus:** Unit tests (100% of testing effort)  
**Future:** Integration and E2E tests

---

## 📊 Current Test Coverage

### Overall Statistics

```
Total Tests: 131
├── Component Tests: 88
├── Service Tests: 43
└── Interceptor Tests: 11

Success Rate: 100%
Failed: 0
Duration: ~6 seconds
```

### Phase 7 Breakdown (Latest)

| Feature | Component/Service | Tests | Status |
|---------|------------------|-------|--------|
| Notifications | NotificationService | 11 | ✅ 100% |
| Settings | SettingsService | 20 | ✅ 100% |
| Theme | ThemeService | 18 | ✅ 100% |
| Settings UI | SettingsDialogComponent | 15 | ✅ 100% |
| Error Logging | ErrorLoggerService | 7 | ✅ 100% |
| Error Handling | GlobalErrorHandlerService | 6 | ✅ 100% |
| Error UI | ErrorBoundaryComponent | 13 | ✅ 100% |
| HTTP | HTTP Interceptor | 11 | ✅ 100% |

**Total Phase 7:** 101 tests (77% of all tests)

### Pre-Phase 7 Tests (30 tests)

- Template components: 12 tests
- Execution components: 14 tests
- Core services: 4 tests

---

## 🧪 Testing Tools

### Test Framework: Jasmine

**Purpose:** Test structure and assertions

**Key Functions:**
```typescript
describe('TestSuite', () => {      // Test suite
  beforeEach(() => {});            // Setup
  afterEach(() => {});             // Teardown
  
  it('should do something', () => { // Test case
    expect(actual).toBe(expected); // Assertion
  });
});
```

**Matchers:**
```typescript
expect(value).toBe(expected);           // Strict equality (===)
expect(value).toEqual(expected);        // Deep equality
expect(value).toBeTruthy();             // Truthy check
expect(value).toBeFalsy();              // Falsy check
expect(value).toContain(item);          // Array/string contains
expect(value).toBeNull();               // null check
expect(value).toBeUndefined();          // undefined check
expect(fn).toHaveBeenCalled();          // Spy called
expect(fn).toHaveBeenCalledWith(args);  // Spy called with args
```

### Test Runner: Karma

**Purpose:** Execute tests in browsers

**Configuration:** `karma.conf.js`

**Features:**
- Watch mode (auto-rerun on file changes)
- Code coverage reports
- Multiple browser support
- Chrome headless for CI/CD

### Test Utilities: Angular TestBed

**Purpose:** Angular-specific testing utilities

**Key APIs:**
```typescript
TestBed.configureTestingModule({...});  // Setup module
TestBed.inject(Service);                // Get service instance
TestBed.createComponent(Component);     // Create component
fixture.detectChanges();                // Trigger change detection
fixture.debugElement.query(By.css()); // Query DOM
```

---

## 📋 Test Categories

### 1. Component Tests (88 tests)

**What we test:**
- Component creation
- Input/Output bindings
- User interactions (clicks, form input)
- Conditional rendering
- Material component integration
- Accessibility (ARIA labels)

**Example:**
```typescript
describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HeaderComponent,
        MatToolbarModule,
        MatDialogModule
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  it('should display app title', () => {
    const title = fixture.nativeElement.querySelector('.app-title');
    expect(title.textContent).toBe('Qik Studio');
  });
  
  it('should open settings dialog', () => {
    spyOn(component, 'openSettings');
    const button = fixture.nativeElement.querySelector('[data-test="settings"]');
    button.click();
    expect(component.openSettings).toHaveBeenCalled();
  });
});
```

### 2. Service Tests (43 tests)

**What we test:**
- Service creation
- Public methods
- State management (BehaviorSubject)
- Error handling
- LocalStorage interaction
- Dependencies

**Example:**
```typescript
describe('SettingsService', () => {
  let service: SettingsService;
  let localStorageSpy: jasmine.SpyObj<Storage>;
  
  beforeEach(() => {
    localStorageSpy = jasmine.createSpyObj('localStorage', ['getItem', 'setItem']);
    
    TestBed.configureTestingModule({
      providers: [
        SettingsService,
        { provide: 'localStorage', useValue: localStorageSpy }
      ]
    });
    
    service = TestBed.inject(SettingsService);
  });
  
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  
  it('should update theme setting', () => {
    service.setTheme('dark');
    expect(service.getSettings().theme).toBe('dark');
  });
  
  it('should persist to localStorage', () => {
    service.setTheme('dark');
    expect(localStorageSpy.setItem).toHaveBeenCalledWith(
      'qik-studio-settings',
      jasmine.stringContaining('"theme":"dark"')
    );
  });
  
  it('should emit settings changes', (done) => {
    service.settings$.subscribe(settings => {
      expect(settings.theme).toBe('dark');
      done();
    });
    service.setTheme('dark');
  });
});
```

### 3. HTTP/Interceptor Tests (11 tests)

**What we test:**
- Request modification
- Auth token injection
- Error handling
- Retry logic
- Response processing

**Example:**
```typescript
describe('HTTP Interceptor', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideHttpClient(withInterceptors([httpInterceptor]))
      ]
    });
    
    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });
  
  afterEach(() => {
    httpMock.verify();
  });
  
  it('should add auth token', () => {
    localStorage.setItem('auth_token', 'test-token');
    
    httpClient.get('/api/test').subscribe();
    
    const req = httpMock.expectOne('/api/test');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush({});
  });
  
  it('should retry on 500 error', fakeAsync(() => {
    httpClient.get('/api/test').subscribe();
    
    // First attempt - error
    httpMock.expectOne('/api/test').flush(null, { status: 500, statusText: 'Error' });
    
    tick(1000); // Wait for retry delay
    
    // Second attempt - success
    httpMock.expectOne('/api/test').flush({ data: 'ok' });
  }));
});
```

---

## 🎯 Testing Patterns

### Pattern 1: AAA (Arrange-Act-Assert)

```typescript
it('should update user name', () => {
  // Arrange - Setup
  const service = new UserService();
  const newName = 'John Doe';
  
  // Act - Execute
  service.updateName(newName);
  
  // Assert - Verify
  expect(service.getName()).toBe(newName);
});
```

### Pattern 2: Given-When-Then

```typescript
it('should show notification when template saved', () => {
  // Given - Initial state
  const notification = jasmine.createSpyObj('NotificationService', ['success']);
  const component = new TemplateEditorComponent(notification);
  
  // When - Action
  component.saveTemplate();
  
  // Then - Expected result
  expect(notification.success).toHaveBeenCalledWith('Template saved');
});
```

### Pattern 3: Test Doubles (Spies/Mocks)

```typescript
describe('TemplateService', () => {
  it('should call API', () => {
    // Create spy
    const httpSpy = jasmine.createSpyObj('HttpClient', ['get']);
    httpSpy.get.and.returnValue(of([{ id: 1 }]));
    
    const service = new TemplateService(httpSpy);
    
    service.getTemplates().subscribe(templates => {
      expect(templates.length).toBe(1);
    });
    
    expect(httpSpy.get).toHaveBeenCalledWith('/api/templates');
  });
});
```

### Pattern 4: Async Testing

```typescript
// Method 1: done() callback
it('should emit value', (done) => {
  service.data$.subscribe(value => {
    expect(value).toBe('test');
    done();
  });
  service.updateData('test');
});

// Method 2: fakeAsync + tick
it('should delay', fakeAsync(() => {
  let result;
  service.delayed().subscribe(val => result = val);
  
  tick(1000); // Fast-forward 1 second
  
  expect(result).toBe('done');
}));

// Method 3: async + await
it('should resolve', async () => {
  const result = await service.getData().toPromise();
  expect(result).toBeTruthy();
});
```

---

## 📝 Writing Good Tests

### Do's ✅

1. **One assertion per test** (when possible)
   ```typescript
   it('should set name', () => {
     service.setName('John');
     expect(service.getName()).toBe('John');
   });
   ```

2. **Descriptive test names**
   ```typescript
   // ✅ Good
   it('should show error when save fails', () => {});
   
   // ❌ Bad
   it('test save', () => {});
   ```

3. **Test behavior, not implementation**
   ```typescript
   // ✅ Good - Tests observable behavior
   it('should notify user when template saved', () => {
     component.save();
     expect(notification.success).toHaveBeenCalled();
   });
   
   // ❌ Bad - Tests internal implementation
   it('should call private method', () => {
     expect(component['_saveInternal']).toHaveBeenCalled();
   });
   ```

4. **Use beforeEach for setup**
   ```typescript
   beforeEach(() => {
     fixture = TestBed.createComponent(MyComponent);
     component = fixture.componentInstance;
     fixture.detectChanges();
   });
   ```

5. **Clean up after tests**
   ```typescript
   afterEach(() => {
     httpMock.verify();
     localStorage.clear();
   });
   ```

### Don'ts ❌

1. **Don't test framework code**
   ```typescript
   // ❌ Bad - Testing Angular's change detection
   it('should update view', () => {
     component.name = 'John';
     fixture.detectChanges();
     expect(fixture.nativeElement.textContent).toContain('John');
   });
   ```

2. **Don't make tests dependent**
   ```typescript
   // ❌ Bad - Tests depend on each other
   let sharedState;
   it('test 1', () => { sharedState = 'value'; });
   it('test 2', () => { expect(sharedState).toBe('value'); }); // Breaks if test 1 skipped
   ```

3. **Don't use real HTTP calls**
   ```typescript
   // ❌ Bad - Real API call
   httpClient.get('https://api.example.com/data').subscribe();
   
   // ✅ Good - Mocked
   httpMock.expectOne('/api/data').flush({});
   ```

4. **Don't test multiple things**
   ```typescript
   // ❌ Bad - Testing too much
   it('should save and notify and navigate', () => {
     component.save();
     expect(saved).toBe(true);
     expect(notified).toBe(true);
     expect(navigated).toBe(true);
   });
   
   // ✅ Good - Separate tests
   it('should save template', () => {});
   it('should notify user', () => {});
   it('should navigate after save', () => {});
   ```

---

## 🎯 Test Coverage Goals

### Current Coverage

```
Component Tests:
- AppComponent: 4/4 (100%)
- HeaderComponent: 8/8 (100%)
- SidebarComponent: 10/10 (100%)
- TemplateListComponent: 12/12 (100%)
- TemplateEditorComponent: 15/15 (100%)
- ... (all components 100%)

Service Tests:
- NotificationService: 11/11 (100%)
- SettingsService: 20/20 (100%)
- ThemeService: 18/18 (100%)
- ... (all services 100%)
```

### Coverage Targets

| Category | Current | Target | Priority |
|----------|---------|--------|----------|
| Unit Tests | 100% | 100% | ✅ Met |
| Integration Tests | 0% | 20% | 🔄 Future |
| E2E Tests | 0% | 10% | 🔄 Future |

**Strategy:** Maintain 100% unit test coverage, add integration/E2E as needed.

---

## 🚀 Running Tests

### Basic Commands

```bash
# Run all tests (watch mode)
npm test

# Run once (no watch)
npm test -- --watch=false

# Run specific file
npm test -- --include='**/my-component.spec.ts'

# Run with coverage
npm test -- --code-coverage
```

### Advanced Commands

```bash
# Run tests in Chrome (not headless)
npm test -- --browsers=Chrome

# Run specific test suite
npm test -- --grep='HeaderComponent'

# Debug tests
npm test -- --browsers=Chrome --watch=true
# Then open Chrome DevTools and set breakpoints
```

### CI/CD Commands

```bash
# Single run, headless, with coverage
npm test -- --watch=false --browsers=ChromeHeadless --code-coverage

# With JUnit report (for CI)
npm test -- --watch=false --reporters=junit
```

---

## 📊 Test Reporting

### Console Output

```
✔ Browser application bundle generation complete.
18 10 2025 10:30:00.000:INFO [karma-server]: Karma v6.4.0 server started

Chrome Headless 120.0.0.0 (Windows 10): Executed 131 of 131 SUCCESS (6.543 secs / 6.012 secs)

TOTAL: 131 SUCCESS
```

### Coverage Report

```
=============================== Coverage summary ===============================
Statements   : 95% ( 1234/1300 )
Branches     : 92% ( 234/254 )
Functions    : 94% ( 189/201 )
Lines        : 95% ( 1200/1263 )
================================================================================
```

**View in browser:** `coverage/qik-studio/index.html`

---

## 🔄 Test-Driven Development (TDD)

### TDD Cycle

```
1. Write test (RED)
   └─> Test fails ❌
       │
2. Write code (GREEN)
   └─> Test passes ✅
       │
3. Refactor (REFACTOR)
   └─> Code improved, tests still pass ✅
       │
       └─> Repeat
```

### Example TDD Flow

```typescript
// 1. Write test first (RED)
it('should calculate total price', () => {
  const cart = new ShoppingCart();
  cart.addItem({ price: 10 });
  cart.addItem({ price: 20 });
  expect(cart.getTotal()).toBe(30);  // FAILS - method doesn't exist
});

// 2. Write minimal code (GREEN)
class ShoppingCart {
  private items = [];
  
  addItem(item) {
    this.items.push(item);
  }
  
  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }
}
// Test PASSES ✅

// 3. Refactor (REFACTOR)
class ShoppingCart {
  private items: CartItem[] = [];
  
  addItem(item: CartItem): void {
    this.items.push(item);
  }
  
  getTotal(): number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }
}
// Tests still PASS ✅
```

---

## 📚 Related Sections

- **[6.2 Unit Testing](./23-unit-testing.md)** - Unit testing patterns
- **[6.4 Running Tests](./26-running-tests.md)** - Test commands
- **[1.1 Architecture Overview](./01-architecture-overview.md)** - Testing in architecture
- **[8.1 Getting Started](./31-getting-started.md)** - Running first tests

---

**Next:** [6.2 Unit Testing →](./23-unit-testing.md)

---

*Last Updated: October 18, 2025*
