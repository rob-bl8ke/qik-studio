# 📸 Visual Testing Guide - Settings Dialog

## What You Should See

---

## 1. Settings Button Location

**Where to look**: Top-right corner of the header

```
┌────────────────────────────────────────────────────────────┐
│  Qik Studio    [Templates] [History]              [⚙️]     │  ← HERE!
└────────────────────────────────────────────────────────────┘
```

**What it looks like**:
- Icon: ⚙️ (gear/cog icon)
- Color: Default Material button style
- Size: Normal icon button
- Hover: Slight background change

---

## 2. Dialog Opens

**What you see**:
```
┌────────────────────────────────────────────────────────┐
│  ⚙️ Settings                                           │
├────────────────────────────────────────────────────────┤
│  ┌─────────┬──────────────────┬─────────────┬───────┐ │
│  │ General │ API Configuration│ Data Mgmt   │ About │ │
│  └─────────┴──────────────────┴─────────────┴───────┘ │
│  ┌──────────────────────────────────────────────────┐ │
│  │                                                  │ │
│  │  Appearance                                      │ │
│  │  ┌────────────────────────────────────────────┐ │ │
│  │  │ Theme         [Light ▼]                    │ │ │
│  │  └────────────────────────────────────────────┘ │ │
│  │  Choose your preferred color scheme            │ │
│  │                                                  │ │
│  │  ┌────────────────────────────────────────────┐ │ │
│  │  │ Language      [English ▼]                  │ │ │
│  │  └────────────────────────────────────────────┘ │ │
│  │  User interface language                       │ │
│  │                                                  │ │
│  │  Notifications                                   │ │
│  │  ┌────────────────────────────────────────────┐ │ │
│  │  │ Default Duration (ms)  [3000]              │ │ │
│  │  └────────────────────────────────────────────┘ │ │
│  │  How long notifications stay visible           │ │
│  │                                                  │ │
│  └──────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────────────┤
│                                      [Cancel]  [SAVE]  │
└────────────────────────────────────────────────────────┘
```

**Key visual elements**:
- Dialog is centered on screen
- Width: ~800px (pretty wide)
- Header with gear icon and "Settings" title
- 4 tabs at the top
- Content area with padding
- Bottom action buttons (Cancel and blue Save)

---

## 3. Light Theme (Default)

**Colors you should see**:

**Dialog**:
- Background: White/off-white
- Header: White with border
- Tab labels: Dark gray
- Active tab: Blue underline

**Form Fields**:
- Outline: Light gray
- Label: Dark gray
- Input text: Black
- Hint text: Light gray
- Dropdown: White background

**Buttons**:
- Cancel: Gray outline
- Save: Blue filled

---

## 4. Dark Theme (After Switching)

**How to trigger**:
1. Click Theme dropdown
2. Select "Dark"

**Colors you should see**:

**Entire App Changes**:
- Background: Dark gray (#303030)
- Text: Light/white
- All components darken

**Dialog Specifically**:
- Background: Dark gray (#424242)
- Header: Dark with lighter border
- Tab labels: Light gray
- Active tab: Blue underline (still blue)

**Form Fields**:
- Outline: Gray
- Background: Darker gray
- Label: Light gray
- Input text: White
- Hint text: Gray

**Buttons**:
- Cancel: Light outline
- Save: Blue filled (still blue - primary color)

**Keyboard Shortcut Badges** (in About tab):
```
Before (Light): 
┌─────────────┐
│ Ctrl + S    │  ← Light background, dark text
└─────────────┘

After (Dark):
┌─────────────┐
│ Ctrl + S    │  ← Dark background, light text
└─────────────┘
```

---

## 5. Theme Dropdown Expanded

**When you click it**:
```
┌────────────────────────────┐
│ Theme  [Light       ▼]     │
├────────────────────────────┤  Dropdown opens below
│ Light                      │  ← Option 1
│ Dark                       │  ← Option 2
│ Auto (System)              │  ← Option 3
└────────────────────────────┘
```

**Selected option** has a checkmark (✓)

---

## 6. API Configuration Tab

**What you see**:
```
┌──────────────────────────────────────────────────────┐
│  Qik API Connection                                  │
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │ API URL                                        │ │
│  │ http://localhost:5213                          │ │
│  └────────────────────────────────────────────────┘ │
│  Base URL for the Qik API server                   │
│                                                      │
│  ┌──────────────────────────┐                      │
│  │ 🔄 Test Connection       │  ← Blue button       │
│  └──────────────────────────┘                      │
└──────────────────────────────────────────────────────┘
```

**During connection test**:
```
┌──────────────────────────┐
│ Testing...     ⏳        │  ← Spinner animates
└──────────────────────────┘

   ┌────────────────────────────────┐
   │ ℹ️ Connecting to API...        │  ← Info box appears
   └────────────────────────────────┘
```

**After 1 second - Notification appears**:
```
┌────────────────────────────────────┐
│ ✅ Connection successful!          │  ← Toast at top
└────────────────────────────────────┘
```

---

## 7. Validation Error State

**When URL is invalid**:
```
┌────────────────────────────────────────────────┐
│ API URL                                        │
│ not-a-valid-url                                │  ← Red underline
└────────────────────────────────────────────────┘
❌ Please enter a valid URL                         ← Error text (red)
```

**Button state**:
```
┌──────────────────────────┐
│ Test Connection          │  ← Grayed out/disabled
└──────────────────────────┘
```

---

## 8. Data Management Tab

**Export section**:
```
┌──────────────────────────────────────────────────────┐
│ Backup & Restore                                     │
│                                                      │
│ ┌──────────────────────────────────────────────────┐│
│ │ Export all your templates, execution history,    ││
│ │ and settings to a JSON file for backup.          ││
│ │                                                   ││
│ │ ┌────────────────────────┐                       ││
│ │ │ ⬇️ Export All Data     │  ← Blue button       ││
│ │ └────────────────────────┘                       ││
│ └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
```

**Danger Zone** (at bottom):
```
┌──────────────────────────────────────────────────────┐
│ Danger Zone                                          │
│                                                      │
│ ┌──────────────────────────────────────────────────┐│
│ │ ⚠️ This will permanently delete all templates... ││  ← Red border
│ │                                                   ││
│ │ ┌────────────────────────┐                       ││
│ │ │ 🗑️ Clear All Data      │  ← Red button        ││
│ │ └────────────────────────┘                       ││
│ └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
```

---

## 9. Confirmation Dialogs

**When clicking "Clear All Data"**:
```
┌────────────────────────────────────────────┐
│  Confirm                               [X] │
├────────────────────────────────────────────┤
│                                            │
│  Are you sure you want to clear all data? │
│  This will delete all templates,          │
│  executions, and reset settings to         │
│  defaults. This action cannot be undone.   │
│                                            │
├────────────────────────────────────────────┤
│                        [Cancel]  [OK]      │
└────────────────────────────────────────────┘
```

**Native browser confirm** - styling depends on your browser

---

## 10. About Tab

**What you see**:
```
┌──────────────────────────────────────────────────────┐
│  Qik Studio                                          │
│  Version 1.0.0                                       │
│                                                      │
│  A powerful template execution and management tool  │
│  for the Qik API.                                   │
│                                                      │
│  Features                                            │
│  • ✨ Template creation and management              │
│  • 🚀 One-click template execution                  │
│  • 📊 Execution history tracking                    │
│  • 🌙 Dark mode support                             │
│  • 💾 Data export and import                        │
│  • 🔔 Real-time notifications                       │
│                                                      │
│  Keyboard Shortcuts                                  │
│  ┌────┐   ┌───┐   ┌───┐                            │
│  │Ctrl│ + │ S │ - Save template                     │
│  └────┘   └───┘                                     │
│  ┌────┐   ┌───┐                                     │
│  │Ctrl│ + │ E │ - Execute template                  │
│  └────┘   └───┘                                     │
│  ┌────┐   ┌───┐                                     │
│  │Ctrl│ + │ , │ - Open settings                     │
│  └────┘   └───┘                                     │
│                                                      │
│  [📝 Source Code]  [📖 Documentation]               │
└──────────────────────────────────────────────────────┘
```

**Keyboard badges**: Nice styled boxes with monospace font

---

## 11. Notifications (Toast Messages)

**Success Notification** (Green):
```
┌────────────────────────────────┐
│ ✅ Settings saved successfully!│  ← Green background
└────────────────────────────────┘
```

**Error Notification** (Red):
```
┌────────────────────────────────┐
│ ❌ Connection failed...        │  ← Red background
└────────────────────────────────┘
```

**Location**: Usually top-right or bottom-center
**Duration**: 3-5 seconds
**Dismissible**: Click X or wait

---

## 12. File Download

**What happens when you export**:

1. Click "Export All Data"
2. Browser download starts (usually bottom-left of browser)
3. File appears in Downloads folder:
   ```
   📁 Downloads
   └─ qik-studio-backup-2025-10-17.json
   ```
4. File icon: JSON document
5. Size: ~1-5 KB depending on data

**File contents when opened**:
```json
{
  "version": "1.0.0",
  "settings": {
    "theme": "light",
    "qikApiUrl": "http://localhost:5213",
    "language": "en",
    "notifications": {
      "enabled": true,
      "duration": 3000
    }
  },
  "templates": [],
  "executions": [],
  "exportDate": "2025-10-17T11:30:00.000Z"
}
```

---

## 13. Responsive Behavior

**On different screen sizes**:

**Large screen (1920px)**:
- Dialog: 800px wide, centered
- Plenty of padding
- Easy to read

**Medium screen (1366px)**:
- Dialog: Still 800px
- Fits comfortably

**Small screen (< 800px)**:
- Dialog: 90% of viewport width
- Still usable
- May need scrolling

---

## 🎨 Color Reference

### Light Theme
```
Background:        #fafafa (very light gray)
Surface:           #ffffff (white)
Text Primary:      rgba(0, 0, 0, 0.87) (almost black)
Text Secondary:    rgba(0, 0, 0, 0.6) (gray)
Primary (Blue):    #1976d2
Border:            #e0e0e0 (light gray)
```

### Dark Theme
```
Background:        #303030 (dark gray)
Surface:           #424242 (medium dark gray)
Text Primary:      rgba(255, 255, 255, 0.87) (almost white)
Text Secondary:    rgba(255, 255, 255, 0.6) (light gray)
Primary (Blue):    #1976d2 (same as light)
Border:            #616161 (gray)
```

---

## ✅ Visual Quality Checklist

After testing, verify:

- [ ] All text is readable (good contrast)
- [ ] No overlapping elements
- [ ] Icons render correctly
- [ ] Buttons have clear boundaries
- [ ] Form fields are aligned
- [ ] Tabs switch smoothly
- [ ] Dropdowns open/close properly
- [ ] Notifications are visible
- [ ] Spinners animate
- [ ] Dark theme has no "light leaks"
- [ ] Keyboard shortcuts look styled
- [ ] Dialog is properly centered
- [ ] Action buttons are visible
- [ ] No layout shifts when switching themes

---

**Use this guide** to know exactly what you should be seeing during testing!

If anything looks different, it might be a bug. 🐛

---

*Visual Testing Guide | October 17, 2025*
