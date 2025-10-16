# Qik Studio

A modern Angular-based IDE for creating, editing, and executing Qik templates with dynamic form generation.

**Status**: 86% Complete (6 of 7 phases)  
**Angular Version**: 18.2.21  
**Node.js**: 20.18.0 LTS

## 🎯 Project Overview

Qik Studio is a comprehensive template management and execution system that integrates with the [Qik REST API](../qikapi). It provides a user-friendly interface for:

- Creating and editing Qik script templates with Monaco Editor
- Visual widget builder for generating form metadata
- Executing templates with dynamically generated input forms
- Viewing execution history and results
- Managing template library with search, filter, and sort capabilities

## ✨ Features

### ✅ Implemented (Phases 1-6)

**Phase 1: Foundation**
- Template data models (Template, TemplateExecution, GeneratedDocument)
- Template service with full CRUD operations
- localStorage persistence
- Import/export JSON functionality

**Phase 2: Template Library**
- Header with branding and settings button
- Sidebar with search, sort, and import controls
- Template cards with metadata display
- Real-time filtering and 4 sort options
- Template actions: Execute, Edit, Duplicate, Delete, Export

**Phase 3: Template Editor**
- Monaco Editor integration for script editing
- Reactive form for template metadata (name, description, tags)
- Create/Edit modes with routing
- Split-panel layout (metadata + code editor)
- Tag management with Material chips

**Phase 4: Visual Widget Builder**
- Material Dialog for widget configuration
- 7 widget types: text, email, number, date, textarea, select, checkbox
- Live preview of generated Qik syntax
- Insert widgets at Monaco cursor position
- Form validation for widget properties

**Phase 5: Template Execution**
- Qik REST API integration (HttpClient service)
- Dynamic form generation from widget metadata
- Real-time template execution
- Tabbed interface (Inputs/Results)
- Automatic execution history and usage tracking
- Comprehensive error handling

**Phase 6: Output Management**
- Execution history page with Material table
- Search by template name
- Sort by date or template name
- Execution detail dialog with 3 tabs (Inputs, Outputs, Raw Data)
- Export executions as JSON
- Download individual outputs
- Delete executions or clear all history
- Navigation header integration

### ⏸️ Planned (Phase 7)

**Phase 7: Polish & Production**
- Global error handling
- Settings panel
- Help documentation
- Accessibility improvements
- Performance optimization
- Production build configuration

## 🚀 Quick Start

### Prerequisites

- Node.js 20.18.0 LTS or higher
- npm 10.8.2 or higher
- [Qik REST API](../qikapi) running at https://localhost:5001 (for Phase 5 execution features)

### Installation

```bash
npm install
```

### Development Server

Start the development server:

```bash
npm start
# or
ng serve
```

Navigate to `http://localhost:4200/`. The application will automatically reload when you change source files.

### Running Unit Tests

Execute the test suite:

```bash
npm test
# or
ng test --no-watch --browsers=ChromeHeadless
```

**Current Status**: 51/51 tests passing ✅

## 📚 Documentation

Comprehensive documentation for each phase:

- [PHASE-1-SUMMARY.md](./PHASE-1-SUMMARY.md) - Foundation (TemplateService, models)
- [PHASE-2-SUMMARY.md](./PHASE-2-SUMMARY.md) - Template Library (UI components)
- [PHASE-3-SUMMARY.md](./PHASE-3-SUMMARY.md) - Template Editor (Monaco integration)
- [PHASE-4-SUMMARY.md](./PHASE-4-SUMMARY.md) - Visual Widget Builder (dialog component)
- [PHASE-5-SUMMARY.md](./PHASE-5-SUMMARY.md) - Template Execution (API integration)

Quick reference guides:

- [PHASE-3-COMPLETE.md](./PHASE-3-COMPLETE.md)
- [PHASE-4-COMPLETE.md](./PHASE-4-COMPLETE.md)
- [PHASE-5-COMPLETE.md](./PHASE-5-COMPLETE.md)

## 🏗️ Architecture

### Technology Stack

- **Framework**: Angular 18.2.21 (standalone components)
- **UI Library**: Angular Material 18.2.14 (azure-blue theme)
- **Code Editor**: Monaco Editor (ESM API)
- **HTTP Client**: Angular HttpClient
- **State Management**: RxJS BehaviorSubjects
- **Storage**: Browser localStorage
- **Testing**: Karma 6.4.4 + Jasmine
- **Build**: Vite/esbuild (dev), Webpack (production)

### Project Structure

