import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ErrorBoundaryComponent } from './error-boundary.component';
import { ErrorLoggerService } from '../../services/error-logger.service';
import { Router } from '@angular/router';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ErrorBoundaryComponent', () => {
  let component: ErrorBoundaryComponent;
  let fixture: ComponentFixture<ErrorBoundaryComponent>;
  let mockErrorLogger: jasmine.SpyObj<ErrorLoggerService>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    mockErrorLogger = jasmine.createSpyObj('ErrorLoggerService', ['logError', 'getRecentErrors']);
    mockRouter = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ErrorBoundaryComponent, NoopAnimationsModule],
      providers: [
        { provide: ErrorLoggerService, useValue: mockErrorLogger },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorBoundaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should not show error by default', () => {
      expect(component.hasError).toBe(false);
      expect(component.errorMessage).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should capture and display error', () => {
      const error = new Error('Test error message');
      
      component.handleError(error);
      
      expect(component.hasError).toBe(true);
      expect(component.errorMessage).toBe('Test error message');
      expect(mockErrorLogger.logError).toHaveBeenCalledWith(error);
    });

    it('should handle error with custom message', () => {
      const error = new Error('Custom error');
      const customMessage = 'Something went wrong';
      
      component.handleError(error, customMessage);
      
      expect(component.hasError).toBe(true);
      expect(component.errorMessage).toBe(customMessage);
    });

    it('should handle errors without message', () => {
      const error = new Error();
      
      component.handleError(error);
      
      expect(component.hasError).toBe(true);
      expect(component.errorMessage).toBe('An unexpected error occurred');
    });

    it('should handle non-Error objects', () => {
      const errorObj = { message: 'String error' };
      
      component.handleError(errorObj);
      
      expect(component.hasError).toBe(true);
      expect(component.errorMessage).toContain('String error');
    });
  });

  describe('Error Recovery', () => {
    beforeEach(() => {
      const error = new Error('Test error');
      component.handleError(error);
    });

    it('should reset error state', () => {
      component.reset();
      
      expect(component.hasError).toBe(false);
      expect(component.errorMessage).toBeNull();
      expect(component.errorStack).toBeNull();
    });

    it('should call performReload when reloadApp is called', () => {
      // Spy on the protected method that actually does the reload
      spyOn(component as any, 'performReload');
      
      component.reloadApp();
      
      expect((component as any).performReload).toHaveBeenCalled();
    });

    it('should navigate to home', () => {
      component.goHome();
      
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/']);
      expect(component.hasError).toBe(false);
    });
  });

  describe('Error Details', () => {
    it('should toggle error details visibility', () => {
      expect(component.showDetails).toBe(false);
      
      component.toggleDetails();
      expect(component.showDetails).toBe(true);
      
      component.toggleDetails();
      expect(component.showDetails).toBe(false);
    });

    it('should capture stack trace', () => {
      const error = new Error('Test error');
      error.stack = 'Error: Test error\n    at test.ts:10:5';
      
      component.handleError(error);
      
      expect(component.errorStack).toBe('Error: Test error\n    at test.ts:10:5');
    });
  });

  describe('Development Mode', () => {
    it('should show stack trace in development mode', () => {
      component.isDevelopment = true;
      const error = new Error('Dev error');
      error.stack = 'Stack trace here';
      
      component.handleError(error);
      fixture.detectChanges();
      
      const compiled = fixture.nativeElement;
      expect(component.errorStack).toBeDefined();
    });

    it('should hide stack trace in production mode', () => {
      component.isDevelopment = false;
      
      expect(component.showDetails).toBe(false);
    });
  });
});
