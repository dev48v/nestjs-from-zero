// ============================================================
// STEP 10: Favorites Controller — CRUD Endpoints
// ============================================================
// WHY a separate controller for favorites? Each controller owns a route
// prefix and delegates to its service. MovieController handles /api/movies,
// FavoritesController handles /api/favorites. Clear ownership = clear code.

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { Favorite } from './interfaces/favorite.interface';

@Controller('api/favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  // -------------------------------------------------------------------
  // GET /api/favorites — List all favorites
  // -------------------------------------------------------------------
  @Get()
  async getFavorites(): Promise<Favorite[]> {
    return this.favoritesService.getFavorites();
  }

  // -------------------------------------------------------------------
  // GET /api/favorites/:id — Get a single favorite
  // -------------------------------------------------------------------
  @Get(':id')
  async getFavoriteById(@Param('id') id: string): Promise<Favorite> {
    return this.favoritesService.getFavoriteById(id);
  }

  // -------------------------------------------------------------------
  // POST /api/favorites — Add a movie to favorites
  // -------------------------------------------------------------------
  // WHY @Body()? It extracts the request body (parsed JSON). Unlike @Query()
  // which reads URL params, @Body() reads the POST/PUT payload. For creating
  // resources, REST convention uses POST with a JSON body.
  @Post()
  async addFavorite(
    @Body('imdbId') imdbId: string,
    @Body('notes') notes?: string,
  ): Promise<Favorite> {
    return this.favoritesService.addFavorite(imdbId, notes);
  }

  // -------------------------------------------------------------------
  // DELETE /api/favorites/:id — Remove a favorite
  // -------------------------------------------------------------------
  // WHY @HttpCode(204)? HTTP 204 No Content is the standard response for
  // successful DELETE operations — the resource is gone, there's nothing
  // to return. Without this decorator, NestJS defaults to 200 OK.
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeFavorite(@Param('id') id: string): Promise<void> {
    return this.favoritesService.removeFavorite(id);
  }
}
