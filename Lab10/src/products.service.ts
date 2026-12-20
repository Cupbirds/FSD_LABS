import { Injectable, NotFoundException } from '@nestjs/common';
import { Database } from './database';
import { ProductInput } from './product.pipes';

interface Product extends ProductInput {
  id: number;
}

// PostgreSQL bigint is returned as a string by pg. The table caps IDs at
// Number.MAX_SAFE_INTEGER, so casting them preserves the numeric API contract.
const productColumns = 'id::double precision AS id, name, category, price';

@Injectable()
export class ProductsService {
  constructor(private readonly database: Database) {}

  async list(): Promise<Product[]> {
    const { rows } = await this.database.pool.query<Product>(
      `SELECT ${productColumns} FROM products ORDER BY products.id`,
    );
    return rows;
  }

  get(id: number) {
    return this.findProduct(`SELECT ${productColumns} FROM products WHERE id = $1`, [id]);
  }

  create({ name, category, price }: ProductInput) {
    return this.findProduct(
      `INSERT INTO products (name, category, price) VALUES ($1, $2, $3)
       RETURNING ${productColumns}`,
      [name, category, price],
    );
  }

  update(id: number, { name, category, price }: ProductInput) {
    return this.findProduct(
      `UPDATE products SET name = $2, category = $3, price = $4
       WHERE id = $1 RETURNING ${productColumns}`,
      [id, name, category, price],
    );
  }

  remove(id: number) {
    return this.findProduct(
      `DELETE FROM products WHERE id = $1 RETURNING ${productColumns}`,
      [id],
    );
  }

  private async findProduct(sql: string, values: (number | string)[]): Promise<Product> {
    const { rows } = await this.database.pool.query<Product>(sql, values);
    if (!rows[0]) throw new NotFoundException('Product not found');
    return rows[0];
  }
}
