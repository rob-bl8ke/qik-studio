# ✅ Settings Dialog - Comprehensive Test Session

**Date**: October 17, 2025  
**Tester**: You!  
**Duration**: ~15 minutes  
**App URL**: http://localhost:4200/

---

## 🎯 Test Session Goals

1. Verify Settings Dialog opens correctly
2. Test theme switching (the star feature!)
3. Validate all form inputs
4. Test data export/import
5. Check confirmations work
6. Verify dark theme styling
7. Ensure notifications appear

---

## 📋 Test Checklist

### ✅ Phase 1: Opening the Dialog (2 min)

**Steps**:
1. [ ] Look at the top-right corner of the header
2. [ ] Find the Settings button (⚙️ gear icon)
3. [ ] Click the Settings button
4. [ ] Dialog should open immediately

**Expected Results**:
- [ ] Dialog appears centered on screen
- [ ] Dialog has title "Settings" with gear icon
- [ ] Dialog shows 4 tabs: General, API Configuration, Data Management, About
- [ ] General tab is selected by default
- [ ] Dialog is approximately 800px wide
- [ ] Dialog has "Cancel" and "Save" buttons at bottom

**Screenshot Moment**: Take a screenshot of the opened dialog

---

### ✅ Phase 2: Theme Switching - The Main Event! (5 min)

#### Test 1: Current Theme Display
1. [ ] Look at the "Theme" dropdown in General tab
2. [ ] Should show "Light" as current selection
3. [ ] App background is light (white/off-white)

#### Test 2: Switch to Dark Theme 🌙
**Steps**:
1. [ ] Click the Theme dropdown
2. [ ] See three options: Light, Dark, Auto (System)
3. [ ] Select "Dark"

