# 3.2 Core Services

**Last Updated:** October 21, 2025  
**Angular Version:** 18.2.21 (Standalone Components)

---

## 🏗️ Overview

Core services form the backbone of Qik Studio's functionality, handling template management and API communication. These services are responsible for the primary business logic and data operations that drive the application.

**Services in this section:**
- **TemplateService** - Template CRUD operations and execution history
- **QikApiService** - Communication with the Qik API backend

---

## 📄 TemplateService

**File:** `src/app/services/template.service.ts`  
**Injectable:** `providedIn: 'root'` (Singleton)  
**Purpose:** Complete template lifecycle management with local persistence

### Core Responsibilities
- **Template Management** - Create, read, update, delete templates
- **Execution History** - Track and store template execution records
- **Data Persistence** - Local storage integration for offline capability
- **State Management** - Reactive data streams for real-time UI updates
- **Import/Export** - Template sharing and backup functionality

### Storage Architecture
```typescript
// Storage Keys
private readonly STORAGE_KEY_TEMPLATES = 'qik-studio.templates';
private readonly STORAGE_KEY_EXECUTIONS = 'qik-studio.executions';

// Reactive State
private templatesSubject = new BehaviorSubject<Template[]>([]);
private executionsSubject = new BehaviorSubject<TemplateExecution[]>([]);

// Public Observables
public templates$: Observable<Template[]> = this.templatesSubject.asObservable();
public executions$: Observable<TemplateExecution[]> = this.executionsSubject.asObservable();
```

### Template Operations

#### `createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'modifiedAt'>): Template`
Creates a new template with auto-generated ID and timestamps.

```typescript
createTemplate(template: Omit<Template, 'id' | 'createdAt' | 'modifiedAt'>): Template {
  const newTemplate: Template = {
    ...template,
    id: this.generateId(),
    createdAt: new Date(),
    modifiedAt: new Date()
  };

  const templates = [...this.templatesSubject.value, newTemplate];
  this.saveTemplates(templates);
  return newTemplate;
}
```

**Usage Example:**
```typescript
const template = this.templateService.createTemplate({
  name: 'My New Template',
  description: 'Template description',
  script: '[title="Name"] @name => "John Doe";',
  tags: ['example', 'demo']
});
```

#### `updateTemplate(id: string, updates: Partial<Template>): Template | null`
Updates an existing template with modified timestamp.

```typescript
updateTemplate(id: string, updates: Partial<Omit<Template, 'id' | 'createdAt'>>): Template | null {
  const templates = this.templatesSubject.value;
  const index = templates.findIndex(t => t.id === id);
  
  if (index === -1) return null;

  const updatedTemplate: Template = {
    ...templates[index],
    ...updates,
    modifiedAt: new Date()
  };

  const newTemplates = [...templates];
  newTemplates[index] = updatedTemplate;
  this.saveTemplates(newTemplates);
  
  return updatedTemplate;
}
```

**Usage Example:**
```typescript
const updated = this.templateService.updateTemplate('template-id', {
  name: 'Updated Template Name',
  script: 'Updated script content',
  tags: ['updated', 'modified']
});
```

#### `deleteTemplate(id: string): boolean`
Removes a template from storage and state.

```typescript
deleteTemplate(id: string): boolean {
  const templates = this.templatesSubject.value;
  const filteredTemplates = templates.filter(t => t.id !== id);
  
  if (filteredTemplates.length === templates.length) {
    return false; // Template not found
  }

  this.saveTemplates(filteredTemplates);
  return true;
}
```

#### `duplicateTemplate(id: string): Template | null`
Creates a copy of an existing template with new ID and timestamps.

```typescript
duplicateTemplate(id: string): Template | null {
  const original = this.getTemplate(id);
  if (!original) return null;

  const duplicate: Template = {
    ...original,
    id: this.generateId(),
    name: `${original.name} (Copy)`,
    createdAt: new Date(),
    modifiedAt: new Date(),
    lastUsedAt: undefined
  };

  const templates = [...this.templatesSubject.value, duplicate];
  this.saveTemplates(templates);
  return duplicate;
}
```

### Query Operations

#### `getTemplates(): Template[]`
Returns current template array synchronously.

#### `getTemplate(id: string): Template | undefined`
Retrieves a single template by ID.

#### `markTemplateAsUsed(id: string): void`
Updates the `lastUsedAt` timestamp when a template is executed.

