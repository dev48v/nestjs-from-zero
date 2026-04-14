// ============================================================
// STEP 2: Configuration Module — Environment Variables Done Right
// ============================================================
// WHY a dedicated config module? In Express, you'd use dotenv and access
// process.env directly. That works, but it has problems:
// 1. No type safety — process.env.PORT is always string | undefined
// 2. No validation — if OMDB_API_KEY is missing, you find out on the
//    first request, not at startup
// 3. Hard to test — you can't mock process.env easily
//
// NestJS's ConfigModule solves all three: it loads .env at startup,
// validates required vars, and provides ConfigService — an injectable
// service that your code depends on instead of raw process.env.

import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';

// WHY wrap @nestjs/config's ConfigModule in our own module? Convention.
// If we ever need to add custom config factories, validation schemas,
// or environment-specific logic, it lives here — one place to change.
@Module({
  imports: [
    NestConfigModule.forRoot({
      // WHY isGlobal: true? Without it, every module that needs
      // ConfigService would have to import ConfigModule explicitly.
      // Global registration makes ConfigService available everywhere
      // via dependency injection — just add it to any constructor.
      isGlobal: true,

      // WHY envFilePath? Tells ConfigModule where to find the .env file.
      // In production, env vars are set by the platform (Docker, AWS, etc.)
      // so this file might not exist — ConfigModule handles that gracefully.
      envFilePath: '.env',
    }),
  ],
})
export class ConfigModule {}
