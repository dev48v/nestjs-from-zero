// ============================================================
// STEP 3: Movie Service — Business Logic + OMDB API Client
// ============================================================
// WHY a service layer? Controllers should only handle HTTP concerns
// (request parsing, response formatting). The actual work — calling
// external APIs, transforming data, applying business rules — belongs
// in a service. This separation means you can reuse MovieService from
// other modules (like Favorites) without duplicating API logic.

import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import {
  OmdbSearchResponse,
  OmdbMovieDetail,
  MovieSearchResult,
  MovieDetail,
  SearchResponse,
} from './interfaces/movie.interface';

// WHY @Injectable()? This decorator tells NestJS's DI container:
// "This class can be injected into other classes." Without it, writing
// constructor(private movieService: MovieService) in a controller would
// fail — NestJS wouldn't know how to create a MovieService instance.
@Injectable()
export class MovieService {
  private readonly apiKey: string;
  private readonly baseUrl = 'http://www.omdbapi.com';

  // WHY constructor injection? It makes dependencies explicit and immutable.
  // NestJS reads the constructor signature, finds ConfigService in the DI
  // container, and passes it automatically. In tests, you just pass a mock.
  // This is the same pattern as Spring Boot's @Autowired constructor injection.
  constructor(private readonly configService: ConfigService) {
    // WHY read the API key once in the constructor? It never changes at runtime.
    // Reading it once avoids repeated lookups and fails fast at startup if missing.
    this.apiKey = this.configService.get<string>('OMDB_API_KEY') || '';
  }

  // -------------------------------------------------------------------
  // Search movies by title (OMDB ?s= endpoint)
  // -------------------------------------------------------------------
  async searchMovies(
    title: string,
    type?: string,
    year?: string,
    page: number = 1,
  ): Promise<SearchResponse> {
    // WHY build params as an object? Cleaner than string concatenation,
    // and axios automatically URL-encodes special characters.
    const params: Record<string, string> = {
      apikey: this.apiKey,
      s: title,
      page: String(page),
    };

    // WHY conditionally add params? OMDB ignores unknown params, but
    // sending type=undefined would become "type=undefined" in the URL.
    if (type) params.type = type;
    if (year) params.y = year;

    const { data } = await axios.get<OmdbSearchResponse>(this.baseUrl, {
      params,
    });

    // WHY check Response === 'False'? OMDB returns HTTP 200 even for errors.
    // The only way to detect "movie not found" is checking the Response field.
    // This is a common pattern with older REST APIs that don't use HTTP status codes.
    if (data.Response === 'False') {
      throw new NotFoundException(data.Error || 'No movies found');
    }

    const totalResults = parseInt(data.totalResults, 10);

    return {
      results: data.Search.map(this.mapSearchItem),
      totalResults,
      page,
      // WHY calculate totalPages? OMDB returns 10 results per page but
      // doesn't tell you the total pages. We calculate it for the client.
      totalPages: Math.ceil(totalResults / 10),
    };
  }

  // -------------------------------------------------------------------
  // Get a single movie by IMDB ID (OMDB ?i= endpoint)
  // -------------------------------------------------------------------
  async getMovieById(imdbId: string): Promise<MovieDetail> {
    const { data } = await axios.get<OmdbMovieDetail>(this.baseUrl, {
      params: {
        apikey: this.apiKey,
        i: imdbId,
        plot: 'full', // WHY 'full'? Default is 'short' — we want the complete plot
      },
    });

    if (data.Response === 'False') {
      throw new NotFoundException(data.Error || 'Movie not found');
    }

    return this.mapMovieDetail(data);
  }

  // -------------------------------------------------------------------
  // Get a single movie by exact title (OMDB ?t= endpoint)
  // -------------------------------------------------------------------
  async getMovieByTitle(title: string, year?: string): Promise<MovieDetail> {
    const params: Record<string, string> = {
      apikey: this.apiKey,
      t: title,
      plot: 'full',
    };

    if (year) params.y = year;

    const { data } = await axios.get<OmdbMovieDetail>(this.baseUrl, {
      params,
    });

    if (data.Response === 'False') {
      throw new NotFoundException(data.Error || 'Movie not found');
    }

    return this.mapMovieDetail(data);
  }

  // -------------------------------------------------------------------
  // Private mappers — transform OMDB's PascalCase to our camelCase
  // -------------------------------------------------------------------
  // WHY private mapper methods? They keep the transformation logic DRY
  // (used by multiple public methods) and separate data mapping from
  // business logic. If OMDB changes a field name, you fix it in one place.

  private mapSearchItem(item: {
    Title: string;
    Year: string;
    imdbID: string;
    Type: string;
    Poster: string;
  }): MovieSearchResult {
    return {
      title: item.Title,
      year: item.Year,
      imdbId: item.imdbID,
      type: item.Type,
      poster: item.Poster,
    };
  }

  private mapMovieDetail(data: OmdbMovieDetail): MovieDetail {
    return {
      title: data.Title,
      year: data.Year,
      rated: data.Rated,
      released: data.Released,
      runtime: data.Runtime,
      genre: data.Genre,
      director: data.Director,
      writer: data.Writer,
      actors: data.Actors,
      plot: data.Plot,
      language: data.Language,
      country: data.Country,
      awards: data.Awards,
      poster: data.Poster,
      ratings: data.Ratings.map((r) => ({
        source: r.Source,
        value: r.Value,
      })),
      metascore: data.Metascore,
      imdbRating: data.imdbRating,
      imdbVotes: data.imdbVotes,
      imdbId: data.imdbID,
      type: data.Type,
      boxOffice: data.BoxOffice,
    };
  }
}
