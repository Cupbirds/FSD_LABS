"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsController = void 0;
const common_1 = require("@nestjs/common");
const product_pipes_1 = require("./product.pipes");
const products_service_1 = require("./products.service");
const request_pipeline_1 = require("./request-pipeline");
let ProductsController = class ProductsController {
    products;
    constructor(products) {
        this.products = products;
    }
    list() {
        return this.products.list();
    }
    get(id) {
        return this.products.get(id);
    }
    create(product) {
        return this.products.create(product);
    }
    update(id, product) {
        return this.products.update(id, product);
    }
    remove(id) {
        return this.products.remove(id);
    }
    collectionMethodNotAllowed(res) {
        res.setHeader('Allow', 'GET, HEAD, POST');
        throw new common_1.HttpException('Method not allowed', common_1.HttpStatus.METHOD_NOT_ALLOWED);
    }
    itemMethodNotAllowed(_id, res) {
        res.setHeader('Allow', 'GET, HEAD, PUT, DELETE');
        throw new common_1.HttpException('Method not allowed', common_1.HttpStatus.METHOD_NOT_ALLOWED);
    }
};
exports.ProductsController = ProductsController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', product_pipes_1.ProductIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "get", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.UseGuards)(request_pipeline_1.JsonBodyGuard),
    __param(0, (0, common_1.Body)(product_pipes_1.ProductBodyPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, common_1.UseGuards)(request_pipeline_1.JsonBodyGuard),
    __param(0, (0, common_1.Param)('id', product_pipes_1.ProductIdPipe)),
    __param(1, (0, common_1.Body)(product_pipes_1.ProductBodyPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id', product_pipes_1.ProductIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "remove", null);
__decorate([
    (0, common_1.All)(),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "collectionMethodNotAllowed", null);
__decorate([
    (0, common_1.All)(':id'),
    __param(0, (0, common_1.Param)('id', product_pipes_1.ProductIdPipe)),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Number, Object]),
    __metadata("design:returntype", void 0)
], ProductsController.prototype, "itemMethodNotAllowed", null);
exports.ProductsController = ProductsController = __decorate([
    (0, common_1.Controller)('products'),
    __metadata("design:paramtypes", [products_service_1.ProductsService])
], ProductsController);
