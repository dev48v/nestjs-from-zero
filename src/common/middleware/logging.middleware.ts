// ============================================================
// STEP 5: Logging Middleware — Request Tracking
// ============================================================
// WHY middleware instead of an interceptor for logging? Middleware runs
// BEFORE the NestJS pipeline — before guards, pipes, and interceptors.
// It sees the raw request as it arrives. Interceptors run after guards
// and pipes, so they'd miss rejected requests (401, 400). For access
// logs, middleware is the correct layer — you want to log EVERY request,
// including ones that fail validation or authentication.
//
// WHY NestJS middleware over Express middleware? Same concept (req, res, next)
// but with DI support — you can inject services (like a logger service) into
// middleware. Express middleware can't use dependency injection.

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();

    // WHY listen on 'finish' event? The response object emits 'finish' when
    // the response headers and body have been sent. At this point we know
    // the final status code and can calculate the total request duration.
    // Logging before res.send() would miss the status code.
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const { method, originalUrl } = req;
      const { statusCode } = res;

      // WHY include duration in milliseconds? It helps identify slow endpoints.
      // In production, you'd send this to a monitoring tool (Datadog, Grafana).
      // For learning, console.log is enough to see the pattern.
      console.log(
        `[${method}] ${originalUrl} — ${statusCode} — ${duration}ms`,
      );
    });

    // WHY call next()? Middleware is a chain. next() passes control to the
    // next middleware, or to the NestJS pipeline (guards, interceptors, etc.)
    // if this is the last middleware. Forgetting next() hangs the request.
    next();
  }
}
