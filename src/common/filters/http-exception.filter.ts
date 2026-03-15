/**
 * http-exception.filter.ts
 * Normalises all HTTP exceptions into a consistent JSON envelope.
 *
 *  {
 *    "statusCode": 400,
 *    "error": "Bad Request",
 *    "message": "email must be an email",
 *    "timestamp": "2024-01-01T00:00:00.000Z",
 *    "path": "/api/v1/auth/register"
 *  }
 */
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = exception.getResponse();
    const message =
      typeof exceptionResponse === 'object' &&
      'message' in (exceptionResponse as object)
        ? (exceptionResponse as any).message
        : exception.message;

    const body = {
      statusCode: status,
      error: exception.name.replace('Exception', ''),
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} → ${status}`,
        exception.stack,
      );
    }

    response.status(status).json(body);
  }
}
