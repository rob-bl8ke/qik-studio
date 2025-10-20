# 8.1 Getting Started

**Complete setup guide for new developers**

---

## 🎯 Prerequisites

### Required Software

| Software | Minimum Version | Recommended | Purpose |
|----------|----------------|-------------|---------|
| Node.js | 18.17.0 | 18.x LTS | JavaScript runtime |
| npm | 9.x | 10.x | Package manager |
| Git | 2.30+ | Latest | Version control |
| VS Code | 1.80+ | Latest | Code editor |
| Chrome | 120+ | Latest | Testing browser |

### Check Installed Versions

```bash
# Node.js
node --version
# Should output: v18.17.0 or higher

# npm
npm --version
# Should output: 9.x or 10.x

# Git
git --version
# Should output: 2.30 or higher
```

### Install Missing Software

**Windows:**
- Node.js: Download from [nodejs.org](https://nodejs.org)
- Git: Download from [git-scm.com](https://git-scm.com)
- VS Code: Download from [code.visualstudio.com](https://code.visualstudio.com)

**Mac:**
```bash
# Using Homebrew
brew install node
brew install git
brew install --cask visual-studio-code
```

**Linux (Ubuntu/Debian):**
```bash
# Node.js (via NodeSource)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Git
sudo apt-get install git

# VS Code
sudo snap install code --classic
```

---

## 📦 Project Setup

### 1. Clone Repository

```bash
# Clone the repository
git clone https://github.com/your-org/qik-web.git

# Navigate to project
cd qik-web/qik-studio
```

### 2. Install Dependencies

```bash
# Install all npm packages
npm install

# This will install:
# - Angular 18.2.21
# - Angular Material 18
# - RxJS 7.x
# - Dev dependencies (Karma, Jasmine, etc.)
```

**Expected output:**
```
added 1234 packages in 45s
```

**Troubleshooting:**
```bash
# If install fails, try:
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### 3. Verify Installation

```bash
# Check Angular CLI
npx ng version

# Should output:
# Angular CLI: 18.2.21
# Node: 18.17.0
# Package Manager: npm 10.x
# OS: Windows/Mac/Linux
```

---

## 🚀 First Run

### 1. Start Development Server

```bash
# Start the dev server
npm start

# Or explicitly:
ng serve
```

**Expected output:**
```
✔ Browser application bundle generation complete.
Initial Chunk Files | Names              |  Raw Size
main.js             | main               | 250.00 kB |
...

** Angular Live Development Server is listening on localhost:4200 **
✔ Compiled successfully.
```

### 2. Open Browser

Navigate to: **http://localhost:4200**

You should see:
- Header with "Qik Studio" title
- Sidebar with navigation links
- Dashboard or template list

### 3. Verify Features

**Check these work:**
- ✅ Navigation (click sidebar links)
- ✅ Theme switching (Settings → Theme)
- ✅ Template list loads
- ✅ Create new template
- ✅ Open template editor

**First-run issues?** See [Common Issues](#common-issues)

---

## 🧪 Run Tests

### Run All Tests

```bash
# Run all unit tests
npm test

# Or explicitly:
ng test
```

**Expected output:**
```
✔ Browser application bundle generation complete.
18 10 2025 10:30:00.000:INFO [karma-server]: Karma v6.4.0 server started
✔ Compiled successfully.

Chrome Headless 120.0.0.0 (Windows 10): Executed 131 of 131 SUCCESS (6.543 secs / 6.012 secs)
TOTAL: 131 SUCCESS
```

### Run Specific Tests

```bash
# Run tests for a specific file
npm test -- --include='**/template.service.spec.ts'

# Run tests without watch mode
npm test -- --watch=false

# Run tests with code coverage
npm test -- --code-coverage
```

### View Coverage Report

```bash
# After running with --code-coverage
# Open in browser:
open coverage/qik-studio/index.html  # Mac
start coverage/qik-studio/index.html # Windows
```

---

## 🎨 VS Code Setup

### Recommended Extensions

Install these VS Code extensions for best experience:

1. **Angular Language Service** (`Angular.ng-template`)
   - IntelliSense for Angular templates
   - Error checking in HTML

2. **ESLint** (`dbaeumer.vscode-eslint`)
   - Code linting
   - Auto-fix on save

3. **Prettier** (`esbenp.prettier-vscode`)
   - Code formatting
   - Consistent style

4. **Angular Snippets** (`johnpapa.Angular2`)
   - Code snippets
   - Faster development

5. **Material Icon Theme** (`PKief.material-icon-theme`)
   - Better file icons

### Install All at Once

```bash
# Copy and paste in terminal:
code --install-extension Angular.ng-template
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension johnpapa.Angular2
code --install-extension PKief.material-icon-theme
```

### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "angular.enable-strict-mode-prompt": false
}
```

---

## 🌐 Environment Configuration

### Development Environment

**File:** `src/environments/environment.ts`

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  version: '1.0.0',
  enableLogging: true
};
```

**No changes needed** for local development.

### Backend API Setup

If running local backend:

```bash
# Navigate to backend directory
cd ../qik-api

# Install dependencies
npm install

# Start backend
npm start

# Backend runs on: http://localhost:3000
```

**Without backend:** App will show connection errors but UI still works.

---

## 📁 Project Structure Overview

```
qik-studio/
├── src/
│   ├── app/
│   │   ├── components/     # UI components
│   │   ├── services/       # Business logic
│   │   ├── interceptors/   # HTTP interceptors
│   │   ├── models/         # TypeScript interfaces
│   │   └── app.config.ts   # App configuration
│   ├── assets/             # Images, icons
│   ├── environments/       # Environment configs
│   └── styles.scss         # Global styles
├── docs/                   # Documentation
├── angular.json            # Angular configuration
├── package.json            # Dependencies
└── tsconfig.json           # TypeScript config
```

**Learn more:** [Project Structure Guide](./03-project-structure.md)

---

## 🔧 Development Workflow

### Daily Workflow

1. **Pull latest changes**
   ```bash
   git pull origin main
   npm install  # If package.json changed
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/my-feature
   ```

3. **Start dev server**
   ```bash
   npm start
   ```

4. **Make changes**
   - Edit files in `src/app/`
   - Browser auto-reloads

5. **Run tests**
   ```bash
   npm test
   ```

6. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add my feature"
   git push origin feature/my-feature
   ```

7. **Create pull request**
   - Open GitHub
   - Create PR from your branch to `main`

### Hot Module Replacement

Angular automatically reloads when you save files:

**Fast refresh:**
- Component changes: ~2 seconds
- Template changes: ~1 second
- Style changes: Instant

**Full reload:**
- Configuration changes
- New dependencies
- Route changes

---

## 🎯 First Tasks

### Task 1: Explore the App (10 minutes)

1. Open http://localhost:4200
2. Click all navigation links
3. Create a new template
4. Open Settings dialog
5. Switch theme (light/dark)
6. Check execution history

### Task 2: Read Documentation (30 minutes)

**Start with:**
1. [Architecture Overview](./01-architecture-overview.md)
2. [Component Catalog](./04-component-catalog.md)
3. [Quick Reference](./QUICK-REFERENCE.md)

### Task 3: Make a Small Change (20 minutes)

**Easy first change:**

1. Open `src/app/components/header/header.component.html`
2. Change the app title:
   ```html
   <span class="app-title">Qik Studio - My Version</span>
   ```
3. Save and see browser reload
4. Open `header.component.spec.ts`
5. Update test to match new title
6. Run tests: `npm test -- --include='**/header.component.spec.ts'`

**Success!** ✅ You've made your first change.

### Task 4: Create a New Component (30 minutes)

```bash
# Generate a new component
ng generate component components/my-test-component

# Files created:
# - my-test-component.component.ts
# - my-test-component.component.html
# - my-test-component.component.scss
# - my-test-component.component.spec.ts
```

**Edit the component:**
```typescript
// my-test-component.component.ts
@Component({
  selector: 'app-my-test-component',
  standalone: true,
  template: `
    <div class="test-component">
      <h2>Hello, {{ name }}!</h2>
      <button (click)="greet()">Click me</button>
    </div>
  `
})
export class MyTestComponentComponent {
  name = 'Developer';
  
  greet() {
    alert(`Hello, ${this.name}!`);
  }
}
```

**Use it:**
```typescript
// app.component.ts
import { MyTestComponentComponent } from './components/my-test-component/...';

@Component({
  imports: [
    MyTestComponentComponent  // Add import
  ]
})

// app.component.html
<app-my-test-component></app-my-test-component>
```

---

## 🐛 Common Issues

### Issue: Port 4200 already in use

**Error:**
```
Port 4200 is already in use
```

**Solution:**
```bash
# Windows
netstat -ano | findstr :4200
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:4200 | xargs kill -9

# Or use different port
ng serve --port 4201
```

### Issue: Module not found

**Error:**
```
Cannot find module '@angular/core'
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: Tests fail after setup

**Error:**
```
Chrome not found
```

**Solution:**
```bash
# Install Chrome or use ChromeHeadless
# Edit karma.conf.js:
browsers: ['ChromeHeadless']
```

### Issue: Angular CLI command not found

**Error:**
```
'ng' is not recognized as an internal or external command
```

**Solution:**
```bash
# Use npx
npx ng serve

# Or install globally (optional)
npm install -g @angular/cli@18
```

**More issues?** Check [Common Issues Guide](./36-common-issues.md)

---

## 📚 Next Steps

### Learn Angular Basics

**If new to Angular:**
1. [Angular Official Tutorial](https://angular.dev/tutorials)
2. [TypeScript Basics](https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html)
3. [RxJS Introduction](https://rxjs.dev/guide/overview)

**Qik Studio specific:**
1. [Standalone Components](./13-standalone-components.md)
2. [Service Architecture](./08-service-architecture.md)
3. [Testing Strategy](./22-testing-strategy.md)

### Explore Features

**Phase 7 (Latest features):**
- [Notification Service](./10-phase7-services.md#notificationservice)
- [Settings Service](./10-phase7-services.md#settingsservice)
- [Theme Service](./10-phase7-services.md#themeservice)
- [HTTP Interceptor](./11-http-interceptor.md)
- [Error Handling](./12-error-handling.md)

### Start Contributing

1. **Find an issue:** Check GitHub Issues
2. **Ask questions:** Team chat/Slack
3. **Small changes first:** Typos, docs, styles
4. **Test everything:** Run `npm test` before PR
5. **Follow conventions:** See [Development Commands](./32-development-commands.md)

---

## 🆘 Getting Help

### Documentation

1. **Tech Guide** - You're here! Browse other sections
2. **Quick Reference** - [QUICK-REFERENCE.md](./QUICK-REFERENCE.md)
3. **Common Issues** - [Common Issues](./36-common-issues.md)
4. **Angular Docs** - [angular.dev](https://angular.dev)

### Team Resources

- **Team Chat:** [Team Slack/Discord]
- **Code Reviews:** Ask in PR comments
- **Architecture Questions:** Ask tech lead
- **Bug Reports:** Create GitHub issue

### External Resources

- [Angular Discord](https://discord.gg/angular)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/angular)
- [Angular Reddit](https://reddit.com/r/Angular2)

---

## ✅ Setup Checklist

Before starting development, verify:

- [ ] Node.js 18+ installed
- [ ] npm 9+ installed
- [ ] Git installed
- [ ] VS Code installed
- [ ] Repository cloned
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server starts (`npm start`)
- [ ] App opens in browser (http://localhost:4200)
- [ ] Tests pass (`npm test`)
- [ ] VS Code extensions installed
- [ ] Documentation read (Architecture Overview)
- [ ] First task completed

**All checked?** 🎉 You're ready to develop!

---

## 📚 Related Sections

- **[1.1 Architecture Overview](./01-architecture-overview.md)** - System overview
- **[1.2 Technology Stack](./02-technology-stack.md)** - Technologies used
- **[1.3 Project Structure](./03-project-structure.md)** - File organization
- **[8.2 Development Commands](./32-development-commands.md)** - All commands
- **[9.4 Common Issues](./36-common-issues.md)** - Troubleshooting

---

**Next:** [8.2 Development Commands →](./32-development-commands.md)

---

*Welcome to Qik Studio development! 🚀*

---

*Last Updated: October 18, 2025*