```
src/app/
├── components/
│   ├── layout/
│   │   ├── header/                    # App header with branding
│   │   └── sidebar/                   # Sidebar with search/sort
│   ├── template-library/
│   │   ├── template-list/             # Template grid view
│   │   └── template-card/             # Individual template card
│   ├── template-editor/               # Monaco editor component
│   ├── widget-builder-dialog/         # Visual widget builder
│   └── template-execution-dialog/     # Execution dialog
├── models/
│   └── template.model.ts              # Data models
├── services/
│   ├── template.service.ts            # Template CRUD + localStorage
│   └── qik-api.service.ts             # Qik REST API client
└── app.routes.ts                      # Application routing

src/environments/
├── environment.ts                     # Development config
└── environment.prod.ts                # Production config
```

### Key Design Patterns

- **Standalone Components**: No NgModules, modern Angular architecture
- **Reactive Forms**: FormBuilder with validation
- **Observable Streams**: RxJS for reactive state management
- **Material Dialogs**: Modal workflow for widget builder and execution
- **Local Storage**: JSON serialization for offline-first capability
- **Dynamic Form Generation**: Forms built from API metadata
- **Monaco Integration**: Direct package for code editing

## 🧪 Testing

### Test Coverage

| Component/Service | Tests | Status |
|-------------------|-------|--------|
| TemplateService | 30 | ✅ Passing |
| Template Library Components | 19 | ✅ Passing |
| Template Editor | 1* | ✅ Passing |
| Widget Builder Dialog | 1 | ✅ Passing |
| QikApiService | 0 | ⏳ Pending |
| Execution Dialog | 0 | ⏳ Pending |

\* Monaco Editor tests commented due to CSS import limitation (documented in PHASE-3-SUMMARY.md)

### Running Tests

```bash
# Run once
npm test

# Watch mode
ng test

# With coverage
ng test --code-coverage
```

## 🔧 Configuration

### Environment Variables

**Development** (`src/environments/environment.ts`):
```typescript
export const environment = {
  production: false,
  qikApiUrl: 'https://localhost:5001/api/qik'
};
```

**Production** (`src/environments/environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  qikApiUrl: 'https://api.qikstudio.com/api/qik'
};
```

### Qik API CORS Setup

For Phase 5 execution features, configure CORS in the Qik API:

```csharp
// In Qik API Program.cs or Startup.cs
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(builder =>
    {
        builder.WithOrigins("http://localhost:4200")
               .AllowAnyMethod()
               .AllowAnyHeader();
    });
});

app.UseCors();
```

## 🚦 Build & Deployment

### Development Build

```bash
ng build
```

Build artifacts will be stored in the `dist/` directory.

### Production Build

```bash
ng build --configuration production
```

Optimized build with:
- AOT compilation
- Tree shaking
- Minification
- Source maps (optional)

### Deployment

The application can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: `netlify deploy`
- **GitHub Pages**: `ng deploy --base-href=/qik-studio/`
- **Azure Static Web Apps**: `az staticwebapp deploy`

## 📊 Project Statistics

- **Total Lines of Code**: ~4,400+ (estimated)
- **Components**: 10
- **Services**: 2
- **Tests**: 51 passing (75+ target)
- **Development Time**: ~20-25 hours (Phases 1-6)
- **Completion**: 86% (6 of 7 phases)

## 🐛 Known Issues

### Monaco Editor CSS Import (Phase 3)
- **Issue**: ESM CSS imports fail in Karma/Webpack test runner
- **Impact**: Tests only (dev server and production work fine)
- **Status**: Documented, manually verified, not blocking
- **Details**: See PHASE-3-SUMMARY.md

### CORS Configuration Required (Phase 5)
- **Issue**: Browser blocks API requests without CORS
- **Impact**: Execution dialog shows API error
- **Solution**: Configure CORS in Qik API (see Configuration section)
- **Status**: Requires Qik API setup

## 🤝 Contributing

This is a learning/demonstration project. Key development principles:

1. **Test-Driven**: Verify each phase with Jasmine tests
2. **Incremental**: Implement phase-by-phase with documentation
3. **Type-Safe**: Leverage TypeScript for compile-time safety
4. **User-Focused**: Material Design for professional UX
5. **Documented**: Comprehensive docs for each phase

## 📝 License

This project is part of a portfolio demonstration.

## 🔗 Related Projects

- [Qik Library](https://github.com/rob-bl8ke/Qik) - Core template generation library
- [Qik REST API](../qikapi) - REST API wrapper for Qik

## 💡 Acknowledgments

- **Angular Team**: For the excellent framework and CLI
- **Monaco Editor**: For the powerful code editing experience
- **Material Design**: For the comprehensive UI component library
- **Qik Library**: For the template generation capabilities

---

**Built with** ❤️ **using Angular 18 and Material Design**
