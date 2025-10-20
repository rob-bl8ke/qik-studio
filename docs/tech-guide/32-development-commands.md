# 8.2 Development Commands

**Complete reference for all development commands**

---

## 🚀 Core Commands

### Start Development Server

```bash
# Start dev server (default port 4200)
npm start

# Equivalent to:
ng serve

# Custom port
ng serve --port 4201

# Open browser automatically
ng serve --open

# Custom host (for network access)
ng serve --host 0.0.0.0
```

**Output:**
```
✔ Browser application bundle generation complete.
** Angular Live Development Server is listening on localhost:4200 **
✔ Compiled successfully.
```

**Access:** http://localhost:4200

---

## 🏗️ Build Commands

### Development Build

```bash
# Build for development
ng build

# Output: dist/qik-studio/
```

### Production Build

```bash
# Build for production (optimized)
npm run build

# Equivalent to:
ng build --configuration=production

# With stats file (for bundle analysis)
ng build --stats-json
```

**Production Optimizations:**
- Minification
- Tree shaking
- Dead code elimination
- Source maps
- Bundle splitting

**Output:**
```
dist/qik-studio/browser/
├── index.html
├── main-{hash}.js         (~200KB)
├── polyfills-{hash}.js    (~50KB)
├── runtime-{hash}.js      (~2KB)
└── styles-{hash}.css      (~50KB)
```

---

## 🧪 Test Commands

### Run All Tests

```bash
# Run all tests (watch mode)
npm test

# Equivalent to:
ng test

# Run once (no watch)
npm test -- --watch=false
```

### Run Specific Tests

```bash
# Run specific test file
npm test -- --include='**/template.service.spec.ts'

# Run multiple files
npm test -- --include='**/template*.spec.ts'

# Run tests matching pattern
npm test -- --grep='should create'
```

### Test with Coverage

```bash
# Generate coverage report
npm test -- --code-coverage

# View report
start coverage/qik-studio/index.html  # Windows
open coverage/qik-studio/index.html   # Mac
```

### Browser Options

```bash
# Run in Chrome (visible)
npm test -- --browsers=Chrome

# Run in Chrome Headless (CI/CD)
npm test -- --browsers=ChromeHeadless

# Debug tests
npm test -- --browsers=Chrome --watch=true
# Open DevTools, set breakpoints
```

---

## 🎨 Generate Commands

### Generate Component

```bash
# Generate component
ng generate component components/my-component

# Shorthand
ng g c components/my-component

# Generated files:
# - my-component.component.ts
# - my-component.component.html
# - my-component.component.scss
# - my-component.component.spec.ts
```

### Generate Service

```bash
# Generate service
ng generate service services/my-service

# Shorthand
ng g s services/my-service

# Generated files:
# - my-service.service.ts
# - my-service.service.spec.ts
```

### Generate Other Files

```bash
# Interceptor
ng g interceptor interceptors/my-interceptor

# Pipe
ng g pipe pipes/my-pipe

# Directive
ng g directive directives/my-directive

# Guard
ng g guard guards/my-guard

# Interface
ng g interface models/my-model
```

### Generate Options

```bash
# Skip tests
ng g c my-component --skip-tests

# Inline template
ng g c my-component --inline-template

# Inline styles
ng g c my-component --inline-style

# Specific path
ng g c components/feature/my-component
```

---

## 🔍 Lint Commands

### Run Linter

```bash
# Lint all files
ng lint

# Fix auto-fixable issues
ng lint --fix

# Lint specific files
ng lint --files='src/app/components/**/*.ts'
```

---

## 📦 Package Management

### Install Dependencies

```bash
# Install all dependencies
npm install

# Install specific package
npm install package-name

# Install dev dependency
npm install --save-dev package-name

# Install specific version
npm install package-name@1.2.3
```

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update specific package
npm update package-name

# Update all packages (careful!)
npm update

# Angular-specific updates
ng update @angular/core @angular/cli
ng update @angular/material
```

### Remove Dependencies

```bash
# Uninstall package
npm uninstall package-name

# Uninstall and remove from package.json
npm uninstall --save package-name
```

---

## 🔧 Utility Commands

### Check Angular Version

```bash
ng version

# Output:
Angular CLI: 18.2.21
Node: 18.17.0
Package Manager: npm 10.x
OS: Windows 10
```

### Clean Cache

```bash
# Clear Angular cache
rm -rf .angular

# Clear npm cache
npm cache clean --force

# Full clean and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Analyze Bundle Size

```bash
# Build with stats
ng build --stats-json

# Analyze with webpack-bundle-analyzer
npx webpack-bundle-analyzer dist/qik-studio/stats.json
```

---

## 🐛 Debug Commands

### Debug with VS Code

**Create `.vscode/launch.json`:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Debug Angular",
      "url": "http://localhost:4200",
      "webRoot": "${workspaceFolder}"
    }
  ]
}
```

**Steps:**
1. Run `npm start`
2. Press F5 in VS Code
3. Set breakpoints
4. Interact with app

### Debug Tests

```bash
# Run tests in Chrome with watch
npm test -- --browsers=Chrome --watch=true