```typescript
markTemplateAsUsed(id: string): void {
  this.updateTemplate(id, { lastUsedAt: new Date() });
}
```

### Import/Export Operations

#### `exportTemplate(id: string): string | null`
Exports a template as JSON with version metadata.

```typescript
exportTemplate(id: string): string | null {
  const template = this.getTemplate(id);
  if (!template) return null;

  const exportData = {
    version: '1.0',
    template: template
  };

  return JSON.stringify(exportData, null, 2);
}
```

**Export Format:**
```json
{
  "version": "1.0",
  "template": {
    "id": "template-id",
    "name": "Template Name",
    "description": "Template description",
    "script": "[title=\"Name\"] @name => \"John Doe\";",
    "tags": ["example"],
    "createdAt": "2025-10-21T10:00:00.000Z",
    "modifiedAt": "2025-10-21T10:30:00.000Z"
  }
}
```

#### `importTemplate(json: string): Template | null`
Imports a template from JSON with validation and ID regeneration.

```typescript
importTemplate(json: string): Template | null {
  try {
    const data = JSON.parse(json);
    
    if (!data.version || !data.template) {
      throw new Error('Invalid template format');
    }

    const importedTemplate = data.template;
    
    // Create a new template with new ID and timestamps
    const newTemplate: Template = {
      ...importedTemplate,
      id: this.generateId(),
      createdAt: new Date(),
      modifiedAt: new Date(),
      lastUsedAt: undefined,
      tags: Array.isArray(importedTemplate.tags) ? importedTemplate.tags : []
    };

    const templates = [...this.templatesSubject.value, newTemplate];
    this.saveTemplates(templates);
    
    return newTemplate;
  } catch (error) {
    console.error('Failed to import template:', error);
    return null;
  }
}
```

### Execution History Operations

#### `saveExecution(execution: Omit<TemplateExecution, 'id' | 'timestamp'>): TemplateExecution`
Records a template execution with auto-generated metadata.

```typescript
saveExecution(execution: Omit<TemplateExecution, 'id' | 'timestamp'>): TemplateExecution {
  const newExecution: TemplateExecution = {
    ...execution,
    id: this.generateId(),
    timestamp: new Date()
  };

  const executions = [...this.executionsSubject.value, newExecution];
  this.saveExecutions(executions);
  
  return newExecution;
}
```

**Usage Example:**
```typescript
const execution = this.templateService.saveExecution({
  templateId: 'template-id',
  templateName: 'My Template',
  inputs: { name: 'John Doe', age: '30' },
  outputs: [
    { name: 'greeting', content: 'Hello, John Doe!' },
    { name: 'profile', content: 'Name: John Doe, Age: 30' }
  ]
});
```

#### `getExecutions(): TemplateExecution[]`
Returns all executions synchronously.

#### `getTemplateExecutions(templateId: string): TemplateExecution[]`
Returns executions for a specific template.

```typescript
getTemplateExecutions(templateId: string): TemplateExecution[] {
  return this.executionsSubject.value.filter(e => e.templateId === templateId);
}
```

#### `clearExecutions(): void`
Removes all execution history.

#### `clearTemplateExecutions(templateId: string): void`
Removes execution history for a specific template.

### Data Persistence

#### Storage Operations
```typescript
// Load data from localStorage on service initialization
private loadFromStorage(): void {
  try {
    // Load templates
    const templatesJson = localStorage.getItem(this.STORAGE_KEY_TEMPLATES);
    if (templatesJson) {
      const templates = JSON.parse(templatesJson) as Template[];
      // Convert date strings back to Date objects
      templates.forEach(t => {
        t.createdAt = new Date(t.createdAt);
        t.modifiedAt = new Date(t.modifiedAt);
        if (t.lastUsedAt) {
          t.lastUsedAt = new Date(t.lastUsedAt);
        }
      });
      this.templatesSubject.next(templates);
    }

    // Load executions with similar date conversion
    // ...
  } catch (error) {
    console.error('Failed to load from storage:', error);
  }
}

// Save templates to localStorage and update state
private saveTemplates(templates: Template[]): void {
  try {
    localStorage.setItem(this.STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
    this.templatesSubject.next(templates);
  } catch (error) {
    console.error('Failed to save templates:', error);
  }
}
```

#### ID Generation
```typescript
// Simple UUID v4 implementation for unique IDs
private generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
```

---

## 🌐 QikApiService

**File:** `src/app/services/qik-api.service.ts`  
**Injectable:** `providedIn: 'root'` (Singleton)  
**Purpose:** HTTP communication with Qik API backend

