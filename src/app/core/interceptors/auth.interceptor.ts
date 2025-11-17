import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * HTTP interceptor that adds Authorization header if API token is configured
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = environment.qikApi.token;
  
  // Only add Authorization header if:
  // 1. Token is configured
  // 2. Request is to QikAPI
  if (token && req.url.includes('/api/qik')) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }
  
  return next(req);
};
