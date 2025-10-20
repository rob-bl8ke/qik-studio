Perfect! I have everything I need. Let me compile this into a comprehensive specification document.

---

# **Qik Studio - Angular Application Specification**

## **1. Project Overview**

**Application Name:** Qik Studio

**Purpose:** A desktop-first Angular web application that serves as a front-end for the Qik REST API, enabling users to create, manage, and execute reusable document templates. Templates are Qik scripts that generate dynamic markdown documents through placeholder replacement and text transformations.

**Primary Use Cases:**
- Developers generating deployment instructions with dynamic branch names, issue IDs, etc.
- Code template generation with standardized patterns (similar to VS Code snippets)
- Any scenario requiring reusable document templates with variable inputs

---

## **2. Architecture & Technology Stack**

### **Frontend**
- **Framework:** Angular (latest stable version)
- **UI Library:** Angular Material (light theme)
- **Code Editor:** Monaco Editor (VS Code editor component)
- **State Management:** Angular services with RxJS
- **HTTP Client:** Angular HttpClient

### **Backend Integration**
- **API:** Qik REST API (existing)
- **Endpoints Used:**
  - `POST /api/qik/interpret` - Execute complete scripts
  - `POST /api/qik/widgets` - Extract form metadata
  - `POST /api/qik/evaluate` - Test expressions
  - `GET /api/qik/functions` - Function documentation

### **Storage Strategy**
- **Primary:** Browser Local Storage
- **Export/Import:** JSON file format for templates
- **Future:** Backend storage abstraction layer (designed for easy swap)

---

## **3. Application Layout**

### **Single-Page Layout**
```
┌─────────────────────────────────────────────────────┐
│  Header: Qik Studio Logo + Settings Button          │
├──────────────┬──────────────────────────────────────┤
│              │                                       │
│  Sidebar     │     Main Content Area                 │
│  (Template   │     - Template Editor (create/edit)   │
│   Library)   │     - Input Form + Output Preview     │
│              │       (execute mode)                  │
│              │                                       │
└──────────────┴──────────────────────────────────────┘
```

### **Layout Components**
- **Header:** App branding, API status indicator, settings icon
- **Sidebar (Left):** Template library with search, filters, action buttons
- **Main Area:** Context-dependent (editor or execution view)

---

## **4. Core Features**

### **4.1 Template Library (Sidebar)**

**Display:**
- Grid view of template cards
- Each card shows: name, description, tags, created/modified date

**Search & Filter:**
- Search bar (filters by name/description)
- Tag filter dropdown/chips
- Sort options: Name (A-Z), Date Created, Last Modified, Last Used

**Template Actions:**
- ✅ **Execute** - Open input form view (primary action)
- ✅ **Edit** - Open template editor
- ✅ **Duplicate** - Clone template
- ✅ **Delete** - Remove template (with confirmation)
- ✅ **Export** - Download as JSON file
- ✅ **Import** - Upload JSON template file

**New Template Button:**
- Prominent "+" or "New Template" button
- Opens empty template editor

---

### **4.2 Template Editor**

**Monaco Editor Features:**
- ✅ Syntax highlighting for Qik language
- ✅ Line numbers
- ✅ Function autocomplete (camelCase, upperCase, etc.)
- ✅ Widget metadata snippets (e.g., type `[widget]` inserts `[title="", type=""]`)
- ✅ Inline validation/error display
- ✅ Test/Preview button (execute with sample data)

**Visual Widget Builder Panel:**
- Side panel or modal to add form fields visually
- Fields: Title, Type (text, email, number, etc.), Default Value
- Generates widget metadata: `[title="X", type="Y"] @variable => "default";`
- Inserts into editor at cursor position

**Template Metadata Form:**
- Name (required)
- Description (optional)
- Tags (comma-separated or chip input)
- Save/Cancel buttons

**Editor Toolbar:**
- Save Template
- Test Run (opens preview with sample inputs)
- Function Reference (quick docs)
- Widget Builder toggle

---

### **4.3 Template Execution View**

