// ============================================================
// STEP 6: Search Movie DTO — Validated Query Parameters
// ============================================================
// WHY DTOs (Data Transfer Objects)? They define the shape of incoming
// data and validate it automatically. Instead of writing manual if-checks
// in your controller ("is title a string?", "is page a number?"), you
// declare the rules with decorators and NestJS enforces them for you.
//
// WHY class-validator decorators? They turn TypeScript types into runtime
// validation rules. @IsString() on a property means NestJS auto-rejects
// requests where that field isn't a string — zero manual validation code.

import { IsIn, IsNumberString, IsOptional, IsString, MinLength } from 'class-validator';

export class SearchMovieDto {
  // WHY @IsString() + @MinLength(1)? Ensures the title is a non-empty string.
  // Without validation, a request with ?title= (empty) would hit the OMDB API
  // and return a confusing error instead of a clean 400 Bad Request.
  @IsString()
  @MinLength(1, { message: 'Title must not be empty' })
  title!: string;

  // WHY @IsOptional()? This field is not required. Without @IsOptional(),
  // class-validator would reject requests that don't include 'type' — but
  // searching without a type filter is perfectly valid.
  @IsOptional()
  @IsIn(['movie', 'series', 'episode'], {
    // WHY @IsIn()? OMDB only accepts these three values for the type param.
    // If a client sends type=podcast, we reject it immediately with a clear
    // error message instead of forwarding it to OMDB and getting a vague response.
    message: 'Type must be one of: movie, series, episode',
  })
  type?: string;

  @IsOptional()
  @IsNumberString({}, { message: 'Year must be a number (e.g., 2005)' })
  year?: string;

  // WHY @IsNumberString() instead of @IsNumber()? Query parameters arrive as
  // strings ('2' not 2). @IsNumberString() validates that the string contains
  // a valid number without requiring type transformation first.
  @IsOptional()
  @IsNumberString({}, { message: 'Page must be a number' })
  page?: string;
}
