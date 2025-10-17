import { Injectable } from '@angular/core';

interface ErrorLog {
  timestamp: Date;
  message: string;
  stack?: string;
  url?: string;
  userAgent?: string;
}

/**
 * Service for logging and tracking application errors
 * Stores errors in memory and can be extended to send to external logging service
 */
@Injectable({
  providedIn: 'root'
})
export class ErrorLoggerService {
  private errors: ErrorLog[] = [];
  private readonly MAX_ERRORS = 50; // Keep last 50 errors

  constructor() { }

  /**
   * Log an error with context information
   * @param error The error to log
   */
  logError(error: any): void {
    const errorLog: ErrorLog = {
      timestamp: new Date(),
      message: this.extractMessage(error),
      stack: error?.stack,
      url: window.location.href,
      userAgent: navigator.userAgent
    };

    // Add to in-memory storage
    this.errors.unshift(errorLog);

    // Keep only last MAX_ERRORS
    if (this.errors.length > this.MAX_ERRORS) {
      this.errors = this.errors.slice(0, this.MAX_ERRORS);
    }

    // Log to console in development
    if (this.isDevelopmentMode()) {
      console.error('Error logged:', errorLog);
    }

    // TODO: Send to external logging service (e.g., Sentry, LogRocket, etc.)
    // this.sendToExternalService(errorLog);
  }

  /**
   * Get recent errors
   * @param count Number of errors to retrieve
   * @returns Array of recent error logs
   */
  getRecentErrors(count: number = 10): ErrorLog[] {
    return this.errors.slice(0, count);
  }

  /**
   * Get all logged errors
   * @returns Array of all error logs
   */
  getAllErrors(): ErrorLog[] {
    return [...this.errors];
  }

  /**
   * Clear all logged errors
   */
  clearErrors(): void {
    this.errors = [];
  }

  /**
   * Extract error message from various error types
   */
  private extractMessage(error: any): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error?.message) {
      return error.message;
    }
    return 'An unknown error occurred';
  }

  /**
   * Check if running in development mode
   */
  private isDevelopmentMode(): boolean {
    return !this.isProduction();
  }

  /**
   * Check if running in production mode
   */
  private isProduction(): boolean {
    // In Angular, you can check environment.production
    // For now, check if hostname is localhost
    return !['localhost', '127.0.0.1', ''].includes(window.location.hostname);
  }
}