### Core Responsibilities
- **Script Execution** - Send scripts to Qik API for interpretation
- **Widget Extraction** - Parse scripts to identify input widgets
- **Function Documentation** - Retrieve available Qik functions
- **Health Monitoring** - API connectivity and status checking
- **Error Handling** - HTTP error processing and user feedback

### API Configuration
```typescript
constructor(private http: HttpClient) {
  this.apiUrl = environment.qikApiUrl || 'https://localhost:5001/api/qik';
  this.headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });
}
```

### Primary Operations

#### `interpretScript(request: InterpretScriptRequest): Observable<InterpretScriptResponse>`
Executes a complete Qik script and returns all variable values.

```typescript
interpretScript(request: InterpretScriptRequest): Observable<InterpretScriptResponse> {
  return this.http.post<InterpretScriptResponse>(
    `${this.apiUrl}/interpret`,
    request,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}
```

**Request Interface:**
```typescript
export interface InterpretScriptRequest {
  script: string;                           // Qik script to execute
  variables?: { [key: string]: string };    // Input variable values
}
```

**Response Interface:**
```typescript
export interface InterpretScriptResponse {
  values: { [key: string]: string };        // Output variable values
  symbols: string[];                        // All symbols found in script
  inputSymbols: string[];                   // Input symbols (widgets)
  success: boolean;                         // Execution success status
  errorMessage: string | null;              // Error message if failed
}
```

**Usage Example:**
```typescript
const request: InterpretScriptRequest = {
  script: '[title="Name"] @name => "John"; greeting = "Hello, " + @name + "!";',
  variables: { name: 'Alice' }
};

this.qikApiService.interpretScript(request).subscribe({
  next: (response) => {
    if (response.success) {
      console.log('Greeting:', response.values.greeting); // "Hello, Alice!"
    } else {
      console.error('Error:', response.errorMessage);
    }
  },
  error: (error) => console.error('API Error:', error)
});
```

#### `extractWidgets(request: ExtractWidgetsRequest): Observable<ExtractWidgetsResponse>`
Extracts UI widget metadata from a Qik script for dynamic form generation.

```typescript
extractWidgets(request: ExtractWidgetsRequest): Observable<ExtractWidgetsResponse> {
  return this.http.post<ExtractWidgetsResponse>(
    `${this.apiUrl}/widgets`,
    request,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}
```

**Widget Metadata Interface:**
```typescript
export interface WidgetMetadata {
  variableName: string;     // Variable name (e.g., "@name")
  title: string;           // Display title
  type: string;           // Widget type (text, select, etc.)
  defaultValue: string;   // Default value
  placeholder?: string;   // Placeholder text
  required?: boolean;     // Whether field is required
  options?: string[];     // Options for select widgets
}
```

**Usage Example:**
```typescript
const script = `
[title="Full Name", type="text", required="true"] @fullName => "John Doe";
[title="Age", type="number"] @age => "25";
[title="Country", type="select", options="USA|Canada|UK"] @country => "USA";
`;

this.qikApiService.extractWidgets({ script }).subscribe(response => {
  if (response.success) {
    response.widgets.forEach(widget => {
      console.log(`Widget: ${widget.title} (${widget.type})`);
    });
  }
});
```

#### `evaluateExpression(request: EvaluateExpressionRequest): Observable<EvaluateExpressionResponse>`
Evaluates a single expression with optional context variables.

```typescript
evaluateExpression(request: EvaluateExpressionRequest): Observable<EvaluateExpressionResponse> {
  return this.http.post<EvaluateExpressionResponse>(
    `${this.apiUrl}/evaluate`,
    request,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}
```

**Usage Example:**
```typescript
const request = {
  expression: 'upper(@name) + " - " + @age',
  context: { name: 'alice', age: '25' }
};

this.qikApiService.evaluateExpression(request).subscribe(response => {
  if (response.success) {
    console.log('Result:', response.result); // "ALICE - 25"
  }
});
```

### Metadata Operations

#### `getFunctions(): Observable<QikFunction[]>`
Returns documentation for all available Qik functions.

```typescript
getFunctions(): Observable<QikFunction[]> {
  return this.http.get<QikFunction[]>(
    `${this.apiUrl}/functions`,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}
```

**QikFunction Interface:**
```typescript
export interface QikFunction {
  name: string;         // Function name
  description: string;  // Function description
  signature: string;    // Function signature
  example: string;     // Usage example
  category: string;    // Function category
}
```

