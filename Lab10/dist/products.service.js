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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const database_1 = require("./database");
// PostgreSQL bigint is returned as a string by pg. The table caps IDs at
// Number.MAX_SAFE_INTEGER, so casting them preserves the numeric API contract.
const productColumns = 'id::double precision AS id, name, category, price';
let ProductsService = class ProductsService {
    database;
    constructor(database) {
        this.database = database;
    }
    async list() {
        const { rows } = await this.database.pool.query(`SELECT ${productColumns} FROM products ORDER BY products.id`);
        return rows;
    }
    get(id) {
        return this.findProduct(`SELECT ${productColumns} FROM products WHERE id = $1`, [id]);
    }
    create({ name, category, price }) {
        return this.findProduct(`INSERT INTO products (name, category, price) VALUES ($1, $2, $3)
       RETURNING ${productColumns}`, [name, category, price]);
    }
    update(id, { name, category, price }) {
        return this.findProduct(`UPDATE products SET name = $2, category = $3, price = $4
       WHERE id = $1 RETURNING ${productColumns}`, [id, name, category, price]);
    }
    remove(id) {
        return this.findProduct(`DELETE FROM products WHERE id = $1 RETURNING ${productColumns}`, [id]);
    }
    async findProduct(sql, values) {
        const { rows } = await this.database.pool.query(sql, values);
        if (!rows[0])
            throw new common_1.NotFoundException('Product not found');
        return rows[0];
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_1.Database])
], ProductsService);
