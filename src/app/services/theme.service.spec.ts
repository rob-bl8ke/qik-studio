import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { SettingsService } from './settings.service';
import { of } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS } from '../models/app-settings.interface';

describe('ThemeService', () => {
  let service: ThemeService;
  let settingsServiceSpy: jasmine.SpyObj<SettingsService>;
  let mockSettings: AppSettings;

  beforeEach(() => {
    mockSettings = { ...DEFAULT_SETTINGS };
    
    const spy = jasmine.createSpyObj('SettingsService', [
      'getSettings',
      'updateSettings',
      'getTheme'
    ]);
    spy.getSettings.and.returnValue(of(mockSettings));
    spy.getTheme.and.returnValue(mockSettings.theme);

    TestBed.configureTestingModule({
      providers: [
        ThemeService,
        { provide: SettingsService, useValue: spy }
      ]
    });

    service = TestBed.inject(ThemeService);
    settingsServiceSpy = TestBed.inject(SettingsService) as jasmine.SpyObj<SettingsService>;

    // Clear any theme classes before each test
    document.body.classList.remove('dark-theme', 'light-theme');
  });

  afterEach(() => {
    // Clean up theme classes after each test
    document.body.classList.remove('dark-theme', 'light-theme');
  });

  describe('Service Creation', () => {
    it('should be created', () => {
      expect(service).toBeTruthy();
    });

    it('should not initialize theme automatically on creation', () => {
      // Theme should default to 'light' but not apply any classes
      // This is to avoid circular dependency with SettingsService
      const newService = new ThemeService(settingsServiceSpy);
      
      expect(newService.getCurrentTheme()).toBe('light');
      // No theme classes should be applied until initializeTheme() is called
      expect(document.body.classList.contains('dark-theme')).toBe(false);
      expect(document.body.classList.contains('light-theme')).toBe(false);
    });

    it('should initialize theme when explicitly called', () => {
      mockSettings.theme = 'dark';
      settingsServiceSpy.getSettings.and.returnValue(of(mockSettings));
      
      const newService = new ThemeService(settingsServiceSpy);
      newService.initializeTheme();
      
      expect(document.body.classList.contains('dark-theme')).toBe(true);
    });
  });

  describe('setTheme()', () => {
    it('should set light theme', () => {
      service.setTheme('light');
      
      expect(document.body.classList.contains('light-theme')).toBe(true);
      expect(document.body.classList.contains('dark-theme')).toBe(false);
      expect(settingsServiceSpy.updateSettings).toHaveBeenCalledWith({ theme: 'light' });
    });

    it('should set dark theme', () => {
      service.setTheme('dark');
      
      expect(document.body.classList.contains('dark-theme')).toBe(true);
      expect(document.body.classList.contains('light-theme')).toBe(false);
      expect(settingsServiceSpy.updateSettings).toHaveBeenCalledWith({ theme: 'dark' });
    });

    it('should remove old theme when switching', () => {
      service.setTheme('light');
      expect(document.body.classList.contains('light-theme')).toBe(true);
      
      service.setTheme('dark');
      expect(document.body.classList.contains('light-theme')).toBe(false);
      expect(document.body.classList.contains('dark-theme')).toBe(true);
    });

    it('should handle auto theme based on system preference', () => {
      // Mock window.matchMedia for dark mode
      const mockMatchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: true, // System prefers dark mode
        media: '(prefers-color-scheme: dark)',
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener')
      } as any);
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: mockMatchMedia
      });
      
      service.setTheme('auto');
      
      expect(document.body.classList.contains('dark-theme')).toBe(true);
      expect(settingsServiceSpy.updateSettings).toHaveBeenCalledWith({ theme: 'auto' });
    });

    it('should apply light theme when system preference is light', () => {
      // Mock window.matchMedia for light mode
      const mockMatchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: false, // System prefers light mode
        media: '(prefers-color-scheme: dark)',
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener')
      } as any);
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: mockMatchMedia
      });
      
      service.setTheme('auto');
      
      expect(document.body.classList.contains('light-theme')).toBe(true);
      expect(document.body.classList.contains('dark-theme')).toBe(false);
    });
  });

  describe('getCurrentTheme()', () => {
    it('should return current theme', () => {
      service.setTheme('dark');
      
      expect(service.getCurrentTheme()).toBe('dark');
    });

    it('should return light by default', () => {
      expect(service.getCurrentTheme()).toBe('light');
    });
  });

  describe('isDarkMode()', () => {
    it('should return true when dark theme is active', () => {
      service.setTheme('dark');
      
      expect(service.isDarkMode()).toBe(true);
    });

    it('should return false when light theme is active', () => {
      service.setTheme('light');
      
      expect(service.isDarkMode()).toBe(false);
    });

    it('should reflect system preference when auto is selected', () => {
      const mockMatchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener')
      } as any);
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: mockMatchMedia
      });
      
      service.setTheme('auto');
      
      expect(service.isDarkMode()).toBe(true);
    });
  });

  describe('toggleTheme()', () => {
    it('should toggle from light to dark', () => {
      service.setTheme('light');
      service.toggleTheme();
      
      expect(service.getCurrentTheme()).toBe('dark');
      expect(document.body.classList.contains('dark-theme')).toBe(true);
    });

    it('should toggle from dark to light', () => {
      service.setTheme('dark');
      service.toggleTheme();
      
      expect(service.getCurrentTheme()).toBe('light');
      expect(document.body.classList.contains('light-theme')).toBe(true);
    });

    it('should not toggle when theme is auto', () => {
      service.setTheme('auto');
      const themeBefore = service.getCurrentTheme();
      
      service.toggleTheme();
      
      expect(service.getCurrentTheme()).toBe(themeBefore);
    });
  });

  describe('System Preference Detection', () => {
    it('should detect system dark mode preference', () => {
      const mockMatchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: true,
        media: '(prefers-color-scheme: dark)',
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener')
      } as any);
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: mockMatchMedia
      });
      
      const prefersDark = service.getSystemPreference();
      
      expect(prefersDark).toBe(true);
    });

    it('should detect system light mode preference', () => {
      const mockMatchMedia = jasmine.createSpy('matchMedia').and.returnValue({
        matches: false,
        media: '(prefers-color-scheme: dark)',
        addEventListener: jasmine.createSpy('addEventListener'),
        removeEventListener: jasmine.createSpy('removeEventListener')
      } as any);
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        configurable: true,
        value: mockMatchMedia
      });
      
      const prefersDark = service.getSystemPreference();
      
      expect(prefersDark).toBe(false);
    });
  });
});
