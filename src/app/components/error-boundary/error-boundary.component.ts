import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { ErrorLoggerService } from '../../services/error-logger.service';

/**
 * Error Boundary Component
 * Displays a friendly error page when unexpected errors occur
 * Provides options to recover, reload, or navigate home
 */
@Component({
  selector: 'app-error-boundary',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatExpansionModule
  ],
  templateUrl: './error-boundary.component.html',
  styleUrl: './error-boundary.component.scss'
})
export class ErrorBoundaryComponent {
  hasError = false;
  errorMessage: string | null = null;
  errorStack: string | null = null;
  showDetails = false;
  isDevelopment = !this.isProduction();

  constructor(
    private errorLogger: ErrorLoggerService,
    private router: Router
  ) {}

  /**
   * Handle an error and display the error boundary
   * @param error The error that occurred
   * @param customMessage Optional custom message to display
   */
  handleError(error: any, customMessage?: string): void {
    this.hasError = true;
    
    // Extract error message
    if (customMessage) {
      this.errorMessage = customMessage;
    } else if (error instanceof Error) {
      this.errorMessage = error.message || 'An unexpected error occurred';
    } else if (typeof error === 'string') {
      this.errorMessage = error;
    } else if (error?.message) {
      this.errorMessage = error.message;
    } else {
      this.errorMessage = 'An unexpected error occurred';
    }

    // Capture stack trace
    if (error?.stack) {
      this.errorStack = error.stack;
    }

    // Log the error
    this.errorLogger.logError(error);
  }

  /**
   * Reset the error state and clear the error boundary
   */
  reset(): void {
    this.hasError = false;
    this.errorMessage = null;
    this.errorStack = null;
    this.showDetails = false;
  }

  /**
   * Reload the entire application
   * Protected to allow for testing
   */
  reloadApp(): void {
    this.performReload();
  }

  /**
   * Actually performs the reload - separated for testability
   */
  protected performReload(): void {
    window.location.reload();
  }

  /**
   * Navigate to home page and reset error state
   */
  goHome(): void {
    this.reset();
    this.router.navigate(['/']);
  }

  /**
   * Toggle error details visibility
   */
  toggleDetails(): void {
    this.showDetails = !this.showDetails;
  }

  /**
   * Check if running in production mode
   */
  private isProduction(): boolean {
    return !['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  }
}
