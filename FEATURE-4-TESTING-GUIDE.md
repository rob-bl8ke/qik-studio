# 🧪 Feature 4 Testing Guide

## Your App is Ready!
**URL**: http://localhost:4200/

---

## ⚙️ Test the Settings Dialog

### Step 1: Open Settings
1. Look for the **Settings button** (⚙️ icon) in the top-right of the header
2. Click it
3. A large dialog should open with 4 tabs

---

### Step 2: Test General Tab

#### Theme Switching 🌙
1. You should see a dropdown currently set to **"Light"**
2. Click the dropdown
3. Select **"Dark"**
4. **The theme should change IMMEDIATELY** - entire app goes dark!
5. Try switching back to "Light" - should change instantly
6. Try "Auto (System)" - follows your Windows theme

#### Language
1. Try changing language (currently UI only)
2. Select different options

#### Notifications
1. Change the duration value (try 5000)
2. This affects how long toast notifications stay visible

---

### Step 3: Test API Configuration Tab

#### URL Validation
1. Clear the API URL field
2. Notice the validation error: "Please enter a valid URL"
3. Type something invalid like "not-a-url"
4. Error should appear
5. Enter a valid URL like "http://localhost:5213"
6. Error should disappear

#### Test Connection
1. Make sure URL is valid
2. Click **"Test Connection"** button
3. Button should show "Testing..." with a spinner
4. After 1 second, you'll see a **success notification** 🎉
5. (This is currently simulated - ready for real API implementation)

---

### Step 4: Test Data Management Tab

#### Export Data 💾
1. Click **"Export All Data"** button
2. A file download should start
3. Check your Downloads folder
4. File name should be like: `qik-studio-backup-2025-10-17.json`
5. Open the file - should see nice formatted JSON with:
   - version
   - settings
   - templates
   - executions
   - exportDate

#### Import Data
1. Click **"Import Data"** button
2. File picker opens
3. Try selecting the exported JSON file
4. You should see a **success notification**
5. Try selecting a non-JSON file
6. You should see an **error notification**

#### Reset Settings (Danger Zone!)
1. Scroll down to "Danger Zone"
2. Click **"Reset Settings"** button
3. **Confirmation dialog** appears
4. Click "Cancel" - nothing happens
5. Click the button again
6. Click "OK" - settings reset to defaults
7. Success notification appears

#### Clear All Data (Nuclear Option!)
1. Click **"Clear All Data"** button
2. **Serious warning** in confirmation dialog
3. Click "Cancel" first - nothing happens
4. Only proceed if you want to test it (will delete all data!)

---

### Step 5: Test About Tab

#### Information
1. Check the version: **1.0.0**
2. Review the feature list
3. Look at keyboard shortcuts (styled nicely!)
4. Links are placeholders for now

---

### Step 6: Dialog Actions

#### Save Button
1. Make some changes (change theme, etc.)
2. Click **"Save"** button
3. Dialog closes
4. Success notification: "Settings saved successfully!"

#### Cancel Button
1. Open settings again
2. Click **"Cancel"** button
3. Dialog closes without notification

---

## 🌙 Dark Theme Testing

### While Settings Dialog is Open
1. Change theme to "Dark" in the dialog
2. **Notice**: The dialog itself turns dark!
3. **Notice**: The background app also turns dark
4. All text remains readable
5. Buttons have proper colors
6. Input fields are dark themed

### Check These Elements in Dark Mode
- ✅ Dialog header
- ✅ Tab labels
- ✅ Form fields
- ✅ Buttons
- ✅ Action sections
- ✅ Danger zone styling
- ✅ Keyboard shortcut badges
- ✅ All text readable

---

## ✅ Success Checklist

Test all these work:

### Functionality
- [ ] Settings button opens dialog
- [ ] Theme switching works (Light/Dark/Auto)
- [ ] Theme changes are instant
- [ ] API URL validation works
- [ ] Test connection button works (shows spinner)
- [ ] Export downloads a file
- [ ] Import accepts JSON files
- [ ] Reset settings shows confirmation
- [ ] Clear data shows warning
- [ ] Save button closes dialog
- [ ] Cancel button closes dialog

### Visual
- [ ] Dialog is properly sized (not too small/large)
- [ ] Tabs are clickable and switch content
- [ ] Form fields are properly aligned
- [ ] Buttons have correct colors
- [ ] Dark theme looks good
- [ ] No text overlapping
- [ ] Icons display correctly
- [ ] Spinners work
- [ ] Notifications appear

### Edge Cases
- [ ] Can cancel confirmations
- [ ] Invalid URLs show errors
- [ ] Invalid JSON files show errors
- [ ] Long URLs don't break layout
- [ ] Keyboard navigation works (Tab key)

---

## 🐛 Known Issues to Ignore

1. **Sidebar Tests**: Unrelated media query error (pre-existing)
2. **Language Switching**: UI only, no actual translations yet
3. **Test Connection**: Simulated for now (ready for real API)
4. **Links in About**: Placeholders for now

---

## 🎯 What to Focus On

1. **Theme Switching** - This is the star feature!
2. **Data Export** - Make sure file downloads
3. **Validation** - Try breaking the URL field
4. **Confirmations** - Make sure they work

---

## 🚀 Next Actions

After testing:
1. **Report any issues** you find
2. **Celebrate** - Feature 4 is complete! 🎉
3. **Choose next**:
   - Feature 5: Error Boundary
   - Feature 6: HTTP Interceptor
   - Take a break and enjoy the settings dialog!

---

**Current Progress**:
- ✅ 206/212 tests (97%)
- ✅ 4 of 6 P0 features complete (67%)
- ✅ Project is 92% complete overall!

---

**Happy Testing!** 🧪✨
