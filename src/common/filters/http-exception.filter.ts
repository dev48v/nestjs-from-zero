// ============================================================
// STEP 7: Exception Filter — Consistent Error Responses
// ============================================================
// WHY a custom exception filter? NestJS has a built-in one, but it returns
// different JSON shapes for different error types:
// - ValidationPipe errors: { statusCode, message: [...], error }
// - NotFoundException: { statusCode, message, error }
// - Internal errors: { statusCode, message }
//
// A custom filter ensures EVERY error has the exact same structure:
// { success: false, error: { statusCode, message, path, timestamp } }
// API consumers can write ONE error handler instead of guessing the shape.

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

// WHY @Catch(HttpException)? This tells NestJS: "This filter handles all
// HttpException instances and their subclasses (BadRequestException,
// NotFoundException, UnauthorizedException, etc.)." You could also use
// @Catch() with no argument to catch ALL exceptions (including non-HTTP
// errors like database connection failures), but that's a different use case.
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    // WHY ArgumentsHost? NestJS is transport-agnostic — it supports HTTP,
    // WebSockets, and microservices. ArgumentsHost abstracts the underlying
    // transport. switchToHttp() gives us the Express request and response.
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();

    // WHY extract the response from the exception? NestJS exceptions can
    // carry a response object (string or object). ValidationPipe puts the
    // array of validation errors in the 'message' field of this object.
    const exceptionResponse = exception.getResponse();
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as { message: string | string[] }).message;

    // WHY a consistent error shape? When every error looks the same,
    // API clients can write: if (!response.success) { show(response.error.message) }
    // No need to check for different field names or structures.
    response.status(status).json({
      success: false,
      error: {
        statusCode: status,
        // WHY handle message arrays? ValidationPipe returns multiple errors
        // as an array: ["title must be a string", "page must be a number"].
        // We join them for readability in single-string contexts.
        message: Array.isArray(message) ? message.join('; ') : message,
        // WHY include path? When a client reports "I got a 404," the path
        // in the response tells you exactly which endpoint failed without
        // searching server logs.
        path: request.url,
        timestamp: new Date().toISOString(),
      },
    });
  }
}
