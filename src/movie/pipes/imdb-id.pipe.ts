// ============================================================
// STEP 6: Custom Pipe — IMDB ID Validation
// ============================================================
// WHY a custom pipe instead of @Matches(regex) on a DTO? Custom pipes are:
// 1. Reusable — attach to any @Param() in any controller
// 2. Specific — give a clear error message ("Invalid IMDB ID format")
//    instead of a generic "matches regex failed"
// 3. Composable — you can chain multiple pipes on one parameter
//
// WHY pipes instead of validating in the controller? Pipes run BEFORE
// the controller method executes. If validation fails, the controller
// method never runs. This keeps controllers clean and focused on business
// logic, not input validation. It's the same idea as Spring's @Valid.

import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

@Injectable()
export class ImdbIdPipe implements PipeTransform<string, string> {
  // WHY PipeTransform<string, string>? The generic types define input and output.
  // This pipe takes a string (the raw param) and returns a string (the validated param).
  // If it threw, NestJS catches the exception and sends the error response automatically.

  // WHY this regex? IMDB IDs follow the pattern: 'tt' followed by 7-8 digits.
  // Examples: tt0372784 (Batman Begins), tt0468569 (The Dark Knight).
  // The 'tt' prefix stands for "title" in IMDB's identifier scheme.
  private readonly imdbIdRegex = /^tt\d{7,8}$/;

  transform(value: string, _metadata: ArgumentMetadata): string {
    if (!this.imdbIdRegex.test(value)) {
      throw new BadRequestException(
        `Invalid IMDB ID format: "${value}". Expected: tt followed by 7-8 digits (e.g., tt0372784)`,
      );
    }

    // WHY return value? Pipes must return the transformed value. Since we're
    // only validating (not transforming), we return the original string.
    // A transformation pipe could return a different type or modified value.
    return value;
  }
}
