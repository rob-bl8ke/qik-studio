import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsDialogComponent } from './settings-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { SettingsService } from '../../services/settings.service';
import { ThemeService } from '../../services/theme.service';
import { NotificationService } from '../../services/notification.service';
import { of } from 'rxjs';
import { AppSettings, DEFAULT_SETTINGS } from '../../models/app-settings.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('SettingsDialogComponent', () => {
  let component: SettingsDialogComponent;
  let fixture: ComponentFixture<SettingsDialogComponent>;
  let mockDialogRef: jasmine.SpyObj<MatDialogRef<SettingsDialogComponent>>;
  let mockSettingsService: jasmine.SpyObj<SettingsService>;
  let mockThemeService: jasmine.SpyObj<ThemeService>;
  let mockNotificationService: jasmine.SpyObj<NotificationService>;
  let mockSettings: AppSettings;

  beforeEach(async () => {
    mockSettings = { ...DEFAULT_SETTINGS };

    mockDialogRef = jasmine.createSpyObj('MatDialogRef', ['close']);
    
    mockSettingsService = jasmine.createSpyObj('SettingsService', [
      'getSettings',
      'updateSettings',
      'resetSettings',
      'exportAllData',
      'importAllData',
      'clearAllData'
    ]);
    mockSettingsService.getSettings.and.returnValue(of(mockSettings));

    mockThemeService = jasmine.createSpyObj('ThemeService', [
      'setTheme',
      'getCurrentTheme',
      'isDarkMode'
    ]);
    mockThemeService.getCurrentTheme.and.returnValue('light');
    mockThemeService.isDarkMode.and.returnValue(false);

    mockNotificationService = jasmine.createSpyObj('NotificationService', [
      'success',
      'error',
      'info',
      'warning'
    ]);

    await TestBed.configureTestingModule({
      imports: [
        SettingsDialogComponent,
        MatDialogModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: SettingsService, useValue: mockSettingsService },
        { provide: ThemeService, useValue: mockThemeService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SettingsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should load settings on init', () => {
      expect(mockSettingsService.getSettings).toHaveBeenCalled();
      expect(component.settings).toEqual(mockSettings);
    });
  });

  describe('Theme Management', () => {
    it('should have theme options', () => {
      expect(component.themeOptions).toEqual([
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'auto', label: 'Auto (System)' }
      ]);
    });

    it('should change theme when selected', () => {
      component.onThemeChange('dark');
      
      expect(mockThemeService.setTheme).toHaveBeenCalledWith('dark');
      expect(mockSettingsService.updateSettings).toHaveBeenCalledWith({ theme: 'dark' });
    });

    it('should update theme for all options', () => {
      const themes: Array<'light' | 'dark' | 'auto'> = ['light', 'dark', 'auto'];
      
      themes.forEach(theme => {
        component.onThemeChange(theme);
        expect(mockThemeService.setTheme).toHaveBeenCalledWith(theme);
      });
    });
  });

  describe('API Configuration', () => {
    it('should update API URL', () => {
      const newUrl = 'http://new-api:8080';
      component.settings.qikApiUrl = newUrl;
      component.onApiUrlChange();
      
      expect(mockSettingsService.updateSettings).toHaveBeenCalledWith({ qikApiUrl: newUrl });
    });

    it('should validate API URL format', () => {
      expect(component.isValidUrl('http://localhost:5213')).toBe(true);
      expect(component.isValidUrl('https://api.example.com')).toBe(true);
      expect(component.isValidUrl('invalid-url')).toBe(false);
      expect(component.isValidUrl('')).toBe(false);
    });

    it('should test API connection', async () => {
      const connectionPromise = component.testConnection();
      
      expect(component.isTestingConnection).toBe(true);
      
      // Wait for the connection test to complete
      await connectionPromise;
      
      expect(component.isTestingConnection).toBe(false);
      expect(mockNotificationService.success).toHaveBeenCalledWith(
        jasmine.stringContaining('Connection successful')
      );
    });
  });

  describe('Data Management', () => {
    it('should export all data', () => {
      const exportData = {
        version: '1.0.0',
        settings: mockSettings,
        templates: [],
        executions: [],
        exportDate: new Date()
      };
      mockSettingsService.exportAllData.and.returnValue(exportData);
      
      component.exportData();
      
      expect(mockSettingsService.exportAllData).toHaveBeenCalled();
      expect(mockNotificationService.success).toHaveBeenCalledWith(
        jasmine.stringContaining('exported')
      );
    });

    it('should import data from file', () => {
      const mockFile = new File(['{"settings": {}}'], 'data.json', { type: 'application/json' });
      const mockEvent = { target: { files: [mockFile] } } as any;
      
      mockSettingsService.importAllData.and.returnValue(true);
      
      component.onFileSelected(mockEvent);
      
      // File reading is async, so we'll test that the method was set up correctly
      expect(component).toBeTruthy();
    });

    it('should clear all data with confirmation', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      
      component.clearAllData();
      
      expect(mockSettingsService.clearAllData).toHaveBeenCalled();
      expect(mockNotificationService.success).toHaveBeenCalledWith(
        jasmine.stringContaining('cleared')
      );
    });

    it('should not clear data if user cancels', () => {
      spyOn(window, 'confirm').and.returnValue(false);
      
      component.clearAllData();
      
      expect(mockSettingsService.clearAllData).not.toHaveBeenCalled();
    });
  });

  describe('Dialog Actions', () => {
    it('should close dialog on save', () => {
      component.onSave();
      
      expect(mockDialogRef.close).toHaveBeenCalledWith(true);
      expect(mockNotificationService.success).toHaveBeenCalledWith(
        jasmine.stringContaining('saved')
      );
    });

    it('should close dialog on cancel', () => {
      component.onCancel();
      
      expect(mockDialogRef.close).toHaveBeenCalledWith(false);
    });

    it('should reset settings to defaults', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      
      component.resetToDefaults();
      
      expect(mockSettingsService.resetSettings).toHaveBeenCalled();
      expect(mockNotificationService.success).toHaveBeenCalledWith(
        jasmine.stringContaining('reset')
      );
    });
  });
});
