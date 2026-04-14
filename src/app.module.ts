// ============================================================
// STEP 1: Root Module — The Application's Entry Point
// ============================================================
// WHY @Module()? This decorator defines a module — NestJS's core
// organizational unit. Modules group related controllers (HTTP handlers)
// and providers (services, repositories, etc.) into cohesive boundaries.
// Think of them like Java packages with explicit wiring: you declare
// what goes in, what comes out, and what this module depends on.

import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { MovieModule } from './movie/movie.module';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { HealthController } from './health/health.controller';

// WHY a separate AppModule instead of putting everything in main.ts?
// NestJS's DI container is module-based. The root module imports all
// feature modules, and NestJS recursively resolves the dependency tree.
// This keeps main.ts focused on bootstrap and AppModule focused on wiring.
@Module({
  imports: [
    // STEP 2: ConfigModule loads .env and provides ConfigService globally.
    // WHY first in imports? Config should be available before any feature
    // module tries to read environment variables.
    ConfigModule,

    // STEP 3: MovieModule provides MovieService (OMDB API client).
    // WHY import it here? The root module's imports array defines the
    // application's module dependency graph. NestJS resolves all imports
    // recursively at startup.
    MovieModule,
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
// STEP 5: Implement NestModule to configure middleware.
// WHY NestModule interface? It provides the configure() method where you
// register middleware. Unlike Express where middleware order depends on
// app.use() call order, NestJS lets you explicitly scope middleware to
// specific routes — more predictable and self-documenting.
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // WHY apply().forRoutes('*')? This applies LoggingMiddleware to ALL
    // routes. You could scope it to specific controllers or paths:
    // .forRoutes(MovieController) or .forRoutes({ path: 'api/*', method: RequestMethod.ALL })
    // Using '*' means every request gets logged — essential for access logs.
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
