// ============================================================
// STEP 4: Movie Controller — REST Endpoints
// ============================================================
// WHY a controller? In NestJS, controllers handle HTTP concerns:
// parsing request params, calling the right service method, and
// returning the response. They should NOT contain business logic —
// that belongs in services. This separation is the same as Spring
// Boot's @RestController vs @Service pattern.

import { Controller, Get, Param, Query } from '@nestjs/common';
import { MovieService } from './movie.service';
import { MovieDetail, SearchResponse } from './interfaces/movie.interface';

// WHY @Controller('api/movies')? This sets the route prefix for every
// endpoint in this controller. All methods below are relative to /api/movies.
// Using 'api/' prefix is REST convention — it separates API routes from
// potential frontend routes and makes versioning easier (api/v2/movies).
@Controller('api/movies')
export class MovieController {
  // WHY constructor injection of MovieService? NestJS resolves MovieService
  // from the DI container (registered as a provider in MovieModule) and
  // passes it here automatically. The controller never creates a service
  // instance directly — this is Inversion of Control (IoC) in action.
  constructor(private readonly movieService: MovieService) {}

  // -------------------------------------------------------------------
  // GET /api/movies/search?title=batman&type=movie&year=2005&page=1
  // -------------------------------------------------------------------
  // WHY a separate /search path instead of GET /api/movies?title=...?
  // GET /api/movies with query params could conflict with GET /api/movies/:id.
  // A dedicated /search endpoint makes the intent clear and avoids ambiguity
  // between "search movies" and "get movie by ID."
  @Get('search')
  async searchMovies(
    // WHY @Query()? It extracts query string parameters from the URL.
    // For /search?title=batman, @Query('title') gives you 'batman'.
    // NestJS parses the query string and passes individual values.
    @Query('title') title: string,
    @Query('type') type?: string,
    @Query('year') year?: string,
    @Query('page') page?: string,
  ): Promise<SearchResponse> {
    // WHY parseInt with fallback? Query params are always strings.
    // page=2 arrives as '2', not the number 2. We convert it here,
    // defaulting to 1 if not provided or invalid.
    return this.movieService.searchMovies(
      title,
      type,
      year,
      page ? parseInt(page, 10) : 1,
    );
  }

  // -------------------------------------------------------------------
  // GET /api/movies/title/:title?year=2005
  // -------------------------------------------------------------------
  // WHY put this route BEFORE /:imdbId? NestJS matches routes in order.
  // If /:imdbId came first, a request to /api/movies/title/batman would
  // match /:imdbId with imdbId='title' — not what we want. Static path
  // segments ('title') must come before dynamic params (':imdbId').
  @Get('title/:title')
  async getMovieByTitle(
    // WHY @Param('title')? It extracts the :title path parameter.
    // For /title/batman, @Param('title') gives you 'batman'.
    @Param('title') title: string,
    @Query('year') year?: string,
  ): Promise<MovieDetail> {
    return this.movieService.getMovieByTitle(title, year);
  }

  // -------------------------------------------------------------------
  // GET /api/movies/:imdbId (e.g., /api/movies/tt0372784)
  // -------------------------------------------------------------------
  @Get(':imdbId')
  async getMovieById(
    // WHY @Param('imdbId')? Path parameters identify a specific resource.
    // REST convention: collection endpoints use query params for filtering,
    // single-resource endpoints use path params for identification.
    @Param('imdbId') imdbId: string,
  ): Promise<MovieDetail> {
    return this.movieService.getMovieById(imdbId);
  }
}
