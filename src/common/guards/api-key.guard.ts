// ============================================================
// STEP 8: API Key Guard — Authentication Before Business Logic
// ============================================================
// WHY Guards instead of middleware for auth? Guards have access to the
// ExecutionContext — they know WHICH controller method will handle the
// request. This means guards can read metadata (like @Public()) set on
// individual routes. Middleware runs too early — it can't see route-level
// decorators because the route hasn't been matched yet.
//
// WHY CanActivate interface? It defines a single method: canActivate().
// Return true → request proceeds. Return false or throw → request is rejected.
// NestJS calls this method after middleware but before interceptors and pipes.

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly validApiKeys: string[];

  // WHY inject Reflector? Reflector reads metadata set by decorators.
  // We need it to check if the current route has @Public() — if so,
  // we skip the API key check. Without Reflector, we'd have no way to
  // read decorator metadata from within a guard.
  //
  // WHY inject ConfigService? The valid API keys are stored in .env.
  // Unlike middleware, guards registered as APP_GUARD get full DI support —
  // they can inject any provider. This is a key advantage of NestJS guards.
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
  ) {
    // WHY split on comma? APP_API_KEYS="dev-key-123,test-key-456" allows
    // multiple valid keys without a database. Each team/client gets their own key.
    const keys = this.configService.get<string>('APP_API_KEYS') || '';
    this.validApiKeys = keys.split(',').filter((k) => k.trim().length > 0);
  }

  canActivate(context: ExecutionContext): boolean {
    // WHY getAllAndOverride? It checks metadata on both the method handler
    // AND the controller class. If either has @Public(), the route is public.
    // This lets you mark an entire controller as public with @Public() on
    // the class, or mark individual methods.
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(), // Check the method first (more specific)
      context.getClass(),   // Then the controller class (less specific)
    ]);

    if (isPublic) {
      return true; // Skip auth for @Public() routes
    }

    // WHY read from x-api-key header? This is a common pattern for API key
    // authentication. Headers are not logged in server access logs (unlike
    // query params), so the key stays out of logs. The 'x-' prefix indicates
    // a custom (non-standard) header.
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey || !this.validApiKeys.includes(apiKey)) {
      // WHY throw UnauthorizedException instead of returning false?
      // Throwing gives us a 401 status code with a descriptive message.
      // Returning false gives a generic 403 Forbidden with no explanation.
      throw new UnauthorizedException(
        'Missing or invalid API key. Include x-api-key header in your request.',
      );
    }

    return true;
  }
}