#### `healthCheck(): Observable<HealthCheckResponse>`
Returns the health status of the API.

```typescript
healthCheck(): Observable<HealthCheckResponse> {
  return this.http.get<HealthCheckResponse>(
    `${this.apiUrl}/health`,
    { headers: this.headers }
  ).pipe(
    catchError(this.handleError)
  );
}
```

### Error Handling

#### `handleError(error: any): Observable<never>`
Centralized HTTP error handling with user-friendly messages.

```typescript
private handleError(error: any): Observable<never> {
  let errorMessage = 'An error occurred while communicating with the Qik API';
  
  if (error.error instanceof ErrorEvent) {
    // Client-side error
    errorMessage = `Error: ${error.error.message}`;
  } else {
    // Server-side error
    errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    
    // If the server returned an error message, use it
    if (error.error && error.error.errorMessage) {
      errorMessage = error.error.errorMessage;
    }
  }
  
  console.error('Qik API Error:', errorMessage);
  return throwError(() => new Error(errorMessage));
}
```

**Error Handling Pattern:**
```typescript
this.qikApiService.interpretScript(request).subscribe({
  next: (response) => {
    if (response.success) {
      // Handle successful response
      this.processResults(response);
    } else {
      // Handle API-level error
      this.showError(response.errorMessage || 'Script execution failed');
    }
  },
  error: (error) => {
    // Handle HTTP/network error
    this.showError(error.message || 'Failed to communicate with API');
  }
});
```

---

## 🔄 Service Integration Patterns

### TemplateService + QikApiService
Common pattern for executing templates:

```typescript
// In TemplateExecutionDialogComponent
async executeTemplate(template: Template, inputs: any) {
  try {
    // 1. Execute script via API
    const response = await this.qikApiService.interpretScript({
      script: template.script,
      variables: inputs
    }).toPromise();

    if (response.success) {
      // 2. Save execution to history
      const execution = this.templateService.saveExecution({
        templateId: template.id,
        templateName: template.name,
        inputs: inputs,
        outputs: Object.keys(response.values).map(key => ({
          name: key,
          content: response.values[key]
        }))
      });

      // 3. Mark template as used
      this.templateService.markTemplateAsUsed(template.id);
      
      return response;
    }
  } catch (error) {
    console.error('Template execution failed:', error);
    throw error;
  }
}
```

### Widget Builder Integration
Pattern for generating and inserting widgets:

```typescript
// In TemplateEditorComponent
openWidgetBuilder(): void {
  const dialogRef = this.dialog.open(WidgetBuilderDialogComponent);

  dialogRef.afterClosed().subscribe((config: WidgetConfig) => {
    if (config) {
      // Generate Qik script from widget config
      const script = this.generateQikScript(config);
      
      // Insert into Monaco Editor
      this.insertIntoEditor(script);
    }
  });
}

private generateQikScript(config: WidgetConfig): string {
  const metadata: string[] = [];
  
  metadata.push(`title="${config.title}"`);
  metadata.push(`type="${config.type}"`);
  
  if (config.placeholder) {
    metadata.push(`placeholder="${config.placeholder}"`);
  }
  
  if (config.required) {
    metadata.push('required="true"');
  }
  
  if (config.type === 'select' && config.options) {
    metadata.push(`options="${config.options.join('|')}"`);
  }
  
  return `[${metadata.join(', ')}] ${config.variableName} => "${config.defaultValue}";`;
}
```

---

## 🧪 Testing Core Services

