// ============================================================
// STEP 8: @Public() Custom Decorator — Opt-Out of Authentication
// ============================================================
// WHY a custom decorator? Instead of listing every unprotected route in
// the guard's logic, we mark individual routes with @Public(). This is
// the "secure by default" pattern — everything requires an API key unless
// explicitly marked public. The same approach is used by Spring Security's
// @PermitAll and NestJS's official authentication docs.
//
// WHY SetMetadata? NestJS decorators store metadata on classes and methods.
// SetMetadata('isPublic', true) attaches { isPublic: true } to the method.
// The guard reads this metadata using Reflector to decide whether to skip
// authentication. This is NestJS's way of passing information from decorators
// to guards/interceptors without coupling them directly.

import { SetMetadata } from '@nestjs/common';

// WHY export the key as a constant? Both the decorator and the guard need
// the same key string ('isPublic'). Extracting it to a constant prevents
// typos — if you write 'ispublic' in one place and 'isPublic' in another,
// the guard silently fails. A shared constant catches this at compile time.
export const IS_PUBLIC_KEY = 'isPublic';

// WHY a wrapper function instead of using SetMetadata directly?
// @SetMetadata('isPublic', true) works but is verbose and exposes the key.
// @Public() is cleaner, self-documenting, and hides the implementation.
// If we later change the metadata key or add more logic, only this file changes.
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
