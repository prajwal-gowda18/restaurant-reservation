import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from './notification.service';

/** One place that turns API errors into readable messages. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notify = inject(NotificationService);
  return next(req).pipe(
    catchError((e: HttpErrorResponse) => {
      let msg = 'Something went wrong. Try again.';
      if (e.status === 0) msg = 'Cannot reach the server. Start the Spring Boot API on port 8080.';
      else if (e.error?.fieldErrors) msg = Object.values(e.error.fieldErrors as Record<string, string>).join(' ');
      else if (e.error?.message) msg = e.error.message;
      notify.error(msg);
      return throwError(() => e);
    })
  );
};
