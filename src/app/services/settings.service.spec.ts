import { TestBed } from '@angular/core/testing';
import { SettingsService } from './settings.service';
import { AppSettings, DEFAULT_SETTINGS } from '../models/app-settings.interface';

describe('SettingsService', () => {
  let service: SettingsService;
  const STORAGE_KEY = 'qik-studio.settings';

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [SettingsService]
    });

    service = TestBed.inject(SettingsService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('Service Creation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should initialize with default settings when no saved settings exist', (done) => {
      service.getSettings().subscribe(settings => {
        expect(settings).toEqual(DEFAULT_SETTINGS);
        done();
      });
    });

    it('should load saved settings from localStorage on initialization', () => {
      const customSettings: AppSettings = {
        ...DEFAULT_SETTINGS,
        theme: 'dark',
        qikApiUrl: 'https://api.example.com'
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customSettings));

      // Create new service instance to trigger initialization
      const newService = new SettingsService();

      newService.getSettings().subscribe(settings => {
        expect(settings.theme).toBe('dark');
        expect(settings.qikApiUrl).toBe('https://api.example.com');
      });
    });
  });

  describe('getSettings()', () => {
    it('should return observable of current settings', (done) => {
      service.getSettings().subscribe(settings => {
        expect(settings).toBeDefined();
        expect(settings.theme).toBeDefined();
        expect(settings.qikApiUrl).toBeDefined();
        done();
      });
    });

    it('should emit updated values when settings change', (done) => {
      const emissions: AppSettings[] = [];

      service.getSettings().subscribe(settings => {
        emissions.push(settings);

        if (emissions.length === 2) {
          expect(emissions[0].theme).toBe('light');
          expect(emissions[1].theme).toBe('dark');
          done();
        }
      });

      // Trigger update
      setTimeout(() => {
        service.updateSettings({ theme: 'dark' });
      }, 10);
    });
  });

  describe('updateSettings()', () => {
    it('should update partial settings', (done) => {
      service.updateSettings({ theme: 'dark' });

      service.getSettings().subscribe(settings => {
        expect(settings.theme).toBe('dark');
        expect(settings.qikApiUrl).toBe(DEFAULT_SETTINGS.qikApiUrl); // unchanged
        done();
      });
    });

    it('should persist updated settings to localStorage', () => {
      service.updateSettings({ theme: 'dark', qikApiUrl: 'https://api.test.com' });

      const saved = localStorage.getItem(STORAGE_KEY);
      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      expect(parsed.theme).toBe('dark');
      expect(parsed.qikApiUrl).toBe('https://api.test.com');
    });

    it('should merge partial updates with existing settings', (done) => {
      service.updateSettings({ theme: 'dark' });
      service.updateSettings({ qikApiUrl: 'https://new-api.com' });

      service.getSettings().subscribe(settings => {
        expect(settings.theme).toBe('dark'); // from first update
        expect(settings.qikApiUrl).toBe('https://new-api.com'); // from second update
        done();
      });
    });

    it('should update nested notification settings', (done) => {
      service.updateSettings({
        notifications: {
          enabled: false,
          duration: 5000
        }
      });

      service.getSettings().subscribe(settings => {
        expect(settings.notifications.enabled).toBe(false);
        expect(settings.notifications.duration).toBe(5000);
        done();
      });
    });
  });

  describe('resetSettings()', () => {
    it('should restore default settings', (done) => {
      // First change settings
      service.updateSettings({ theme: 'dark', qikApiUrl: 'https://custom.com' });

      // Then reset
      service.resetSettings();

      service.getSettings().subscribe(settings => {
        expect(settings).toEqual(DEFAULT_SETTINGS);
        done();
      });
    });

    it('should clear settings from localStorage', () => {
      service.updateSettings({ theme: 'dark' });
      expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();

      service.resetSettings();
      
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : null;
      expect(parsed).toEqual(DEFAULT_SETTINGS);
    });
  });

  describe('Theme Settings', () => {
    it('should update theme to dark', (done) => {
      service.updateSettings({ theme: 'dark' });

      service.getSettings().subscribe(settings => {
        expect(settings.theme).toBe('dark');
        done();
      });
    });

    it('should update theme to auto', (done) => {
      service.updateSettings({ theme: 'auto' });

      service.getSettings().subscribe(settings => {
        expect(settings.theme).toBe('auto');
        done();
      });
    });
  });

  describe('API URL Configuration', () => {
    it('should update API URL', (done) => {
      const newUrl = 'https://production-api.example.com';
      service.updateSettings({ qikApiUrl: newUrl });

      service.getSettings().subscribe(settings => {
        expect(settings.qikApiUrl).toBe(newUrl);
        done();
      });
    });

    it('should persist API URL changes', () => {
      const newUrl = 'https://api.qikstudio.com';
      service.updateSettings({ qikApiUrl: newUrl });

      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(saved!);
      expect(parsed.qikApiUrl).toBe(newUrl);
    });
  });

  describe('Data Management', () => {
    it('should export all data including settings', () => {
      service.updateSettings({ theme: 'dark' });

      const exportData = service.exportAllData();

      expect(exportData).toBeDefined();
      expect(exportData.version).toBe('1.0');
      expect(exportData.exportDate).toBeInstanceOf(Date);
      expect(exportData.settings.theme).toBe('dark');
      expect(exportData.templates).toBeDefined();
      expect(exportData.executions).toBeDefined();
    });

    it('should create downloadable JSON blob for export', () => {
      const exportData = service.exportAllData();
      const json = JSON.stringify(exportData, null, 2);

      expect(json).toContain('"version": "1.0"');
      expect(json).toContain('"settings"');
      expect(json).toContain('"templates"');
    });
  });

  describe('LocalStorage Persistence', () => {
    it('should save settings to correct localStorage key', () => {
      service.updateSettings({ theme: 'dark' });

      const saved = localStorage.getItem(STORAGE_KEY);
      expect(saved).toBeTruthy();
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid json{');

      const newService = new SettingsService();
      
      newService.getSettings().subscribe(settings => {
        // Should fall back to defaults
        expect(settings).toEqual(DEFAULT_SETTINGS);
      });
    });

    it('should handle missing localStorage data', () => {
      localStorage.removeItem(STORAGE_KEY);

      const newService = new SettingsService();
      
      newService.getSettings().subscribe(settings => {
        expect(settings).toEqual(DEFAULT_SETTINGS);
      });
    });
  });
});
