import { TestBed } from '@angular/core/testing';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    const spy = jasmine.createSpyObj('MatSnackBar', ['open']);

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: MatSnackBar, useValue: spy }
      ]
    });

    service = TestBed.inject(NotificationService);
    snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('success()', () => {
    it('should show success snackbar with correct message', () => {
      const message = 'Operation successful';
      
      service.success(message);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 3000,
          panelClass: ['success-snackbar']
        })
      );
    });

    it('should show success snackbar with custom action', () => {
      const message = 'Template saved';
      const action = 'View';
      
      service.success(message, action);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        action,
        jasmine.objectContaining({
          panelClass: ['success-snackbar']
        })
      );
    });
  });

  describe('error()', () => {
    it('should show error snackbar with correct message', () => {
      const message = 'Operation failed';
      
      service.error(message);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 5000,
          panelClass: ['error-snackbar']
        })
      );
    });

    it('should show error snackbar with custom action', () => {
      const message = 'Failed to save';
      const action = 'Retry';
      
      service.error(message, action);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        action,
        jasmine.objectContaining({
          panelClass: ['error-snackbar']
        })
      );
    });
  });

  describe('info()', () => {
    it('should show info snackbar with correct message', () => {
      const message = 'Copied to clipboard';
      
      service.info(message);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 3000,
          panelClass: ['info-snackbar']
        })
      );
    });

    it('should show info snackbar with custom action', () => {
      const message = 'New version available';
      const action = 'Update';
      
      service.info(message, action);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        action,
        jasmine.objectContaining({
          panelClass: ['info-snackbar']
        })
      );
    });
  });

  describe('warning()', () => {
    it('should show warning snackbar with correct message', () => {
      const message = 'Please save your work';
      
      service.warning(message);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 4000,
          panelClass: ['warning-snackbar']
        })
      );
    });

    it('should show warning snackbar with custom action', () => {
      const message = 'Connection unstable';
      const action = 'Reconnect';
      
      service.warning(message, action);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        action,
        jasmine.objectContaining({
          panelClass: ['warning-snackbar']
        })
      );
    });
  });

  describe('custom duration', () => {
    it('should support custom duration for success', () => {
      const message = 'Quick message';
      const duration = 1000;
      
      service.success(message, 'Close', duration);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 1000
        })
      );
    });

    it('should support custom duration for error', () => {
      const message = 'Critical error';
      const duration = 10000;
      
      service.error(message, 'Close', duration);
      
      expect(snackBarSpy.open).toHaveBeenCalledWith(
        message,
        'Close',
        jasmine.objectContaining({
          duration: 10000
        })
      );
    });
  });
});
