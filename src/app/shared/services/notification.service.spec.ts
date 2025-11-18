import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    const snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: MatSnackBar, useValue: snackBarSpy }
      ]
    });

    service = TestBed.inject(NotificationService);
    snackBar = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('showSuccess', () => {
    it('should display success message with correct styling', () => {
      service.showSuccess('Operation successful');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Operation successful',
        'Close',
        jasmine.objectContaining({
          panelClass: ['success-snackbar'],
          duration: 4000
        })
      );
    });

    it('should use custom duration when provided', () => {
      service.showSuccess('Success', 6000);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Success',
        'Close',
        jasmine.objectContaining({
          duration: 6000
        })
      );
    });
  });

  describe('showError', () => {
    it('should display error message with correct styling', () => {
      service.showError('Something went wrong');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Something went wrong',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar'],
          duration: 4000
        })
      );
    });
  });

  describe('showInfo', () => {
    it('should display info message with correct styling', () => {
      service.showInfo('Information message');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Information message',
        'Close',
        jasmine.objectContaining({
          panelClass: ['info-snackbar']
        })
      );
    });
  });

  describe('showWarning', () => {
    it('should display warning message with correct styling', () => {
      service.showWarning('Warning message');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Warning message',
        'Close',
        jasmine.objectContaining({
          panelClass: ['warning-snackbar']
        })
      );
    });
  });

  describe('getErrorMessage', () => {
    it('should return string errors as-is', () => {
      const result = service.getErrorMessage('Simple error');
      expect(result).toBe('Simple error');
    });

    it('should extract message from Error objects', () => {
      const error = new Error('Error object message');
      const result = service.getErrorMessage(error);
      expect(result).toBe('Error object message');
    });

    it('should extract message from HTTP error responses', () => {
      const httpError = {
        error: {
          message: 'Server error'
        }
      };
      const result = service.getErrorMessage(httpError);
      expect(result).toBe('Server error');
    });

    it('should handle string error property', () => {
      const error = {
        error: 'Direct error string'
      };
      const result = service.getErrorMessage(error);
      expect(result).toBe('Direct error string');
    });

    it('should extract message property from objects', () => {
      const error = {
        message: 'Custom message'
      };
      const result = service.getErrorMessage(error);
      expect(result).toBe('Custom message');
    });

    it('should return default message for unknown errors', () => {
      const result = service.getErrorMessage({ unknown: 'format' });
      expect(result).toBe('An unexpected error occurred');
    });

    it('should handle null/undefined', () => {
      expect(service.getErrorMessage(null)).toBe('An unexpected error occurred');
      expect(service.getErrorMessage(undefined)).toBe('An unexpected error occurred');
    });
  });

  describe('showErrorFromException', () => {
    it('should show extracted error message', () => {
      const error = new Error('Exception occurred');
      service.showErrorFromException(error);

      expect(snackBar.open).toHaveBeenCalledWith(
        'Exception occurred',
        'Close',
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });

    it('should use custom message when provided', () => {
      const error = new Error('Original error');
      service.showErrorFromException(error, 'Custom error message');

      expect(snackBar.open).toHaveBeenCalledWith(
        'Custom error message',
        'Close',
        jasmine.any(Object)
      );
    });
  });
});
