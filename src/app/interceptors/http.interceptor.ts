import { HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, retry, throwError, timer } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { ErrorLoggerService } from '../services/error-logger.service';

/**
 * HTTP Interceptor that provides:
 * - Error handling and user notifications
 * - Automatic retry logic for failed requests
 * - Request/response logging in development
 * - Authentication token injection (placeholder)
 * - Loading state management hooks
 */
export const httpInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const notificationService = inject(NotificationService);
  const errorLogger = inject(ErrorLoggerService);

  // Clone request to add headers or modify it
  let modifiedReq = req;

  // Add authentication token if available
  const token = getAuthToken();
  if (token) {
    modifiedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  // Add custom headers
  modifiedReq = modifiedReq.clone({
    setHeaders: {
      'X-App-Version': '1.0.0',
      'X-Request-ID': generateRequestId()
    }
  });

  // Log request in development mode
  if (isDevelopmentMode()) {
    console.log('HTTP Request:', {
      method: modifiedReq.method,
      url: modifiedReq.url,
      headers: modifiedReq.headers.keys(),
      body: modifiedReq.body
    });
  }

  const startTime = Date.now();

  return next(modifiedReq).pipe(
    // Retry logic: retry failed requests up to 2 times with exponential backoff
    retry({
      count: 2,
      delay: (error, retryCount) => {
        // Only retry on specific error codes
        if (error instanceof HttpErrorResponse) {
          // Retry on server errors (5xx) and specific client errors
          if (error.status >= 500 || error.status === 408 || error.status === 429) {
            const delayMs = Math.min(1000 * Math.pow(2, retryCount - 1), 5000);
            console.log(`Retrying request (attempt ${retryCount}) after ${delayMs}ms`);
            return timer(delayMs);
          }
        }
        // Don't retry, throw the error
        return throwError(() => error);
      }
    }),

    // Error handling
    catchError((error: HttpErrorResponse) => {
      // Log the error
      errorLogger.logError(error);

      // Calculate request duration
      const duration = Date.now() - startTime;

      // Log error in development
      if (isDevelopmentMode()) {
        console.error('HTTP Error:', {
          method: req.method,
          url: req.url,
          status: error.status,
          statusText: error.statusText,
          duration: `${duration}ms`,
          error: error.error
        });
      }

      // Handle different error types
      const errorMessage = getErrorMessage(error);
      
      // Show notification based on error type
      if (error.status === 0) {
        // Network error
        notificationService.error('Network error. Please check your connection.');
      } else if (error.status === 401) {
        // Unauthorized
        notificationService.warning('Your session has expired. Please sign in again.');
        // TODO: Redirect to login page
        // router.navigate(['/login']);
      } else if (error.status === 403) {
        // Forbidden
        notificationService.error('You do not have permission to perform this action.');
      } else if (error.status === 404) {
        // Not found
        notificationService.warning('The requested resource was not found.');
      } else if (error.status >= 500) {
        // Server error
        notificationService.error('Server error. Please try again later.');
      } else if (error.status === 429) {
        // Too many requests
        notificationService.warning('Too many requests. Please slow down and try again.');
      } else {
        // Generic error
        notificationService.error(errorMessage || 'An error occurred while processing your request.');
      }

      return throwError(() => error);
    }),

    // Finalize: called on success or error
    finalize(() => {
      const duration = Date.now() - startTime;
      
      if (isDevelopmentMode()) {
        console.log('HTTP Request completed:', {
          method: req.method,
          url: req.url,
          duration: `${duration}ms`
        });
      }

      // TODO: Update loading state
      // This is where you could integrate with a loading service
      // loadingService.hideLoading(requestId);
    })
  );
};

/**
 * Get authentication token from storage
 * TODO: Implement actual token retrieval from your auth service
 */
function getAuthToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
}

/**
 * Generate a unique request ID for tracking
 */
function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if running in development mode
 */
function isDevelopmentMode(): boolean {
  return typeof window !== 'undefined' && 
         !(window as any).__env?.production;
}

/**
 * Extract error message from HTTP error response
 */
function getErrorMessage(error: HttpErrorResponse): string {
  if (error.error?.message) {
    return error.error.message;
  }
  
  if (error.error?.error) {
    return error.error.error;
  }
  
  if (typeof error.error === 'string') {
    return error.error;
  }
  
  return error.message || 'An unexpected error occurred';
}
