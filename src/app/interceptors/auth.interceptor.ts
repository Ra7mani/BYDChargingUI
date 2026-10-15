import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = typeof window !== 'undefined' ? authService.getToken() : null;

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  console.log(`📤 [${req.method}] ${req.url}`);
  if (req.body) {
    console.log('📦 Body:', req.body);
  }

  return next(req).pipe(
    tap(
      (event: any) => {
        console.log(`✅ [${req.method}] ${req.url} - Status: ${event.status || 'streamed'}`);
        console.log('📥 Response:', event);
      }
    ),
    catchError((error: HttpErrorResponse) => {
      console.error(`❌ [${req.method}] ${req.url} - Error ${error.status}`);
      console.error('❌ Error:', error);
      console.error('❌ Error body:', error.error);
      return throwError(() => error);
    })
  );
};
