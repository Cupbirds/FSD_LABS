"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Database = void 0;
exports.createPool = createPool;
require("dotenv/config");
const common_1 = require("@nestjs/common");
const pg_1 = require("pg");
require("dotenv/config");
function createPool() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error('Set DATABASE_URL before running Lab 10.');
    }
    return new pg_1.Pool({ connectionString });
}
let Database = class Database {
    pool = createPool();
    async onModuleInit() {
        await this.pool.query('SELECT id, name, category, price FROM products LIMIT 0');
    }
    async onApplicationShutdown() {
        await this.pool.end();
    }
};
exports.Database = Database;
exports.Database = Database = __decorate([
    (0, common_1.Injectable)()
], Database);
