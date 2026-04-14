// ============================================================
// STEP 9: Transform Interceptor — Consistent Response Wrapper
// ============================================================
// WHY an interceptor for response transformation? Without it, every
// controller method would need: return { success: true, data: result }.
// That's repetitive and error-prone — one missed wrapper breaks the API
// contract. An interceptor wraps EVERY response automatically, so
// controllers just return raw data and the interceptor handles the rest.
//
// WHY interceptors can handle BOTH request and response? They use RxJS
// Observable. Code before next.handle() runs on the REQUEST (pre-processing).
// Code in pipe(map(...)) runs on the RESPONSE (post-processing). This
// "before/after" pattern is more powerful than Express middleware because
// it has access to the actual response data, not just the raw stream.

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// WHY define an interface for the wrapped response? Type safety for
// API consumers. Every successful response has the same shape:
// { success: true, data: T, timestamp: string }
interface WrappedResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, WrappedResponse<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<WrappedResponse<T>> {
    // WHY next.handle()? It calls the actual controller method and returns
    // an Observable of the response. We then use .pipe() to transform
    // the response before it's sent to the client.
    return next.handle().pipe(
      // WHY map()? The RxJS map operator transforms each emitted value.
      // Here, it takes the raw controller response and wraps it in our
      // standard envelope. map() is the right choice because we're
      // CHANGING the response data (wrapping it), not just observing it.
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
