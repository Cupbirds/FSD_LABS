"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const node_path_1 = require("node:path");
const database_1 = require("./database");
const products_controller_1 = require("./products.controller");
const products_service_1 = require("./products.service");
const request_pipeline_1 = require("./request-pipeline");
let AppModule = class AppModule {
};
AppModule = __decorate([
    (0, common_1.Module)({
        controllers: [products_controller_1.ProductsController],
        providers: [database_1.Database, products_service_1.ProductsService],
    })
], AppModule);
async function bootstrap() {
    const app = await core_1.NestFactory.create(AppModule);
    app.enableShutdownHooks();
    app.use(request_pipeline_1.requestMiddleware);
    app.useGlobalInterceptors(new request_pipeline_1.RequestInterceptor());
    app.useGlobalFilters(new request_pipeline_1.ApiExceptionFilter());
    app.useStaticAssets((0, node_path_1.join)(__dirname, '..', 'public'));
    await app.listen(process.env.PORT ?? 3010);
}
void bootstrap();
