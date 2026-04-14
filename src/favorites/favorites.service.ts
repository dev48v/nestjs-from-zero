// ============================================================
// STEP 10: Favorites Service — In-Memory CRUD Operations
// ============================================================
// WHY a separate service for favorites? It owns the favorites data store
// and business logic. The controller delegates to this service, and this
// service calls MovieService when it needs movie data. This three-layer
// pattern (Controller → Service → External) keeps each layer focused.
//
// WHY in-memory Map instead of a database? This teaches the pattern
// (service layer, DI, module encapsulation) without database setup.
// The service interface is the same whether backed by a Map or PostgreSQL —
// swap the implementation, keep the contract. If you add a database later,
// only this file changes.

import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MovieService } from '../movie/movie.service';
import { Favorite } from './interfaces/favorite.interface';

@Injectable()
export class FavoritesService {
  // WHY Map<string, Favorite>? O(1) lookups by ID. For a learning project,
  // this is perfect. Production would use a database for persistence,
  // querying, and multi-instance support.
  private readonly favorites = new Map<string, Favorite>();

  // WHY inject MovieService? When adding a favorite, we need the movie's
  // title and poster from OMDB. Instead of duplicating the OMDB API logic,
  // we reuse MovieService through dependency injection. This is cross-module
  // DI in action — FavoritesModule imports MovieModule to access MovieService.
  constructor(private readonly movieService: MovieService) {}

  // -------------------------------------------------------------------
  // Get all favorites
  // -------------------------------------------------------------------
  async getFavorites(): Promise<Favorite[]> {
    // WHY Array.from()? Map.values() returns an iterator, not an array.
    // We convert it because our API returns JSON arrays, and iterators
    // don't serialize to JSON.
    return Array.from(this.favorites.values());
  }

  // -------------------------------------------------------------------
  // Get a single favorite by ID
  // -------------------------------------------------------------------
  async getFavoriteById(id: string): Promise<Favorite> {
    const favorite = this.favorites.get(id);
    if (!favorite) {
      throw new NotFoundException(`Favorite with ID "${id}" not found`);
    }
    return favorite;
  }

  // -------------------------------------------------------------------
  // Add a movie to favorites
  // -------------------------------------------------------------------
  async addFavorite(imdbId: string, notes?: string): Promise<Favorite> {
    // WHY check for duplicates? Users shouldn't add the same movie twice.
    // We check by imdbId (the movie identifier), not by our internal ID.
    const existing = Array.from(this.favorites.values()).find(
      (f) => f.imdbId === imdbId,
    );
    if (existing) {
      throw new ConflictException(
        `Movie "${existing.title}" (${imdbId}) is already in favorites`,
      );
    }

    // WHY fetch movie details? We need the title and poster for the favorite.
    // This validates that the IMDB ID is real — if it's not, MovieService
    // throws NotFoundException. We also denormalize title/poster so listing
    // favorites doesn't require N API calls to OMDB.
    const movie = await this.movieService.getMovieById(imdbId);

    const favorite: Favorite = {
      // WHY crypto.randomUUID()? Node.js 19+ provides this globally.
      // It generates a v4 UUID (random, 128-bit). For older Node versions,
      // you'd use the 'uuid' npm package.
      id: crypto.randomUUID(),
      imdbId: movie.imdbId,
      title: movie.title,
      poster: movie.poster,
      notes,
      addedAt: new Date().toISOString(),
    };

    this.favorites.set(favorite.id, favorite);
    return favorite;
  }

  // -------------------------------------------------------------------
  // Remove a favorite
  // -------------------------------------------------------------------
  async removeFavorite(id: string): Promise<void> {
    const exists = this.favorites.has(id);
    if (!exists) {
      throw new NotFoundException(`Favorite with ID "${id}" not found`);
    }

    // WHY Map.delete()? Removes the entry by key in O(1).
    // Returns true if the key existed, false otherwise.
    this.favorites.delete(id);
  }
}
