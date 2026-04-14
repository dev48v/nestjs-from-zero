// ============================================================
// STEP 3: Movie Feature Module
// ============================================================
// WHY a feature module? NestJS encourages splitting the application into
// feature modules — each module owns a domain (movies, favorites, auth).
// This keeps the codebase organized and makes each module independently
// testable. It's the same concept as Angular modules or Java Spring's
// component scanning within a package.

import { Module } from '@nestjs/common';
import { MovieController } from './movie.controller';
import { MovieService } from './movie.service';

@Module({
  // WHY no imports? MovieService depends on ConfigService, but ConfigModule
  // is registered globally (isGlobal: true in Step 2). Global modules don't
  // need to be imported — their providers are available everywhere.

  controllers: [
    // STEP 4: MovieController handles all /api/movies/* HTTP routes.
    MovieController,
  ],

  providers: [
    // WHY register MovieService as a provider? This tells NestJS:
    // "When someone asks for MovieService via constructor injection,
    // create one instance and reuse it (singleton scope by default)."
    MovieService,
  ],

  exports: [
    // WHY export MovieService? Without this, MovieService is PRIVATE to
    // MovieModule — other modules can't inject it. The Favorites module
    // (Step 10) needs MovieService to fetch movie details when adding
    // a favorite. Exporting makes it available to any module that imports
    // MovieModule. This is NestJS enforcing module boundaries — you must
    // explicitly declare what other modules can access.
    MovieService,
  ],
})
export class MovieModule {}