**Expected Results**:
- [ ] Theme changes **IMMEDIATELY** (no page reload!)
- [ ] Entire app turns dark:
  - [ ] Background becomes dark gray (#303030)
  - [ ] Header becomes dark
  - [ ] Sidebar becomes dark
  - [ ] Dialog itself becomes dark
  - [ ] Text is now light colored
  - [ ] All text is still readable
- [ ] Material components (buttons, inputs) have dark styling
- [ ] No flickering or delay

**Screenshot Moment**: Take a screenshot in dark mode!

#### Test 3: Switch to Auto Theme
**Steps**:
1. [ ] Select "Auto (System)" from dropdown

**Expected Results**:
- [ ] Theme follows your Windows color mode
- [ ] If Windows is in dark mode → app is dark
- [ ] If Windows is in light mode → app is light

**To test further**:
- Change your Windows theme: Settings → Personalization → Colors → Choose your mode
- App should update when you switch Windows mode (may need a moment)

#### Test 4: Switch Back to Light Theme
**Steps**:
1. [ ] Select "Light" from dropdown

**Expected Results**:
- [ ] App returns to light theme immediately
- [ ] All colors return to light mode
- [ ] Dialog is light again

**Critical Check**: Theme switching should be **instant** every time!

---

### ✅ Phase 3: General Tab Settings (2 min)

#### Language Selector
1. [ ] Click Language dropdown
2. [ ] See options: English, Español, Français
3. [ ] Select different language
4. [ ] **Note**: Currently UI only (no actual translations)

#### Notification Duration
1. [ ] Find "Default Duration (ms)" field
2. [ ] Current value should be 3000
3. [ ] Change to 5000
4. [ ] Field accepts the change
5. [ ] Try invalid values:
   - [ ] Type -100 (should accept but may not validate)
   - [ ] Type 100000 (very high number)

---

### ✅ Phase 4: API Configuration Tab (3 min)

**Steps**:
1. [ ] Click "API Configuration" tab
2. [ ] Tab content changes

#### URL Validation Tests

**Test 1: Valid URL**
1. [ ] Current URL should be "http://localhost:5213"
2. [ ] No error message visible
3. [ ] "Test Connection" button is enabled

**Test 2: Clear URL (Invalid)**
1. [ ] Clear the entire URL field
2. [ ] Click outside the field (blur)
3. [ ] Error message appears: "Please enter a valid URL"
4. [ ] "Test Connection" button is disabled

**Test 3: Invalid URL**
1. [ ] Type "not-a-url"
2. [ ] Click outside the field
3. [ ] Error message appears
4. [ ] Button remains disabled

**Test 4: Another Valid URL**
1. [ ] Type "https://api.example.com"
2. [ ] Error message disappears
3. [ ] Button becomes enabled

#### Test Connection Feature

**Steps**:
1. [ ] Ensure URL is valid
2. [ ] Click "Test Connection" button

**Expected Results**:
- [ ] Button text changes to "Testing..."
- [ ] Small spinner appears on button
- [ ] Button is disabled during test
- [ ] After ~1 second:
  - [ ] Green notification appears: "Connection successful!" 🎉
  - [ ] Button re-enables
  - [ ] Button text returns to "Test Connection"

**Note**: This is simulated (1-second delay). Ready for real API implementation!

---

### ✅ Phase 5: Data Management Tab (4 min)

**Steps**:
1. [ ] Click "Data Management" tab

#### Export Data Test

**Steps**:
1. [ ] Click "Export All Data" button

**Expected Results**:
- [ ] Browser download starts immediately
- [ ] Check Downloads folder
- [ ] File name format: `qik-studio-backup-2025-10-17.json`
- [ ] Green notification: "Data exported successfully!"

**Verify File Contents**:
1. [ ] Open the downloaded JSON file
2. [ ] Should see:
```json
{
  "version": "1.0.0",
  "settings": { ... },
  "templates": [ ... ],
  "executions": [ ... ],
  "exportDate": "2025-10-17T..."
}
```
3. [ ] JSON is properly formatted (indented)

#### Import Data Test

**Test 1: Valid Import**
1. [ ] Click "Import Data" button
2. [ ] File picker opens
3. [ ] Select the JSON file you just exported
4. [ ] Green notification: "Data imported successfully!"

**Test 2: Invalid File**
1. [ ] Click "Import Data" again
2. [ ] Try selecting a non-JSON file (like .txt or .png)
3. [ ] Red error notification: "Invalid file format..."

---

### ✅ Phase 6: Danger Zone! (2 min)

**⚠️ Warning**: These tests clear data. Proceed carefully!

#### Test 1: Reset Settings (Safe)

**Steps**:
1. [ ] Scroll to "Danger Zone"
2. [ ] Click "Reset Settings" button
3. [ ] Confirmation dialog appears:
   - Message: "Are you sure you want to reset all settings to defaults?"
4. [ ] Click "Cancel"
5. [ ] Nothing happens ✅

**Try Again**:
1. [ ] Click "Reset Settings" again
2. [ ] Click "OK"
3. [ ] Green notification: "Settings reset to defaults!"
4. [ ] Theme returns to "Light" (if you had changed it)
5. [ ] API URL returns to default
6. [ ] Templates are NOT deleted ✅

#### Test 2: Clear All Data (DESTRUCTIVE!)

**⚠️ Only test if you're okay losing templates!**

**Steps**:
1. [ ] Click "Clear All Data" button
2. [ ] **Serious warning** in confirmation:
   - "This will delete all templates, executions, and reset settings"
   - "This action cannot be undone"
3. [ ] Click "Cancel" first
4. [ ] Nothing happens ✅

**If you want to test it**:
1. [ ] Click "Clear All Data" again
2. [ ] Click "OK"
3. [ ] Green notification: "All data cleared successfully!"
4. [ ] All templates gone
5. [ ] All execution history gone
6. [ ] Settings reset to defaults

---

### ✅ Phase 7: About Tab (1 min)

**Steps**:
1. [ ] Click "About" tab

**Verify Content**:
- [ ] Title: "Qik Studio"
- [ ] Version: "1.0.0"
- [ ] Description paragraph
- [ ] Features list with checkmarks:
  - [ ] Template creation and management
  - [ ] One-click template execution
  - [ ] Execution history tracking
  - [ ] Dark mode support
  - [ ] Data export and import
  - [ ] Real-time notifications
- [ ] Keyboard Shortcuts section:
  - [ ] Shortcuts displayed as nice badges (Ctrl + S, etc.)
- [ ] Links (placeholders for now)

**Visual Check**:
- [ ] All text is readable
- [ ] Keyboard shortcut badges look good (gray boxes with monospace font)
- [ ] Icons are visible on buttons

---

### ✅ Phase 8: Dialog Actions (1 min)

#### Test Cancel Button

**Steps**:
1. [ ] Make some changes (change theme to Dark)
2. [ ] Click "Cancel" button

**Expected Results**:
- [ ] Dialog closes immediately
- [ ] NO notification appears
- [ ] Theme change persists (was saved automatically)

#### Test Save Button

**Steps**:
1. [ ] Open settings again (click ⚙️)
2. [ ] Make a change
3. [ ] Click "Save" button

**Expected Results**:
- [ ] Green notification: "Settings saved successfully!"
- [ ] Dialog closes

---

### ✅ Phase 9: Dark Theme Visual Check (3 min)

**Setup**:
1. [ ] Open Settings dialog
2. [ ] Switch to Dark theme
3. [ ] Keep dialog open

**Check Each Element**:

**Dialog Structure**:
- [ ] Dialog header is dark
- [ ] Tab labels are light colored
- [ ] Selected tab has good contrast
- [ ] Dialog background is dark

**Form Fields (General Tab)**:
- [ ] Dropdowns have dark background
- [ ] Dropdown text is light
- [ ] Input fields are dark
- [ ] Hints are visible but subtle

**Buttons (API Tab)**:
- [ ] "Test Connection" button is visible
- [ ] Button text is readable
- [ ] Hover effect works

**Action Sections (Data Management)**:
- [ ] Section backgrounds are dark
- [ ] Border colors are visible
- [ ] Danger zone has red accent
- [ ] Warning text is readable

**About Tab**:
- [ ] Keyboard shortcut badges are dark
- [ ] Badge text is light
- [ ] Feature list bullets are visible

**Dialog Actions**:
- [ ] Cancel button is visible
- [ ] Save button (primary) stands out
- [ ] Border at top of actions is visible

---

### ✅ Phase 10: Keyboard Navigation (1 min)

**Steps**:
1. [ ] Open Settings dialog
2. [ ] Press Tab key repeatedly

**Expected Results**:
- [ ] Focus moves between elements in logical order:
  1. Tab labels
  2. Theme dropdown
  3. Language dropdown
  4. Duration input
  5. Cancel button
  6. Save button
- [ ] Focus indicator is visible
- [ ] Can activate dropdowns with Space/Enter
- [ ] Can close dialog with Escape (if implemented)

---

### ✅ Phase 11: Edge Cases (2 min)

#### Test 1: Very Long URL
1. [ ] Paste a very long URL (200+ characters)
2. [ ] Field should handle it
3. [ ] No layout breakage

#### Test 2: Multiple Opens/Closes
1. [ ] Open settings
2. [ ] Close it (Cancel)
3. [ ] Open again
4. [ ] Close it (Save)
5. [ ] Repeat 3 times
6. [ ] No memory leaks or slowdown

#### Test 3: Fast Theme Switching
1. [ ] Rapidly switch between Light/Dark/Auto
2. [ ] No flickering
3. [ ] No errors in console

---

## 🐛 Bug Tracking

If you find any issues, note them here:

### Visual Issues
- [ ] None found / List any issues:

### Functional Issues
- [ ] None found / List any issues:

### Performance Issues
- [ ] None found / List any issues:

---

## ✅ Final Verification

After all tests:

- [ ] No console errors (F12 → Console tab)
- [ ] No TypeScript errors in VS Code
- [ ] All notifications appeared correctly
- [ ] Theme switching is instant
- [ ] Dark theme looks professional
- [ ] Dialog is responsive
- [ ] All tabs work
- [ ] All buttons work
- [ ] Confirmations work
- [ ] Export downloads file
- [ ] Import accepts JSON

---

## 🎉 Test Results Summary

**Total Tests**: ~50 individual checks  
**Time Spent**: _____ minutes  
**Bugs Found**: _____ (list in Bug Tracking section)  
**Overall Status**: ⭐⭐⭐⭐⭐ (rate 1-5 stars)

### What Worked Well
- 
- 
- 

### What Could Be Improved
- 
- 
- 

---

## 📸 Screenshots Taken

1. [ ] Settings dialog open (light theme)
2. [ ] Settings dialog in dark theme
3. [ ] Theme switching in action
4. [ ] Export file contents
5. [ ] (Optional) Any bugs found

---

## 🚀 Ready for Production?

Based on this testing session:

- [ ] **YES** - Ready to move to Feature 5
- [ ] **NEEDS FIXES** - List issues that must be addressed
- [ ] **MAJOR ISSUES** - Needs significant work

---

## 📝 Notes & Observations

(Use this space for any additional notes)

---

**Test Session Complete!** 🎊

If all tests passed, you're ready to continue with:
- **Feature 5**: Error Boundary Component
- **Feature 6**: HTTP Interceptor

---

*Testing completed: _____________ (date/time)*  
*Tester signature: _____________*
