import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { httpInterceptor } from './http.interceptor';
import { NotificationService } from '../services/notification.service';
import { ErrorLoggerService } from '../services/error-logger.service';
import { of, throwError } from 'rxjs';

describe('httpInterceptor', () => {
  let notificationService: jasmine.SpyObj<NotificationService>;
  let errorLoggerService: jasmine.SpyObj<ErrorLoggerService>;
  let mockNext: jasmine.Spy;

  beforeEach(() => {
    // Create spy objects
    notificationService = jasmine.createSpyObj('NotificationService', [
      'success',
      'error',
      'warning',
      'info'
    ]);

    errorLoggerService = jasmine.createSpyObj('ErrorLoggerService', [
      'logError',
      'getRecentErrors',
      'getAllErrors',
      'clearErrors'
    ]);

    TestBed.configureTestingModule({
      providers: [
        { provide: NotificationService, useValue: notificationService },
        { provide: ErrorLoggerService, useValue: errorLoggerService }
      ]
    });

    // Create mock next handler
    mockNext = jasmine.createSpy('next');
  });

  it('should be created', () => {
    expect(httpInterceptor).toBeTruthy();
  });

  it('should pass request through on success', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200, body: { data: 'test' } });

    mockNext.and.returnValue(of(response));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        next: (res) => {
          expect(res).toBe(response);
          expect(mockNext).toHaveBeenCalled();
          done();
        }
      });
    });
  });

  it('should add custom headers to request', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });

    mockNext.and.returnValue(of(response));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe(() => {
        const modifiedRequest = mockNext.calls.mostRecent().args[0];
        expect(modifiedRequest.headers.has('X-App-Version')).toBe(true);
        expect(modifiedRequest.headers.has('X-Request-ID')).toBe(true);
        done();
      });
    });
  });

  it('should handle network errors (status 0)', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Network error',
      status: 0,
      statusText: 'Unknown Error',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.error).toHaveBeenCalledWith(
            'Network error. Please check your connection.'
          );
          done();
        }
      });
    });
  });

  it('should handle 401 unauthorized errors', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Unauthorized',
      status: 401,
      statusText: 'Unauthorized',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.warning).toHaveBeenCalledWith(
            'Your session has expired. Please sign in again.'
          );
          done();
        }
      });
    });
  });

  it('should handle 403 forbidden errors', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Forbidden',
      status: 403,
      statusText: 'Forbidden',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.error).toHaveBeenCalledWith(
            'You do not have permission to perform this action.'
          );
          done();
        }
      });
    });
  });

  it('should handle 404 not found errors', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Not Found',
      status: 404,
      statusText: 'Not Found',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.warning).toHaveBeenCalledWith(
            'The requested resource was not found.'
          );
          done();
        }
      });
    });
  });

  it('should handle 500 server errors', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Internal Server Error',
      status: 500,
      statusText: 'Internal Server Error',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.error).toHaveBeenCalledWith(
            'Server error. Please try again later.'
          );
          done();
        }
      });
    });
  });

  it('should handle 429 rate limit errors', (done) => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      error: 'Too Many Requests',
      status: 429,
      statusText: 'Too Many Requests',
      url: '/api/test'
    });

    mockNext.and.returnValue(throwError(() => error));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe({
        error: (err) => {
          expect(errorLoggerService.logError).toHaveBeenCalledWith(error);
          expect(notificationService.warning).toHaveBeenCalledWith(
            'Too many requests. Please slow down and try again.'
          );
          done();
        }
      });
    });
  });

  it('should add authorization header when token is present', (done) => {
    // Mock localStorage
    spyOn(localStorage, 'getItem').and.returnValue('test-token-123');

    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });

    mockNext.and.returnValue(of(response));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe(() => {
        const modifiedRequest = mockNext.calls.mostRecent().args[0];
        expect(modifiedRequest.headers.get('Authorization')).toBe('Bearer test-token-123');
        done();
      });
    });
  });

  it('should not add authorization header when no token is present', (done) => {
    // Mock localStorage
    spyOn(localStorage, 'getItem').and.returnValue(null);

    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });

    mockNext.and.returnValue(of(response));

    TestBed.runInInjectionContext(() => {
      httpInterceptor(request, mockNext).subscribe(() => {
        const modifiedRequest = mockNext.calls.mostRecent().args[0];
        expect(modifiedRequest.headers.has('Authorization')).toBe(false);
        done();
      });
    });
  });
});
