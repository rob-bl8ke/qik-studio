import { Injectable } from '@angular/core';
import { SettingsService } from './settings.service';

/**
 * Service for managing application theme
 * Supports light, dark, and auto (system preference) themes
 */
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private currentTheme: 'light' | 'dark' | 'auto' = 'light';
  private readonly DARK_THEME_CLASS = 'dark-theme';
  private readonly LIGHT_THEME_CLASS = 'light-theme';

  constructor(private settingsService: SettingsService) {
    // Theme initialization is done explicitly by AppComponent
    // Don't initialize here to avoid circular dependency issues
  }

  /**
   * Initialize theme from settings
   * Should be called on app startup
   */
  initializeTheme(): void {
    this.settingsService.getSettings().subscribe(settings => {
      this.setTheme(settings.theme);
    });
  }

  /**
   * Set the application theme
   * @param theme Theme to apply ('light', 'dark', or 'auto')
   */
  setTheme(theme: 'light' | 'dark' | 'auto'): void {
    this.currentTheme = theme;

    // Remove existing theme classes
    document.body.classList.remove(this.DARK_THEME_CLASS, this.LIGHT_THEME_CLASS);

    // Determine which theme to apply
    let themeToApply: 'light' | 'dark';

    if (theme === 'auto') {
      // Use system preference
      themeToApply = this.getSystemPreference() ? 'dark' : 'light';
    } else {
      themeToApply = theme;
    }

    // Apply theme class
    if (themeToApply === 'dark') {
      document.body.classList.add(this.DARK_THEME_CLASS);
    } else {
      document.body.classList.add(this.LIGHT_THEME_CLASS);
    }

    // Save to settings
    this.settingsService.updateSettings({ theme });

    // Listen for system preference changes if auto mode
    if (theme === 'auto') {
      this.watchSystemPreference();
    }
  }

  /**
   * Get current theme setting
   * @returns Current theme ('light', 'dark', or 'auto')
   */
  getCurrentTheme(): 'light' | 'dark' | 'auto' {
    return this.currentTheme;
  }

  /**
   * Check if dark mode is currently active
   * @returns True if dark theme is applied, false otherwise
   */
  isDarkMode(): boolean {
    return document.body.classList.contains(this.DARK_THEME_CLASS);
  }

  /**
   * Toggle between light and dark themes
   * Does nothing if theme is set to 'auto'
   */
  toggleTheme(): void {
    if (this.currentTheme === 'auto') {
      // Don't toggle when in auto mode
      return;
    }

    const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  /**
   * Get system color scheme preference
   * @returns True if system prefers dark mode, false otherwise
   */
  getSystemPreference(): boolean {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  }

  /**
   * Watch for system preference changes and update theme accordingly
   * Only active when theme is set to 'auto'
   */
  private watchSystemPreference(): void {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', (e) => {
        if (this.currentTheme === 'auto') {
          this.setTheme('auto'); // Reapply auto theme
        }
      });
    }
    // Legacy browsers
    else if ((mediaQuery as any).addListener) {
      (mediaQuery as any).addListener((e: MediaQueryListEvent) => {
        if (this.currentTheme === 'auto') {
          this.setTheme('auto');
        }
      });
    }
  }
}
