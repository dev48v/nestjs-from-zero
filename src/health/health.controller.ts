// ============================================================
// STEP 1: Health Check Controller
// ============================================================
// WHY a health check endpoint? Every API needs a way to verify it's
// running. Load balancers (AWS ALB, Kubernetes) ping this endpoint
// to decide if the server is healthy. It also gives developers a
// quick way to confirm the server started successfully.

import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';

// WHY @Controller()? This decorator marks the class as an HTTP controller.
// NestJS reads it at startup and registers all the decorated methods
// (@Get, @Post, etc.) as route handlers. Without it, this class is just
// a plain TypeScript class that NestJS ignores.
@Controller()
export class HealthController {
  // WHY @Get() with no path? It maps to the root path of this controller.
  // Since @Controller() also has no prefix, this handles GET / — the
  // simplest possible endpoint.
  //
  // STEP 8: @Public() tells the ApiKeyGuard to skip authentication for
  // this route. Health checks must be accessible without an API key —
  // load balancers (AWS ALB, Kubernetes) ping this endpoint to check if
  // the server is alive. They don't have API keys.
  @Public()
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: 'NestJS Movie Search API',
      version: '1.0.0',
      // WHY include timestamp? It proves the response is fresh (not cached)
      // and helps correlate health checks with server logs.
      timestamp: new Date().toISOString(),
    };
  }
}
