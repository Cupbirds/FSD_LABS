import 'dotenv/config';
import { Injectable, OnApplicationShutdown, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
import 'dotenv/config';

export function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('Set DATABASE_URL before running Lab 10.');
  }
  return new Pool({ connectionString });
}

@Injectable()
export class Database implements OnModuleInit, OnApplicationShutdown {
  readonly pool = createPool();

  async onModuleInit() {
    await this.pool.query('SELECT id, name, category, price FROM products LIMIT 0');
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
