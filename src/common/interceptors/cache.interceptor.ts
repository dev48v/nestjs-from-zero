// ============================================================
// STEP 9: Cache Interceptor — In-Memory Response Caching
// ============================================================
// WHY caching? External API calls (OMDB) are slow (100-500ms) and often
// rate-limited. If 10 users search for "batman" within 5 minutes, why hit
// OMDB 10 times? Cache the first response and serve it to the next 9.
// This reduces latency, saves API quota, and improves reliability (if
// OMDB goes down briefly, cached responses still work).
//
// WHY an interceptor for caching? Interceptors wrap the controller method.
// Before calling the method, we check the cache. If there's a hit, we
// return the cached response WITHOUT running the controller at all.
// If there's a miss, we run the controller and cache the result.
// This is transparent to the controller — it doesn't know about caching.
//
// WHY in-memory Map instead of Redis? For a learning project, a Map<string, ...>
// teaches the caching concept without infrastructure dependencies. Production
// would use @nestjs/cache-manager with Redis for persistence across restarts,
// shared cache across multiple server instances, and memory limits.

import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

interface CacheEntry {
  data: unknown;
  expiry: number;
}

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  // WHY a Map? It provides O(1) lookups by key (the request URL).
  // For a simple cache, Map is perfect. Production alternatives:
  // - LRU cache (evicts least recently used when memory limit is hit)
  // - Redis (shared across server instances, survives restarts)
  private readonly cache = new Map<string, CacheEntry>();

  // WHY 5 minutes (300,000ms)? Long enough to reduce API calls significantly,
  // short enough that users get relatively fresh data. Movie data changes
  // rarely, so a longer TTL would also be fine.
  private readonly ttlMs = 5 * 60 * 1000;

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // WHY use the URL as the cache key? Different URLs = different data.
    // /api/movies/search?title=batman and /api/movies/search?title=inception
    // are different searches that need different cache entries.
    const request = context.switchToHttp().getRequest();

    // WHY only cache GET requests? GET is idempotent (same request = same response).
    // POST, PUT, DELETE change state — caching them would serve stale data.
    if (request.method !== 'GET') {
      return next.handle();
    }

    const cacheKey = request.url;
    const cached = this.cache.get(cacheKey);

    // WHY check expiry? Without TTL, cached data lives forever. OMDB data
    // could change (new ratings, updated poster URLs). TTL ensures we
    // periodically fetch fresh data.
    if (cached && cached.expiry > Date.now()) {
      // WHY of()? RxJS of() creates an Observable that emits the cached
      // value and completes immediately — the controller method is never
      // called. This is where the performance win happens.
      return of(cached.data);
    }

    // Cache miss — call the controller method and cache the result
    return next.handle().pipe(
      // WHY tap() instead of map()? tap() produces SIDE EFFECTS (storing in
      // cache) without modifying the data. The response passes through unchanged.
      // map() is for transformation, tap() is for side effects — using the right
      // operator communicates intent to other developers reading the code.
      tap((data) => {
        this.cache.set(cacheKey, {
          data,
          expiry: Date.now() + this.ttlMs,
        });
      }),
    );
  }
}