### TemplateService Tests
```typescript
describe('TemplateService', () => {
  let service: TemplateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TemplateService);
    localStorage.clear();
  });

  describe('Template CRUD Operations', () => {
    it('should create template with auto-generated ID and timestamps', () => {
      const templateData = {
        name: 'Test Template',
        script: '[title="Name"] @name => "John";',
        description: 'Test description',
        tags: ['test']
      };

      const created = service.createTemplate(templateData);
      
      expect(created.id).toBeTruthy();
      expect(created.name).toBe(templateData.name);
      expect(created.createdAt).toBeInstanceOf(Date);
      expect(created.modifiedAt).toBeInstanceOf(Date);
      expect(created.createdAt).toEqual(created.modifiedAt);
    });

    it('should update template and modify timestamp', () => {
      const template = service.createTemplate({
        name: 'Original',
        script: '',
        tags: []
      });
      
      const originalModified = template.modifiedAt;
      
      // Wait to ensure timestamp difference
      setTimeout(() => {
        const updated = service.updateTemplate(template.id, {
          name: 'Updated'
        });
        
        expect(updated!.name).toBe('Updated');
        expect(updated!.modifiedAt.getTime()).toBeGreaterThan(originalModified.getTime());
        expect(updated!.createdAt).toEqual(template.createdAt);
      }, 1);
    });

    it('should delete template successfully', () => {
      const template = service.createTemplate({
        name: 'To Delete',
        script: '',
        tags: []
      });
      
      const deleted = service.deleteTemplate(template.id);
      expect(deleted).toBe(true);
      
      const found = service.getTemplate(template.id);
      expect(found).toBeUndefined();
    });

    it('should return false when deleting non-existent template', () => {
      const deleted = service.deleteTemplate('non-existent-id');
      expect(deleted).toBe(false);
    });
  });

  describe('Template Duplication', () => {
    it('should duplicate template with new ID and name', () => {
      const original = service.createTemplate({
        name: 'Original Template',
        script: 'original script',
        tags: ['original']
      });
      
      const duplicate = service.duplicateTemplate(original.id);
      
      expect(duplicate).toBeTruthy();
      expect(duplicate!.id).not.toBe(original.id);
      expect(duplicate!.name).toBe('Original Template (Copy)');
      expect(duplicate!.script).toBe(original.script);
      expect(duplicate!.lastUsedAt).toBeUndefined();
    });
  });

  describe('Import/Export', () => {
    it('should export template as valid JSON', () => {
      const template = service.createTemplate({
        name: 'Export Test',
        script: 'test script',
        tags: ['export']
      });
      
      const json = service.exportTemplate(template.id);
      expect(json).toBeTruthy();
      
      const parsed = JSON.parse(json!);
      expect(parsed.version).toBe('1.0');
      expect(parsed.template.name).toBe('Export Test');
    });

    it('should import template with new ID', () => {
      const exportData = {
        version: '1.0',
        template: {
          id: 'old-id',
          name: 'Imported Template',
          script: 'imported script',
          tags: ['imported'],
          createdAt: '2025-01-01T00:00:00.000Z',
          modifiedAt: '2025-01-01T00:00:00.000Z'
        }
      };
      
      const json = JSON.stringify(exportData);
      const imported = service.importTemplate(json);
      
      expect(imported).toBeTruthy();
      expect(imported!.id).not.toBe('old-id');
      expect(imported!.name).toBe('Imported Template');
      expect(imported!.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('Execution History', () => {
    it('should save execution with auto-generated metadata', () => {
      const executionData = {
        templateId: 'template-id',
        templateName: 'Test Template',
        inputs: { name: 'John' },
        outputs: [{ name: 'greeting', content: 'Hello, John!' }]
      };
      
      const execution = service.saveExecution(executionData);
      
      expect(execution.id).toBeTruthy();
      expect(execution.timestamp).toBeInstanceOf(Date);
      expect(execution.templateName).toBe('Test Template');
    });

    it('should retrieve executions for specific template', () => {
      const templateId = 'test-template';
      
      service.saveExecution({
        templateId,
        templateName: 'Test',
        inputs: {},
        outputs: []
      });
      
      service.saveExecution({
        templateId: 'other-template',
        templateName: 'Other',
        inputs: {},
        outputs: []
      });
      
      const templateExecutions = service.getTemplateExecutions(templateId);
      expect(templateExecutions.length).toBe(1);
      expect(templateExecutions[0].templateId).toBe(templateId);
    });
  });

  describe('Local Storage Persistence', () => {
    it('should persist templates to localStorage', () => {
      service.createTemplate({
        name: 'Persistent Template',
        script: '',
        tags: []
      });
      
      const stored = localStorage.getItem('qik-studio.templates');
      expect(stored).toBeTruthy();
      
      const templates = JSON.parse(stored!);
      expect(templates.length).toBe(1);
      expect(templates[0].name).toBe('Persistent Template');
    });

    it('should load templates from localStorage on initialization', () => {
      // Simulate existing data in localStorage
      const testTemplate = {
        id: 'test-id',
        name: 'Loaded Template',
        script: '',
        tags: [],
        createdAt: '2025-10-21T10:00:00.000Z',
        modifiedAt: '2025-10-21T10:00:00.000Z'
      };
      
      localStorage.setItem('qik-studio.templates', JSON.stringify([testTemplate]));
      
      // Create new service instance to trigger loading
      const newService = new TemplateService();
      
      const templates = newService.getTemplates();
      expect(templates.length).toBe(1);
      expect(templates[0].name).toBe('Loaded Template');
      expect(templates[0].createdAt).toBeInstanceOf(Date);
    });
  });
});
```

