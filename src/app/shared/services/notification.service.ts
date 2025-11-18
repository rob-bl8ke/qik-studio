import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

/**
 * Centralized notification service using Material Snackbar
 * Provides consistent error, success, and info messages across the app
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  private readonly defaultConfig: MatSnackBarConfig = {
    duration: 4000,
    horizontalPosition: 'end',
    verticalPosition: 'top'
  };

  /**
   * Show success message
   */
  showSuccess(message: string, duration?: number): void {
    this.snackBar.open(message, 'Close', {
      ...this.defaultConfig,
      duration: duration ?? this.defaultConfig.duration,
      panelClass: ['success-snackbar']
    });
  }

  /**
   * Show error message
   */
  showError(message: string, duration?: number): void {
    this.snackBar.open(message, 'Close', {
      ...this.defaultConfig,
      duration: duration ?? this.defaultConfig.duration,
      panelClass: ['error-snackbar']
    });
  }

  /**
   * Show info message
   */
  showInfo(message: string, duration?: number): void {
    this.snackBar.open(message, 'Close', {
      ...this.defaultConfig,
      duration: duration ?? this.defaultConfig.duration,
      panelClass: ['info-snackbar']
    });
  }

  /**
   * Show warning message
   */
  showWarning(message: string, duration?: number): void {
    this.snackBar.open(message, 'Close', {
      ...this.defaultConfig,
      duration: duration ?? this.defaultConfig.duration,
      panelClass: ['warning-snackbar']
    });
  }

  /**
   * Extract user-friendly error message from various error formats
   */
  getErrorMessage(error: unknown): string {
    if (typeof error === 'string') {
      return error;
    }

    if (error instanceof Error) {
      return error.message;
    }

    if (error && typeof error === 'object') {
      // HTTP error response
      if ('error' in error && error.error) {
        const httpError = error.error;
        if (typeof httpError === 'string') {
          return httpError;
        }
        if (httpError && typeof httpError === 'object' && 'message' in httpError) {
          return String(httpError.message);
        }
      }
      
      // API error with message property
      if ('message' in error && typeof error.message === 'string') {
        return error.message;
      }
    }

    return 'An unexpected error occurred';
  }

  /**
   * Show error from caught exception
   */
  showErrorFromException(error: unknown, customMessage?: string): void {
    const message = customMessage ?? this.getErrorMessage(error);
    this.showError(message);
  }
}
