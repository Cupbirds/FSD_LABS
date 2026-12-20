"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiExceptionFilter = exports.RequestInterceptor = exports.JsonBodyGuard = void 0;
exports.requestMiddleware = requestMiddleware;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const node_perf_hooks_1 = require("node:perf_hooks");
const rxjs_1 = require("rxjs");
const logger = new common_1.Logger('RequestPipeline');
function requestMiddleware(req, res, next) {
    const requestId = (0, node_crypto_1.randomUUID)();
    res.setHeader('X-Request-Id', requestId);
    const started = node_perf_hooks_1.performance.now();
    res.once('finish', () => {
        logger.log(`[${requestId}] ${req.method} ${req.path} ${res.statusCode} ${(node_perf_hooks_1.performance.now() - started).toFixed(1)}ms`);
    });
    next();
}
let JsonBodyGuard = class JsonBodyGuard {
    canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const mediaType = req.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
        if (mediaType !== 'application/json') {
            throw new common_1.UnsupportedMediaTypeException('Send the product with Content-Type: application/json');
        }
        return true;
    }
};
exports.JsonBodyGuard = JsonBodyGuard;
exports.JsonBodyGuard = JsonBodyGuard = __decorate([
    (0, common_1.Injectable)()
], JsonBodyGuard);
let RequestInterceptor = class RequestInterceptor {
    intercept(context, next) {
        const res = context.switchToHttp().getResponse();
        const started = node_perf_hooks_1.performance.now();
        return next.handle().pipe((0, rxjs_1.tap)({
            next: () => res.setHeader('X-Handler-Time-Ms', (node_perf_hooks_1.performance.now() - started).toFixed(1)),
        }));
    }
};
exports.RequestInterceptor = RequestInterceptor;
exports.RequestInterceptor = RequestInterceptor = __decorate([
    (0, common_1.Injectable)()
], RequestInterceptor);
let ApiExceptionFilter = class ApiExceptionFilter {
    catch(exception, host) {
        const res = host.switchToHttp().getResponse();
        let status = 500;
        let error = 'Could not complete the request';
        if (exception instanceof common_1.HttpException) {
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
};
exports.ApiExceptionFilter = ApiExceptionFilter;
exports.ApiExceptionFilter = ApiExceptionFilter = __decorate([
    (0, common_1.Catch)()
], ApiExceptionFilter);
