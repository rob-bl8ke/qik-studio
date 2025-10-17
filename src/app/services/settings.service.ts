import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS, ExportData } from '../models/app-settings.interface';

/**
 * Service for managing application settings
 * Persists settings to localStorage and provides reactive updates
 */
@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly STORAGE_KEY = 'qik-studio.settings';
  private readonly TEMPLATES_STORAGE_KEY = 'qik-studio.templates';
  private readonly EXECUTIONS_STORAGE_KEY = 'qik-studio.executions';
  
  private settings$: BehaviorSubject<AppSettings>;

  constructor() {
    const savedSettings = this.loadSettings();
    this.settings$ = new BehaviorSubject<AppSettings>(savedSettings);
  }

  /**
   * Get current settings as an observable
   * @returns Observable that emits current settings and all future updates
   */
  getSettings(): Observable<AppSettings> {
    return this.settings$.asObservable();
  }

  /**
   * Update settings (partial update supported)
   * @param settings Partial settings to update
   */
  updateSettings(settings: Partial<AppSettings>): void {
    const currentSettings = this.settings$.value;
    const updatedSettings: AppSettings = {
      ...currentSettings,
      ...settings,
      // Handle nested notifications object properly
      notifications: {
        ...currentSettings.notifications,
        ...(settings.notifications || {})
      }
    };

    this.settings$.next(updatedSettings);
    this.saveSettings(updatedSettings);
  }

  /**
   * Reset settings to default values
   */
  resetSettings(): void {
    this.settings$.next(DEFAULT_SETTINGS);
    this.saveSettings(DEFAULT_SETTINGS);
  }

  /**
   * Export all data (settings, templates, executions)
   * @returns Export data object ready for JSON serialization
   */
  exportAllData(): ExportData {
    const templates = this.loadFromStorage(this.TEMPLATES_STORAGE_KEY) || [];
    const executions = this.loadFromStorage(this.EXECUTIONS_STORAGE_KEY) || [];
    const currentSettings = this.settings$.value;

    return {
      version: '1.0',
      exportDate: new Date(),
      settings: currentSettings,
      templates: templates,
      executions: executions
    };
  }

  /**
   * Import all data from export file
   * @param data Export data object
   * @returns True if import successful, false otherwise
   */
  importAllData(data: ExportData): boolean {
    try {
      // Validate data structure
      if (!data.version || !data.settings) {
        return false;
      }

      // Import settings
      if (data.settings) {
        this.updateSettings(data.settings);
      }

      // Import templates
      if (data.templates && Array.isArray(data.templates)) {
        this.saveToStorage(this.TEMPLATES_STORAGE_KEY, data.templates);
      }

      // Import executions
      if (data.executions && Array.isArray(data.executions)) {
        this.saveToStorage(this.EXECUTIONS_STORAGE_KEY, data.executions);
      }

      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Clear all application data
   * Removes templates, executions, and resets settings
   */
  clearAllData(): void {
    localStorage.removeItem(this.TEMPLATES_STORAGE_KEY);
    localStorage.removeItem(this.EXECUTIONS_STORAGE_KEY);
    this.resetSettings();
  }

  /**
   * Get current API URL
   * @returns Current Qik API URL
   */
  getApiUrl(): string {
    return this.settings$.value.qikApiUrl;
  }

  /**
   * Get current theme
   * @returns Current theme setting
   */
  getTheme(): 'light' | 'dark' | 'auto' {
    return this.settings$.value.theme;
  }

  // Private helper methods

  /**
   * Load settings from localStorage
   * @returns Saved settings or default settings if none exist
   */
  private loadSettings(): AppSettings {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with defaults to handle new settings added in updates
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          notifications: {
            ...DEFAULT_SETTINGS.notifications,
            ...(parsed.notifications || {})
          }
        };
      }
    } catch (error) {
      console.error('Failed to load settings from localStorage:', error);
    }
    return DEFAULT_SETTINGS;
  }

  /**
   * Save settings to localStorage
   * @param settings Settings to save
   */
  private saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings to localStorage:', error);
    }
  }

  /**
   * Load data from localStorage by key
   * @param key Storage key
   * @returns Parsed data or null
   */
  private loadFromStorage(key: string): any {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      console.error(`Failed to load from localStorage (${key}):`, error);
      return null;
    }
  }

  /**
   * Save data to localStorage by key
   * @param key Storage key
   * @param data Data to save
   */
  private saveToStorage(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to save to localStorage (${key}):`, error);
    }
  }
}
