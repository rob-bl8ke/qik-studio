import { Injectable, ErrorHandler, Injector } from '@angular/core';
import { ErrorLoggerService } from './error-logger.service';
import { NotificationService } from './notification.service';
import { Router } from '@angular/router';

/**
 * Global error handler that catches all unhandled errors in the application
 * and provides centralized error handling, logging, and user notification
 */
@Injectable()
export class GlobalErrorHandlerService implements ErrorHandler {
  private errorLogger!: ErrorLoggerService;
  private notificationService!: NotificationService;
  private router!: Router;

  constructor(private injector: Injector) {
    // Use injector to avoid circular dependency issues
    setTimeout(() => {
      this.errorLogger = this.injector.get(ErrorLoggerService);
      this.notificationService = this.injector.get(NotificationService);
      this.router = this.injector.get(Router);
    });
  }

  /**
   * Main error handler implementation
   * @param error The error that was thrown
   */
  handleError(error: Error | any): void {
    // Log the error
    if (this.errorLogger) {
      this.errorLogger.logError(error);
    }

    // Extract meaningful error message
    const errorMessage = this.getErrorMessage(error);

    // Show notification to user
    if (this.notificationService) {
      this.notificationService.error(errorMessage);
    }

    // Handle specific error types
    if (this.isChunkLoadError(error)) {
      this.handleChunkLoadError();
    } else if (this.isNetworkError(error)) {
      this.handleNetworkError();
    }

    // Log to console in development mode
    if (!this.isProduction()) {
      console.error('Global error handler caught:', error);
    }
  }

  /**
   * Extract a user-friendly error message from an error object
   */
  private getErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }
    
    if (error instanceof Error) {
      return error.message || 'An unexpected error occurred';
    }
    
    if (error?.message) {
      return error.message;
    }
    
    if (error?.rejection?.message) {
      // Handle promise rejection errors
      return error.rejection.message;
    }
    
    return 'An unexpected error occurred';
  }

  /**
   * Check if error is a chunk loading error (lazy loading failure)
   */
  private isChunkLoadError(error: any): boolean {
    const message = this.getErrorMessage(error).toLowerCase();
    return message.includes('loading chunk') || 
           message.includes('chunk load error') ||
           message.includes('failed to fetch');
  }

  /**
   * Check if error is a network error
   */
  private isNetworkError(error: any): boolean {
    const message = this.getErrorMessage(error).toLowerCase();
    return message.includes('network') || 
           message.includes('connection') ||
           message.includes('timeout');
  }

  /**
   * Handle chunk loading errors (usually caused by deployment updates)
   */
  private handleChunkLoadError(): void {
    if (this.notificationService) {
      this.notificationService.warning(
        'The application has been updated. Please refresh the page.',
        'Close',
        10000
      );
    }
  }

  /**
   * Handle network errors
   */
  private handleNetworkError(): void {
    if (this.notificationService) {
      this.notificationService.warning(
        'Network connection issue detected. Please check your internet connection.',
        'Close',
        10000
      );
    }
  }

  /**
   * Check if running in production mode
   */
  private isProduction(): boolean {
    return typeof window !== 'undefined' && 
           (window as any).__env?.production === true;
  }
}
