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
import { SearchMovieDto } from './dto/search-movie.dto';
import { GetMovieDto } from './dto/get-movie.dto';
import { ImdbIdPipe } from './pipes/imdb-id.pipe';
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
    // STEP 6: @Query() with a DTO class validates ALL query params at once.
    // WHY @Query() with a DTO instead of individual @Query('title'), @Query('type')?
    // The DTO approach validates all params together — if title is missing AND
    // type is invalid, you get BOTH errors in one response instead of fixing
    // them one at a time. NestJS's ValidationPipe automatically maps query
    // params to the DTO class and runs class-validator decorators.
    @Query() query: SearchMovieDto,
  ): Promise<SearchResponse> {
    return this.movieService.searchMovies(
      query.title,
      query.type,
      query.year,
      query.page ? parseInt(query.page, 10) : 1,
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
    @Param('title') title: string,
    // STEP 6: GetMovieDto validates the optional ?year= query param.
    @Query() query: GetMovieDto,
  ): Promise<MovieDetail> {
    return this.movieService.getMovieByTitle(title, query.year);
  }

  // -------------------------------------------------------------------
  // GET /api/movies/:imdbId (e.g., /api/movies/tt0372784)
  // -------------------------------------------------------------------
  @Get(':imdbId')
  async getMovieById(
    // STEP 6: ImdbIdPipe validates the :imdbId param matches tt + 7-8 digits.
    // WHY a pipe on @Param() instead of validation in the service? Pipes run
    // before the controller method. If the ID is invalid, the service is never
    // called — fail fast, fail cheap. The pipe also gives a specific error
    // message ("Invalid IMDB ID format") instead of forwarding a bad ID to
    // OMDB and getting "Movie not found."
    @Param('imdbId', ImdbIdPipe) imdbId: string,
  ): Promise<MovieDetail> {
    return this.movieService.getMovieById(imdbId);
  }
}