# In browser:
# 1. Open DevTools (F12)
# 2. Go to Sources tab
# 3. Set breakpoints in test files
# 4. Tests will pause at breakpoints
```

---

## 📊 Performance Commands

### Production Build Analysis

```bash
# Build with source maps
ng build --source-map

# Build with stats
ng build --stats-json

# Analyze bundle
npx webpack-bundle-analyzer dist/qik-studio/stats.json
```

### Dev Server Performance

```bash
# Disable source maps (faster builds)
ng serve --source-map=false

# Disable vendor source maps
ng serve --vendor-source-map=false

# Poll for changes (if watch fails)
ng serve --poll=2000
```

---

## 🌐 Environment Commands

### Build with Specific Environment

```bash
# Development (default)
ng build

# Production
ng build --configuration=production

# Custom environment
ng build --configuration=staging
```

### Define Custom Environment

**Add to `angular.json`:**
```json
"configurations": {
  "staging": {
    "fileReplacements": [
      {
        "replace": "src/environments/environment.ts",
        "with": "src/environments/environment.staging.ts"
      }
    ]
  }
}
```

---

## 🔄 Git Commands (Common)

### Basic Workflow

```bash
# Check status
git status

# Stage changes
git add .
git add src/app/my-file.ts

# Commit
git commit -m "feat: add new feature"

# Push
git push origin main

# Pull latest
git pull origin main
```

### Branch Management

```bash
# Create branch
git checkout -b feature/my-feature

# Switch branch
git checkout main

# List branches
git branch

# Delete branch
git branch -d feature/my-feature
```

### Undo Changes

```bash
# Discard uncommitted changes
git checkout -- src/app/my-file.ts

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Stash changes
git stash
git stash pop
```

---

## 📝 Custom Scripts

### Add Custom Scripts to `package.json`

```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build --configuration=production",
    "test": "ng test",
    "test:ci": "ng test --watch=false --code-coverage --browsers=ChromeHeadless",
    "test:debug": "ng test --browsers=Chrome --watch=true",
    "lint": "ng lint",
    "lint:fix": "ng lint --fix",
    "serve:prod": "ng serve --configuration=production",
    "build:stats": "ng build --stats-json",
    "analyze": "webpack-bundle-analyzer dist/qik-studio/stats.json",
    "clean": "rm -rf node_modules dist .angular",
    "clean:install": "npm run clean && npm install"
  }
}
```

### Run Custom Scripts

```bash
# Run custom script
npm run test:ci
npm run build:stats
npm run analyze
npm run clean:install
```

---

## 🚀 Quick Command Reference

### Daily Development

| Task | Command |
|------|---------|
| Start dev server | `npm start` |
| Run tests | `npm test` |
| Build for prod | `npm run build` |
| Generate component | `ng g c components/name` |
| Generate service | `ng g s services/name` |
| Lint code | `ng lint` |
| Update packages | `npm update` |

### Testing

| Task | Command |
|------|---------|
| All tests | `npm test` |
| Specific file | `npm test -- --include='**/file.spec.ts'` |
| No watch | `npm test -- --watch=false` |
| With coverage | `npm test -- --code-coverage` |
| Debug | `npm test -- --browsers=Chrome` |

### Build & Deploy

| Task | Command |
|------|---------|
| Dev build | `ng build` |
| Prod build | `ng build --configuration=production` |
| With stats | `ng build --stats-json` |
| Analyze | `npx webpack-bundle-analyzer dist/qik-studio/stats.json` |

### Troubleshooting

| Task | Command |
|------|---------|
| Clear cache | `rm -rf .angular` |
| Reinstall deps | `rm -rf node_modules && npm install` |
| Clear npm cache | `npm cache clean --force` |
| Check version | `ng version` |
| Fix port | `lsof -ti:4200 \| xargs kill -9` |

---

## 🎯 VS Code Tasks

### Create `.vscode/tasks.json`

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "type": "npm",
      "script": "start",
      "label": "Start Dev Server",
      "problemMatcher": [],
      "isBackground": true
    },
    {
      "type": "npm",
      "script": "test",
      "label": "Run Tests",
      "problemMatcher": [],
      "group": {
        "kind": "test",
        "isDefault": true
      }
    },
    {
      "type": "npm",
      "script": "build",
      "label": "Build Production",
      "problemMatcher": [],
      "group": {
        "kind": "build",
        "isDefault": true
      }
    }
  ]
}
```

**Run tasks:**
- Press `Ctrl+Shift+B` (build)
- Press `Ctrl+Shift+T` (test)
- Or: `Ctrl+Shift+P` → "Run Task"

---

## 📚 Related Sections

- **[8.1 Getting Started](./31-getting-started.md)** - Initial setup
- **[8.3 Adding Features](./34-adding-features.md)** - Development workflow
- **[6.4 Running Tests](./26-running-tests.md)** - Test commands
- **[10.1 Build Process](./40-build-process.md)** - Build details
- **[Quick Reference](./QUICK-REFERENCE.md)** - Quick command lookup

---

**Next:** [8.3 Adding Features →](./34-adding-features.md)

---

*Last Updated: October 18, 2025*
