// ============================================================
// STEP 1: Root Module — The Application's Entry Point
// ============================================================
// WHY @Module()? This decorator defines a module — NestJS's core
// organizational unit. Modules group related controllers (HTTP handlers)
// and providers (services, repositories, etc.) into cohesive boundaries.
// Think of them like Java packages with explicit wiring: you declare
// what goes in, what comes out, and what this module depends on.

import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from './config/config.module';
import { MovieModule } from './movie/movie.module';
import { FavoritesModule } from './favorites/favorites.module';
import { LoggingMiddleware } from './common/middleware/logging.middleware';
import { ApiKeyGuard } from './common/guards/api-key.guard';
import { CacheInterceptor } from './common/interceptors/cache.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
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

    // STEP 10: FavoritesModule — a second feature module that depends on
    // MovieModule. This demonstrates NestJS's multi-module architecture:
    // FavoritesModule imports MovieModule → uses MovieService via DI.
    FavoritesModule,
  ],
  controllers: [
    // WHY register controllers here? Controllers handle HTTP requests.
    // NestJS reads this array and maps each @Get(), @Post(), etc. decorator
    // to an Express route handler under the hood.
    HealthController,
  ],
  providers: [
    // STEP 8: Register ApiKeyGuard as a global guard using APP_GUARD token.
    // WHY APP_GUARD instead of app.useGlobalGuards() in main.ts?
    // Guards registered with APP_GUARD get full dependency injection —
    // they can inject ConfigService, Reflector, and any other provider.
    // app.useGlobalGuards() creates the guard OUTSIDE the DI container,
    // so constructor injection wouldn't work. This is a NestJS-specific
    // pattern that trips up many developers.
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },

    // STEP 9: Global interceptors — registered in order of execution.
    // WHY APP_INTERCEPTOR? Same reason as APP_GUARD — full DI support.
    // Interceptors registered here wrap EVERY controller method.

    // WHY CacheInterceptor first? It should check the cache BEFORE
    // TransformInterceptor wraps the response. If we cached the wrapped
    // response { success: true, data: ... } and then TransformInterceptor
    // wrapped it AGAIN, we'd get double-wrapped responses.
    {
      provide: APP_INTERCEPTOR,
      useClass: CacheInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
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
