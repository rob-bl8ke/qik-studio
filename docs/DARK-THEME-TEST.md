# 🌙 Dark Theme Testing Guide

## Current State
✅ App is running at http://localhost:4200/  
✅ Theme service is working  
✅ Default theme: **Light** (as designed)

---

## How to Switch to Dark Theme

### Option 1: Browser Console (Quick Test)

1. **Open Browser DevTools**
   - Press `F12` or `Ctrl+Shift+I`
   - Go to the **Console** tab

2. **Run this code to switch to Dark Theme:**

```javascript
// Update localStorage with dark theme setting
localStorage.setItem('qik-studio.settings', JSON.stringify({
  theme: 'dark',
  qikApiUrl: 'http://localhost:5213',
  language: 'en',
  notifications: { enabled: true, duration: 3000 }
}));

// Reload the page to apply
location.reload();
```

3. **The page will reload with dark theme! 🌙**

---

### Option 2: Test Auto Theme (System Preference)

```javascript
// Set theme to follow your OS setting
localStorage.setItem('qik-studio.settings', JSON.stringify({
  theme: 'auto',
  qikApiUrl: 'http://localhost:5213',
  language: 'en',
  notifications: { enabled: true, duration: 3000 }
}));

location.reload();
```

Now the theme will follow your Windows dark/light mode setting!

---

### Option 3: Manually Toggle Theme Classes (Temporary)

If you just want to see what dark theme looks like without reloading:

```javascript
// Remove light theme, add dark theme
document.body.classList.remove('light-theme');
document.body.classList.add('dark-theme');
```

**Note:** This won't persist - it's just for quick visual testing.

---

## What You Should See

### 🌞 Light Theme (Current)
- Background: #fafafa (very light gray)
- Surface: #ffffff (white)
- Text: Dark (rgba(0, 0, 0, 0.87))
- Cards: White with subtle shadow

### 🌙 Dark Theme (After switching)
- Background: #303030 (dark gray)
- Surface: #424242 (medium dark gray)
- Text: Light (rgba(255, 255, 255, 0.87))
- Cards: Dark with Material elevation

---

## Components to Check in Dark Mode

✅ **Header** - Should have dark toolbar  
✅ **Sidebar** - Dark drawer with light text  
✅ **Template Cards** - Dark cards with proper contrast  
✅ **Forms** - Dark input fields  
✅ **Tables** - Dark rows with hover effects  
✅ **Buttons** - Proper Material dark theme colors

---

## Verify It's Working

### Check in Console:
```javascript
// See current theme
document.body.classList;
// Should contain either 'light-theme' or 'dark-theme'

// Check localStorage
JSON.parse(localStorage.getItem('qik-studio.settings'));
// Should show theme: 'dark'
```

---

## Switch Back to Light Theme

```javascript
localStorage.setItem('qik-studio.settings', JSON.stringify({
  theme: 'light',
  qikApiUrl: 'http://localhost:5213',
  language: 'en',
  notifications: { enabled: true, duration: 3000 }
}));

location.reload();
```

---

## 🎯 Next Steps

Once you verify dark theme works:
1. **Feature 4: Settings Dialog** - Will add a proper UI toggle
2. Users can switch themes without using console
3. Settings persist automatically

---

## Troubleshooting

**Theme not changing?**
- Make sure you reloaded the page after changing localStorage
- Check browser console for errors
- Verify `ThemeService.initializeTheme()` is being called

**Colors look wrong?**
- Check `styles.scss` has the `.dark-theme` CSS
- Inspect elements to see if classes are applied
- Check for CSS specificity issues

---

**Current Status**: Ready to test! Open console and paste the dark theme code. 🚀