### QikApiService Tests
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

  afterEach(() => {
    httpMock.verify();
  });

  describe('interpretScript', () => {
    it('should send correct request and handle response', () => {
      const request: InterpretScriptRequest = {
        script: '[title="Name"] @name => "John"; greeting = "Hello, " + @name;',
        variables: { name: 'Alice' }
      };

      const mockResponse: InterpretScriptResponse = {
        values: { greeting: 'Hello, Alice' },
        symbols: ['greeting'],
        inputSymbols: ['name'],
        success: true,
        errorMessage: null
      };

      service.interpretScript(request).subscribe(response => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(req => 
        req.url.includes('/interpret') && 
        req.method === 'POST'
      );
      
      expect(req.request.body).toEqual(request);
      req.flush(mockResponse);
    });

    it('should handle API errors gracefully', () => {
      const request: InterpretScriptRequest = { script: 'invalid script' };

      service.interpretScript(request).subscribe({
        next: () => fail('Should have failed'),
        error: (error) => {
          expect(error.message).toContain('Error Code: 400');
        }
      });

      const req = httpMock.expectOne(req => req.url.includes('/interpret'));
      req.flush({ errorMessage: 'Invalid script syntax' }, { 
        status: 400, 
        statusText: 'Bad Request' 
      });
    });
  });

  describe('extractWidgets', () => {
    it('should extract widget metadata correctly', () => {
      const request: ExtractWidgetsRequest = {
        script: '[title="Name", type="text"] @name => "John";'
      };

      const mockResponse: ExtractWidgetsResponse = {
        widgets: [{
          variableName: '@name',
          title: 'Name',
          type: 'text',
          defaultValue: 'John'
        }],
        success: true,
        errorMessage: null
      };

      service.extractWidgets(request).subscribe(response => {
        expect(response.widgets.length).toBe(1);
        expect(response.widgets[0].title).toBe('Name');
      });

      const req = httpMock.expectOne(req => 
        req.url.includes('/widgets') && 
        req.method === 'POST'
      );
      req.flush(mockResponse);
    });
  });

  describe('healthCheck', () => {
    it('should check API health status', () => {
      const mockResponse: HealthCheckResponse = {
        status: 'healthy',
        service: 'Qik API',
        version: '1.0.0'
      };

      service.healthCheck().subscribe(response => {
        expect(response.status).toBe('healthy');
      });

      const req = httpMock.expectOne(req => 
        req.url.includes('/health') && 
        req.method === 'GET'
      );
      req.flush(mockResponse);
    });
  });
});
```

---

## 🚀 Performance Optimizations

### TemplateService Optimizations
1. **BehaviorSubject Caching** - Reduces localStorage reads
2. **Batch Operations** - Group multiple updates
3. **Lazy Loading** - Load executions only when needed
4. **Memory Management** - Limit execution history size
5. **Indexing Strategy** - Consider Map for ID-based lookups

### QikApiService Optimizations
1. **Request Deduplication** - Prevent duplicate API calls
2. **Response Caching** - Cache function documentation
3. **Connection Pooling** - Browser handles automatically
4. **Timeout Configuration** - Set appropriate timeouts
5. **Retry Strategy** - Handled by HTTP interceptor

### Best Practices
1. **Error Boundaries** - Services handle own errors
2. **State Immutability** - Always create new arrays/objects
3. **Type Safety** - Full TypeScript coverage
4. **Logging Strategy** - Development vs production logging
5. **Testing Coverage** - Comprehensive unit and integration tests

---

## 📚 Related Sections

- **[3.1 Service Architecture](./08-service-architecture.md)** - Overall service design
- **[3.3 Phase 7 Services](./10-phase7-services.md)** - Supporting services
- **[3.4 HTTP Interceptor](./11-http-interceptor.md)** - HTTP layer integration
- **[7.1 Data Flow Architecture](./27-data-flow.md)** - How services interact with components
- **[6.4 Service Testing](./25-service-testing.md)** - Testing strategies

---

**Next:** [3.3 Phase 7 Services →](./10-phase7-services.md)

---

*Last Updated: October 21, 2025*