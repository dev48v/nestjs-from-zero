// ============================================================
// STEP 1: Root Module — The Application's Entry Point
// ============================================================
// WHY @Module()? This decorator defines a module — NestJS's core
// organizational unit. Modules group related controllers (HTTP handlers)
// and providers (services, repositories, etc.) into cohesive boundaries.
// Think of them like Java packages with explicit wiring: you declare
// what goes in, what comes out, and what this module depends on.

import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller';

// WHY a separate AppModule instead of putting everything in main.ts?
// NestJS's DI container is module-based. The root module imports all
// feature modules, and NestJS recursively resolves the dependency tree.
// This keeps main.ts focused on bootstrap and AppModule focused on wiring.
@Module({
  imports: [
    // Feature modules will be added here as we build them:
    // ConfigModule (Step 2), MovieModule (Step 3), FavoritesModule (Step 10)
  ],
  controllers: [
    // WHY register controllers here? Controllers handle HTTP requests.
    // NestJS reads this array and maps each @Get(), @Post(), etc. decorator
    // to an Express route handler under the hood.
    HealthController,
  ],
  providers: [
    // WHY providers? This is where services, guards, interceptors, and
    // any injectable class is registered. NestJS creates a single instance
    // (singleton by default) and injects it wherever it's requested.
  ],
})
export class AppModule {}
