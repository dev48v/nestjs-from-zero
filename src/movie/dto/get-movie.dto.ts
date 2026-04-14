// ============================================================
// STEP 6: Get Movie DTO — Validated Query Parameters for Title Lookup
// ============================================================
// WHY a separate DTO for the title endpoint? The /title/:title endpoint
// has different optional params than /search. Keeping DTOs separate means
// each endpoint validates exactly the fields it accepts — no extra fields
// leak through, and error messages are specific to the endpoint.

import { IsNumberString, IsOptional } from 'class-validator';

export class GetMovieDto {
  // WHY only year here? The title comes from the URL path parameter (:title),
  // not the query string. This DTO validates only the QUERY parameters.
  // The path param is validated separately by the ImdbIdPipe (for the :imdbId route).
  @IsOptional()
  @IsNumberString({}, { message: 'Year must be a number (e.g., 2005)' })
  year?: string;
}
