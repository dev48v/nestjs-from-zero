// ============================================================
// STEP 3: TypeScript Interfaces for OMDB API Responses
// ============================================================
// WHY interfaces instead of classes? Interfaces are erased at runtime —
// they add zero overhead to the compiled JavaScript. We only need them
// for TypeScript to validate the shape of OMDB's JSON responses at
// compile time. Classes would add constructor logic we don't need here.

// WHY define our own interfaces instead of using 'any'? Type safety.
// If OMDB changes their response format (renames a field, changes a type),
// TypeScript catches it at compile time instead of crashing at runtime.

// -------------------------------------------------------------------
// OMDB Search Response (when you search by title: ?s=batman)
// -------------------------------------------------------------------
export interface OmdbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;        // 'movie' | 'series' | 'episode'
  Poster: string;      // URL to poster image, or "N/A"
}

export interface OmdbSearchResponse {
  Search: OmdbSearchItem[];
  totalResults: string; // WHY string? OMDB returns numbers as strings
  Response: string;     // 'True' or 'False'
  Error?: string;       // Only present when Response is 'False'
}

// -------------------------------------------------------------------
// OMDB Detail Response (when you get by ID: ?i=tt0372784)
// -------------------------------------------------------------------
export interface OmdbMovieDetail {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Awards: string;
  Poster: string;
  Ratings: { Source: string; Value: string }[];
  Metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbID: string;
  Type: string;
  DVD: string;
  BoxOffice: string;
  Production: string;
  Website: string;
  Response: string;
  Error?: string;
}

// -------------------------------------------------------------------
// Our API's response shapes (what WE return to clients)
// -------------------------------------------------------------------
// WHY separate interfaces for our API? We don't want to expose OMDB's
// raw format directly. Our API should have consistent casing (camelCase),
// meaningful field names, and only the fields clients actually need.

export interface MovieSearchResult {
  title: string;
  year: string;
  imdbId: string;
  type: string;
  poster: string;
}

export interface MovieDetail {
  title: string;
  year: string;
  rated: string;
  released: string;
  runtime: string;
  genre: string;
  director: string;
  writer: string;
  actors: string;
  plot: string;
  language: string;
  country: string;
  awards: string;
  poster: string;
  ratings: { source: string; value: string }[];
  metascore: string;
  imdbRating: string;
  imdbVotes: string;
  imdbId: string;
  type: string;
  boxOffice: string;
}

export interface SearchResponse {
  results: MovieSearchResult[];
  totalResults: number;
  page: number;
  totalPages: number;
}
