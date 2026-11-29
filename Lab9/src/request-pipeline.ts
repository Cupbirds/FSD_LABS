import {
  ArgumentsHost, CallHandler, CanActivate, Catch, ExecutionContext, ExceptionFilter,
  HttpException, Injectable, Logger, NestInterceptor, UnsupportedMediaTypeException,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { tap } from 'rxjs';

const logger = new Logger('RequestPipeline');

export function requestMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = randomUUID();
  res.setHeader('X-Request-Id', requestId);
  const started = performance.now();
  res.once('finish', () => {
    logger.log(`[${requestId}] ${req.method} ${req.path} ${res.statusCode} ${(performance.now() - started).toFixed(1)}ms`);
  });
  next();
}

@Injectable()
export class JsonBodyGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    const mediaType = req.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
    if (mediaType !== 'application/json') {
      throw new UnsupportedMediaTypeException('Send the product with Content-Type: application/json');
    }
    return true;
  }
}

@Injectable()
export class RequestInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const res = context.switchToHttp().getResponse<Response>();
    const started = performance.now();
    return next.handle().pipe(tap({
      next: () => res.setHeader('X-Handler-Time-Ms', (performance.now() - started).toFixed(1)),
    }));
  }
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let error = 'Could not complete the request';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      error = exception.message;
    }

    if (status >= 500) {
      logger.error(error, exception instanceof Error ? exception.stack : undefined);
    }

    res.status(status).json({
      error,
      requestId: res.getHeader('X-Request-Id'),
    });
  }
}
