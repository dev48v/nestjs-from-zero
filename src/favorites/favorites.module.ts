// ============================================================
// STEP 10: Favorites Feature Module — Cross-Module Architecture
// ============================================================
// WHY a separate module? This demonstrates NestJS's module encapsulation.
// FavoritesModule has its own controller, its own service, and imports
// MovieModule for cross-module dependency injection. This is how NestJS
// scales to large applications — each module is a self-contained unit
// with explicit dependencies.

import { Module } from '@nestjs/common';
import { MovieModule } from '../movie/movie.module';
import { FavoritesController } from './favorites.controller';
import { FavoritesService } from './favorites.service';

@Module({
  imports: [
    // WHY import MovieModule? FavoritesService needs MovieService to fetch
    // movie details when adding a favorite. Without this import, NestJS
    // can't resolve MovieService in FavoritesService's constructor.
    //
    // This creates an explicit dependency: FavoritesModule → MovieModule.
    // NestJS enforces this — you CANNOT inject a service from another module
    // unless that module exports it AND you import the module. This prevents
    // hidden dependencies (the "spaghetti" problem in large codebases).
    MovieModule,
  ],

  controllers: [FavoritesController],

  providers: [FavoritesService],

  // WHY no exports? FavoritesService is only used by FavoritesController
  // within this module. No other module needs it. Keeping exports empty
  // means the service is PRIVATE — NestJS enforces the boundary.
  // If another module later needs FavoritesService, you'd add it here.
})
export class FavoritesModule {}