**Layout:**
```
┌─────────────────────────────────────────┐
│  Template: [Name]          [Edit] [Back]│
├──────────────────┬──────────────────────┤
│                  │                       │
│  Input Form      │   Output Preview      │
│  (Generated      │   - Raw Markdown      │
│   from widgets)  │   - Rendered View     │
│                  │   [Toggle] [Copy]     │
│                  │                       │
└──────────────────┴──────────────────────┘
```

**Input Form (Left Panel):**
- Dynamically generated from template's widget metadata
- Form fields based on widget types (text, email, number, etc.)
- Real-time validation
- Clear/Reset button

**Output Preview (Right Panel):**
- Toggle between Raw Markdown and Rendered Preview
- Copy button for each document (future: multiple documents)
- Auto-updates with debounce (300-500ms) as user types

**Multi-Document Support (Future):**
- List of generated documents
- Individual copy buttons per document
- Tabs or accordion for multiple outputs

---

### **4.4 Output Management**

**Copy Functionality:**
- Copy as plain text (preserves markdown syntax)
- Toast notification on successful copy
- Individual copy buttons for each generated document

**Download:**
- Download as `.md` file
- Auto-generated filename: `{templateName}_{timestamp}.md`
- Downloads immediately without filename prompt

**Generation History:**
- Recent executions stored in local storage
- Accessible from sidebar or dedicated section
- Shows: Template name, timestamp, input values used
- Can re-execute with saved inputs
- Clear history option

---

## **5. Template Data Model**

```typescript
interface Template {
  id: string;              // UUID
  name: string;            // Required
  description?: string;    // Optional
  tags: string[];          // Array of tag strings
  script: string;          // Qik script content
  createdAt: Date;
  modifiedAt: Date;
  lastUsedAt?: Date;
}

interface TemplateExecution {
  id: string;
  templateId: string;
  templateName: string;
  timestamp: Date;
  inputs: Record<string, string>;   // Variable values
  outputs: GeneratedDocument[];
}

interface GeneratedDocument {
  name: string;            // Future: multi-doc support
  content: string;         // Generated markdown
}
```

---

## **6. API Integration**

### **Configuration**
- API base URL configurable in settings
- Default: `http://localhost:5213`
- Stored in local storage
- Settings accessible via header button

### **Service Layer**
```typescript
QikApiService
  - interpretScript(script, variables?)
  - extractWidgets(script)
  - evaluateExpression(expression, context?)
  - getFunctions()
  - testConnection()

TemplateService
  - CRUD operations on templates
  - Import/export templates
  - Local storage management

ExecutionService
  - Execute templates
  - Store execution history
  - Retrieve past executions
```

### **Error Handling**
- Toast notifications for errors
- Error types:
  - API unreachable: "Cannot connect to Qik API"
  - Script syntax errors: Show error message from API
  - Network timeout: "Request timed out"
- Retry mechanism for network errors

### **Loading States**
- Spinner/progress indicator during API calls
- Disable form inputs while executing
- Loading overlay for template list operations

---

## **7. User Workflows**

### **Workflow 1: Create New Template**
1. Click "New Template" button
2. Monaco editor opens with empty script
3. User writes Qik script or uses visual widget builder
4. Add widget metadata: `[title="Branch", type="text"] @branch => "";`
5. Fill in template name, description, tags
6. Click "Test Run" to preview with sample data
7. Save template

### **Workflow 2: Execute Template**
1. Browse template library
2. Click "Execute" on a template card
3. Input form generated from widgets appears (left panel)
4. User fills in form fields
5. Output preview updates in real-time (debounced)
6. Toggle between raw/rendered markdown
7. Click "Copy" to copy generated content
8. Paste into target application/document

### **Workflow 3: Edit Existing Template**
1. Click "Edit" on template card
2. Monaco editor opens with existing script
3. Modify script, metadata, or widgets
4. Test changes with preview
5. Save updates

### **Workflow 4: Import/Export Templates**
1. **Export:** Click export icon → JSON file downloads
2. **Import:** Click import button → select JSON file → template added to library
3. Enables sharing templates via file sharing (email, Git, etc.)

