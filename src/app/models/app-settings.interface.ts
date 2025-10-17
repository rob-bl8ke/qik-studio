/**
 * Application settings model
 * Persisted to localStorage
 */
export interface AppSettings {
  /**
   * UI theme selection
   * - 'light': Light theme
   * - 'dark': Dark theme
   * - 'auto': Follows system preference
   */
  theme: 'light' | 'dark' | 'auto';

  /**
   * Qik API base URL
   * Default: http://localhost:5213
   */
  qikApiUrl: string;

  /**
   * Application language (future use)
   * Default: 'en'
   */
  language: string;

  /**
   * Notification preferences
   */
  notifications: {
    /**
     * Whether notifications are enabled
     */
    enabled: boolean;

    /**
     * Default notification duration in milliseconds
     */
    duration: number;
  };
}

/**
 * Default application settings
 */
export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  qikApiUrl: 'http://localhost:5213',
  language: 'en',
  notifications: {
    enabled: true,
    duration: 3000
  }
};

/**
 * Export data format for templates and executions
 */
export interface ExportData {
  version: string;
  exportDate: Date;
  settings: AppSettings;
  templates: any[]; // Template[] imported from template.service
  executions: any[]; // TemplateExecution[] imported from template.service
}
