import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { authInterceptor } from './auth.interceptor';
import { environment } from '../../../environments/environment';
import { of } from 'rxjs';

describe('authInterceptor', () => {
  const interceptor: HttpInterceptorFn = authInterceptor;
  let mockNext: HttpHandlerFn;

  beforeEach(() => {
    mockNext = jasmine.createSpy('next').and.returnValue(of({}));
  });

  it('should not add Authorization header when token is not configured', () => {
    environment.qikApi.token = undefined;
    
    const req = new HttpRequest('POST', 'http://localhost:5213/api/qik/widgets', {});
    
    interceptor(req, mockNext);
    
    expect(mockNext).toHaveBeenCalledWith(req);
    expect(req.headers.has('Authorization')).toBe(false);
  });

  it('should add Authorization header when token is configured for QikAPI requests', () => {
    environment.qikApi.token = 'test-token';
    
    const req = new HttpRequest('POST', 'http://localhost:5213/api/qik/widgets', {});
    
    interceptor(req, mockNext);
    
    const call = (mockNext as jasmine.Spy).calls.mostRecent();
    const modifiedReq = call.args[0] as HttpRequest<any>;
    
    expect(modifiedReq.headers.get('Authorization')).toBe('Bearer test-token');
    
    // Cleanup
    environment.qikApi.token = undefined;
  });

  it('should not add Authorization header to non-QikAPI requests', () => {
    environment.qikApi.token = 'test-token';
    
    const req = new HttpRequest('GET', 'https://example.com/api/other', {});
    
    interceptor(req, mockNext);
    
    expect(mockNext).toHaveBeenCalledWith(req);
    expect(req.headers.has('Authorization')).toBe(false);
    
    // Cleanup
    environment.qikApi.token = undefined;
  });

  it('should handle requests without token gracefully', () => {
    environment.qikApi.token = undefined;
    
    const req = new HttpRequest('POST', 'http://localhost:5213/api/qik/generate', {});
    
    expect(() => interceptor(req, mockNext)).not.toThrow();
    expect(mockNext).toHaveBeenCalledWith(req);
  });
});
