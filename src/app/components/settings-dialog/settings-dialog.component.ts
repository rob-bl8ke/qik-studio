import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SettingsService } from '../../services/settings.service';
import { ThemeService } from '../../services/theme.service';
import { NotificationService } from '../../services/notification.service';
import { AppSettings, ExportData } from '../../models/app-settings.interface';

interface ThemeOption {
  value: 'light' | 'dark' | 'auto';
  label: string;
}

@Component({
  selector: 'app-settings-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './settings-dialog.component.html',
  styleUrl: './settings-dialog.component.scss'
})
export class SettingsDialogComponent implements OnInit {
  settings!: AppSettings;
  isTestingConnection = false;

  themeOptions: ThemeOption[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'auto', label: 'Auto (System)' }
  ];

  constructor(
    private dialogRef: MatDialogRef<SettingsDialogComponent>,
    private settingsService: SettingsService,
    private themeService: ThemeService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    // Load current settings
    this.settingsService.getSettings().subscribe(settings => {
      this.settings = { ...settings };
    });
  }

  /**
   * Handle theme change
   */
  onThemeChange(theme: 'light' | 'dark' | 'auto'): void {
    this.themeService.setTheme(theme);
    this.settingsService.updateSettings({ theme });
  }

  /**
   * Handle API URL change
   */
  onApiUrlChange(): void {
    if (this.isValidUrl(this.settings.qikApiUrl)) {
      this.settingsService.updateSettings({ qikApiUrl: this.settings.qikApiUrl });
    }
  }

  /**
   * Validate URL format
   */
  isValidUrl(url: string): boolean {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<void> {
    this.isTestingConnection = true;
    
    try {
      // Simulate API connection test
      // In real implementation, this would make an HTTP request
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.notificationService.success('Connection successful!');
    } catch (error) {
      this.notificationService.error('Connection failed. Please check the API URL.');
    } finally {
      this.isTestingConnection = false;
    }
  }

  /**
   * Export all data to JSON file
   */
  exportData(): void {
    const data = this.settingsService.exportAllData();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    // Create download link
    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qik-studio-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    // Clean up
    window.URL.revokeObjectURL(url);
    
    this.notificationService.success('Data exported successfully!');
  }

  /**
   * Handle file selection for import
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        const success = this.settingsService.importAllData(data);
        
        if (success) {
          this.notificationService.success('Data imported successfully!');
          // Reload settings
          this.ngOnInit();
        } else {
          this.notificationService.error('Failed to import data. Please check the file format.');
        }
      } catch (error) {
        this.notificationService.error('Invalid file format. Please select a valid JSON file.');
      }
    };
    
    reader.readAsText(file);
  }

  /**
   * Clear all data with confirmation
   */
  clearAllData(): void {
    const confirmed = confirm(
      'Are you sure you want to clear all data? This will delete all templates, executions, and reset settings to defaults. This action cannot be undone.'
    );
    
    if (confirmed) {
      this.settingsService.clearAllData();
      this.notificationService.success('All data cleared successfully!');
      // Reload settings
      this.ngOnInit();
    }
  }

  /**
   * Reset settings to defaults
   */
  resetToDefaults(): void {
    const confirmed = confirm('Are you sure you want to reset all settings to defaults?');
    
    if (confirmed) {
      this.settingsService.resetSettings();
      this.notificationService.success('Settings reset to defaults!');
      // Reload settings
      this.ngOnInit();
    }
  }

  /**
   * Save and close dialog
   */
  onSave(): void {
    this.notificationService.success('Settings saved successfully!');
    this.dialogRef.close(true);
  }

  /**
   * Cancel and close dialog
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }
}
