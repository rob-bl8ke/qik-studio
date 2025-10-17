import { Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

/**
 * Service for displaying toast notifications to users
 * Uses Angular Material's MatSnackBar component
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  // Default configuration values
  private readonly DEFAULT_DURATION = 3000;
  private readonly ERROR_DURATION = 5000;
  private readonly WARNING_DURATION = 4000;
  private readonly DEFAULT_ACTION = 'Close';

  constructor(private snackBar: MatSnackBar) {}

  /**
   * Show a success notification
   * @param message The message to display
   * @param action The action button text (default: 'Close')
   * @param duration Duration in milliseconds (default: 3000)
   */
  success(message: string, action: string = this.DEFAULT_ACTION, duration: number = this.DEFAULT_DURATION): void {
    const config: MatSnackBarConfig = {
      duration: duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    };

    this.snackBar.open(message, action, config);
  }

  /**
   * Show an error notification
   * @param message The error message to display
   * @param action The action button text (default: 'Close')
   * @param duration Duration in milliseconds (default: 5000)
   */
  error(message: string, action: string = this.DEFAULT_ACTION, duration: number = this.ERROR_DURATION): void {
    const config: MatSnackBarConfig = {
      duration: duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    };

    this.snackBar.open(message, action, config);
  }

  /**
   * Show an info notification
   * @param message The info message to display
   * @param action The action button text (default: 'Close')
   * @param duration Duration in milliseconds (default: 3000)
   */
  info(message: string, action: string = this.DEFAULT_ACTION, duration: number = this.DEFAULT_DURATION): void {
    const config: MatSnackBarConfig = {
      duration: duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    };

    this.snackBar.open(message, action, config);
  }

  /**
   * Show a warning notification
   * @param message The warning message to display
   * @param action The action button text (default: 'Close')
   * @param duration Duration in milliseconds (default: 4000)
   */
  warning(message: string, action: string = this.DEFAULT_ACTION, duration: number = this.WARNING_DURATION): void {
    const config: MatSnackBarConfig = {
      duration: duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['warning-snackbar']
    };

    this.snackBar.open(message, action, config);
  }
}
