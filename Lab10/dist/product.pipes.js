"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductIdPipe = exports.ProductBodyPipe = void 0;
const common_1 = require("@nestjs/common");
let ProductBodyPipe = class ProductBodyPipe {
    transform(value) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) {
            throw new common_1.BadRequestException('A product must be a JSON object');
        }
        const { name, category, price } = value;
        if (typeof name !== 'string' || !name.trim() ||
            typeof category !== 'string' || !category.trim() ||
            typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
            throw new common_1.BadRequestException('Name, category, and non-negative price are required');
        }
        return { name: name.trim(), category: category.trim(), price };
    }
};
exports.ProductBodyPipe = ProductBodyPipe;
exports.ProductBodyPipe = ProductBodyPipe = __decorate([
    (0, common_1.Injectable)()
], ProductBodyPipe);
let ProductIdPipe = class ProductIdPipe {
    transform(value) {
        const id = Number(value);
        if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
            throw new common_1.BadRequestException('Product ID must be a positive integer');
        }
        return id;
    }
};
exports.ProductIdPipe = ProductIdPipe;
exports.ProductIdPipe = ProductIdPipe = __decorate([
    (0, common_1.Injectable)()
], ProductIdPipe);
