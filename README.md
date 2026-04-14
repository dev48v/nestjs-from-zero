# NestJS From Zero — Movie Search API

> Day 15 of the [TechFromZero](https://dev48v.infy.uk/techfromzero.php) series — learn a new technology every day by building a real project from scratch.

**This isn't a Hello World API. It's a real NestJS architecture showcase:**

```
Client → Middleware → Guard → Interceptor → Pipe → Controller → Service → OMDB API
```

Every file has detailed comments explaining **WHY**, not just what. Built for beginners who want to learn NestJS by reading real code.

## Quick Start

```bash
git clone https://github.com/dev48v/nestjs-from-zero.git
cd nestjs-from-zero
npm install
cp .env.example .env
# Edit .env — add your free OMDB API key from https://www.omdbapi.com/apikey.aspx
npx tsc
node dist/main.js
```

The API is now running at `http://localhost:3000`.

## Prerequisites

- Node.js 18+ and npm 9+
- Free OMDB API key ([get one here](https://www.omdbapi.com/apikey.aspx))

## API Endpoints

All endpoints except health check require the `x-api-key` header.

### Health Check (public — no API key needed)

```bash
curl http://localhost:3000
```

### Search Movies

```bash
curl -H "x-api-key: dev-key-123" \
  "http://localhost:3000/api/movies/search?title=batman&type=movie&year=2005&page=1"
```

### Get Movie by IMDB ID

```bash
curl -H "x-api-key: dev-key-123" \
  http://localhost:3000/api/movies/tt0372784
```

### Get Movie by Title

```bash
curl -H "x-api-key: dev-key-123" \
  "http://localhost:3000/api/movies/title/Batman%20Begins?year=2005"
```

### Add to Favorites

```bash
curl -X POST -H "x-api-key: dev-key-123" -H "Content-Type: application/json" \
  -d '{"imdbId":"tt0372784","notes":"Great cinematography!"}' \
  http://localhost:3000/api/favorites
```

### List Favorites

```bash
curl -H "x-api-key: dev-key-123" http://localhost:3000/api/favorites
```

### Delete Favorite

```bash
curl -X DELETE -H "x-api-key: dev-key-123" \
  http://localhost:3000/api/favorites/{id}
```

## How to Follow Along

Each commit teaches one NestJS concept. Read them in order:

```bash
git log --oneline --reverse
```

| Step | Commit | What You'll Learn |
|------|--------|-------------------|
| 1 | NestJS project scaffold | Modules, bootstrap, TypeScript decorators |
| 2 | Configuration module | `@nestjs/config`, `ConfigService`, env vars |
| 3 | Movie service | `@Injectable()`, dependency injection, OMDB client |
| 4 | Movie controller | `@Controller()`, `@Get()`, `@Query()`, `@Param()` |
| 5 | Logging middleware | `NestMiddleware`, `MiddlewareConsumer` |
| 6 | DTOs + validation | `class-validator`, `ValidationPipe`, custom pipes |
| 7 | Exception filter | `@Catch()`, `ExceptionFilter`, consistent errors |
| 8 | API key guard | `CanActivate`, `@Public()` decorator, `Reflector` |
| 9 | Interceptors | Response transformation, in-memory caching, RxJS |
| 10 | Favorites module | Multi-module DI, module encapsulation, exports |

## NestJS Request Lifecycle

Every request goes through this pipeline:

```
Incoming Request
       │
       ▼
 ┌─────────────────┐
 │   Middleware     │ ← Step 5: Logs method, URL, duration
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │     Guard        │ ← Step 8: Validates x-api-key header
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │  Interceptor     │ ← Step 9: Checks cache (pre-processing)
 │  (pre-handler)   │
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │     Pipe         │ ← Step 6: Validates DTOs, transforms params
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │   Controller     │ ← Step 4: Routes request to service
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │    Service       │ ← Step 3: Business logic, OMDB API calls
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │  Interceptor     │ ← Step 9: Wraps response, stores in cache
 │  (post-handler)  │
 └────────┬────────┘
          ▼
 ┌─────────────────┐
 │ Exception Filter │ ← Step 7: Catches errors, formats response
 └────────┬────────┘
          ▼
   Response Sent
```

## Project Structure

```
src/
├── main.ts                          ← Bootstrap + global pipes/filters
├── app.module.ts                    ← Root module (imports all features)
├── config/
│   └── config.module.ts             ← Wraps @nestjs/config
├── health/
│   └── health.controller.ts         ← GET / (public endpoint)
├── movie/
│   ├── movie.module.ts              ← Feature module
│   ├── movie.service.ts             ← OMDB API client + mappers
│   ├── movie.controller.ts          ← REST endpoints
│   ├── dto/
│   │   ├── search-movie.dto.ts      ← Validated search params
│   │   └── get-movie.dto.ts         ← Validated title params
│   ├── interfaces/
│   │   └── movie.interface.ts       ← TypeScript types
│   └── pipes/
│       └── imdb-id.pipe.ts          ← Custom IMDB ID validator
├── favorites/
│   ├── favorites.module.ts          ← Feature module (imports MovieModule)
│   ├── favorites.service.ts         ← In-memory CRUD
│   ├── favorites.controller.ts      ← REST endpoints
│   └── interfaces/
│       └── favorite.interface.ts    ← Favorite type
└── common/
    ├── middleware/
    │   └── logging.middleware.ts     ← Request/response logger
    ├── filters/
    │   └── http-exception.filter.ts ← Consistent error responses
    ├── guards/
    │   └── api-key.guard.ts         ← API key authentication
    ├── interceptors/
    │   ├── transform.interceptor.ts ← Response wrapper
    │   └── cache.interceptor.ts     ← In-memory TTL cache
    └── decorators/
        └── public.decorator.ts      ← @Public() opt-out decorator
```

## NestJS vs Express — Why NestJS?

| Concept | Express | NestJS |
|---------|---------|--------|
| Structure | None (you decide) | Modules + DI (enforced) |
| Validation | Manual or joi | `class-validator` decorators |
| Error handling | `app.use((err,...))` | `@Catch()` exception filters |
| Auth | Custom middleware | `@UseGuards()` + `CanActivate` |
| Caching | Manual | Interceptors with RxJS |
| Config | `dotenv` + `process.env` | `ConfigModule` + `ConfigService` |
| Testing | DIY with mocks | Built-in testing module with DI |

## Tech Stack

- **Runtime:** Node.js 18+ with TypeScript
- **Framework:** NestJS 11
- **HTTP Client:** Axios
- **Validation:** class-validator + class-transformer
- **External API:** OMDB API (free, 1,000 daily requests)

## Response Format

All successful responses:
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2026-04-14T06:00:00.000Z"
}
```

All error responses:
```json
{
  "success": false,
  "error": {
    "statusCode": 400,
    "message": "...",
    "path": "/api/movies/invalidid",
    "timestamp": "2026-04-14T06:00:00.000Z"
  }
}
```

## Next Steps

Want to keep learning? The next two days in the series build on this project:
- **Day 16: Jest** — Unit tests for this API (mock services, test controllers)
- **Day 17: Angular** — Build a frontend that consumes this API

## License

MIT
