// ============================================================
// STEP 1: NestJS Bootstrap — The Entry Point
// ============================================================
// WHY NestFactory.create()? NestJS uses a factory pattern to bootstrap
// the application. It creates the dependency injection (DI) container,
// registers all modules, resolves all providers, and creates the HTTP
// server — all from this single call. Unlike Express where you manually
// wire everything, NestJS does it automatically from your module tree.

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  // WHY AppModule? This is the root module — the starting point of the
  // module dependency graph. NestJS reads its @Module() decorator to find
  // all imported modules, controllers, and providers, then recursively
  // resolves the entire application tree.
  const app = await NestFactory.create(AppModule);

  // STEP 6: Global ValidationPipe — validates ALL incoming data automatically.
  // WHY useGlobalPipes? Instead of adding @UsePipes(ValidationPipe) to every
  // controller method, we register it once globally. Every request body and
  // query parameter goes through validation before reaching the controller.
  app.useGlobalPipes(
    new ValidationPipe({
      // WHY whitelist: true? Strips any properties NOT defined in the DTO.
      // If a client sends { title: "batman", hack: "malicious" }, the 'hack'
      // field is silently removed. This prevents mass assignment attacks —
      // the same vulnerability that hit GitHub in 2012.
      whitelist: true,

      // WHY transform: true? Automatically converts plain objects to DTO
      // class instances. Without this, class-validator decorators are ignored
      // because they only work on class instances, not plain objects.
      // Query params arrive as plain objects — transform makes them DTOs.
      transform: true,
    }),
  );

  // STEP 7: Global exception filter — catches all HttpExceptions and returns
  // a consistent JSON error shape: { success: false, error: { ... } }.
  // WHY useGlobalFilters? Same reason as useGlobalPipes — register once,
  // apply everywhere. Every unhandled HttpException goes through this filter.
  app.useGlobalFilters(new HttpExceptionFilter());

  // WHY process.env.PORT with a fallback? In production, the platform
  // (Render, AWS, etc.) sets PORT. Locally, we default to 3000.
  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`Movie Search API is running on http://localhost:${port}`);
}

// WHY bootstrap() as an async function? NestFactory.create() returns a
// Promise — it needs to resolve all async providers (database connections,
// config loading) before the server can start listening.
bootstrap();
