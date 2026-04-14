// ============================================================
// STEP 1: NestJS Bootstrap — The Entry Point
// ============================================================
// WHY NestFactory.create()? NestJS uses a factory pattern to bootstrap
// the application. It creates the dependency injection (DI) container,
// registers all modules, resolves all providers, and creates the HTTP
// server — all from this single call. Unlike Express where you manually
// wire everything, NestJS does it automatically from your module tree.

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // WHY AppModule? This is the root module — the starting point of the
  // module dependency graph. NestJS reads its @Module() decorator to find
  // all imported modules, controllers, and providers, then recursively
  // resolves the entire application tree.
  const app = await NestFactory.create(AppModule);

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