---

## **8. UI/UX Specifications**

### **Design System**
- **Framework:** Angular Material
- **Theme:** Light theme only (v1)
- **Typography:** Material Design typography scale
- **Colors:** Material primary/accent palette (customizable)
- **Spacing:** Material 8dp grid system

### **Responsive Behavior**
- **Desktop-first:** Optimized for 1920x1080 and 1366x768
- **Minimum Width:** 1024px
- **Mobile:** Graceful degradation (scroll, stack panels)
- **Tablet:** Not a priority (v1)

### **Branding**
- **Name:** Qik Studio
- **Logo:** Custom logo/icon in header
- **Favicon:** Qik Studio icon
- **Color Scheme:** Professional, developer-focused

### **Accessibility**
- Material components provide baseline accessibility
- Keyboard navigation support
- ARIA labels on interactive elements
- Focus indicators

---

## **9. Technical Requirements**

### **Angular Version**
- Angular 17+ (latest stable with standalone components)

### **Key Dependencies**
- `@angular/material` - UI components
- `ngx-monaco-editor` - Monaco editor integration
- `marked` - Markdown rendering (for preview)
- `uuid` - Generate unique IDs

### **Build & Development**
- Angular CLI for scaffolding
- Development server: `ng serve`
- Production build: `ng build --configuration production`

### **Browser Support**
- Chrome 90+
- Edge 90+
- Firefox 88+
- Safari 14+

---

## **10. Data Persistence**

### **Local Storage Schema**
```
localStorage.templates: Template[]
localStorage.executions: TemplateExecution[]
localStorage.settings: AppSettings
```

### **Import/Export Format**
```json
{
  "version": "1.0",
  "template": {
    "id": "uuid",
    "name": "Deployment Steps",
    "description": "Generate deployment instructions",
    "tags": ["deployment", "devops"],
    "script": "...",
    "createdAt": "2025-10-16T10:00:00Z",
    "modifiedAt": "2025-10-16T10:00:00Z"
  }
}
```

---

## **11. Out of Scope (Future Iterations)**

- ❌ Dark theme
- ❌ Categories/Favorites
- ❌ Author field
- ❌ Backend storage/sync
- ❌ Share link functionality
- ❌ Team collaboration features
- ❌ Template versioning
- ❌ Mobile/tablet optimization
- ❌ Advanced error handling UI
- ❌ Undo/redo in editor (Monaco provides basic support)

---

## **12. Success Criteria**

✅ Users can create, edit, and delete templates  
✅ Templates persist in browser local storage  
✅ Templates can be exported/imported as files  
✅ Monaco editor provides syntax highlighting and autocomplete  
✅ Visual widget builder generates correct metadata  
✅ Input forms dynamically generate from widget metadata  
✅ Output preview updates in real-time with debounce  
✅ Users can toggle between raw and rendered markdown  
✅ Copy to clipboard works reliably  
✅ Generated files download with proper naming  
✅ Execution history stores recent generations  
✅ Search and filter templates effectively  
✅ API configuration accessible in settings  
✅ Error handling provides helpful feedback  

---

## **13. Development Phases**

### **Phase 1: Foundation**
- Angular project setup with Material
- Routing structure
- Template data model & service
- Local storage implementation

### **Phase 2: Template Library**
- Sidebar template list
- CRUD operations
- Search & filter
- Import/export

### **Phase 3: Template Editor**
- Monaco editor integration
- Widget metadata form
- Save/test functionality
- Basic validation

### **Phase 4: Visual Widget Builder**
- Side panel UI
- Form field configuration
- Code generation & insertion

### **Phase 5: Template Execution**
- Widget extraction from script
- Dynamic form generation
- Output preview with debounce
- Raw/rendered toggle

### **Phase 6: Output Management**
- Copy to clipboard
- Download functionality
- Execution history
- History UI

### **Phase 7: Polish**
- Error handling
- Loading states
- Settings page
- Final UX refinements

---

**End of Specification**

---

Does this specification capture everything correctly? Any adjustments or clarifications needed before we proceed with implementation?