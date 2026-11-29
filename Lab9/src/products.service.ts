import { Injectable, NotFoundException } from '@nestjs/common';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ProductInput } from './product.pipes';

interface Product extends ProductInput {
  id: number;
}

@Injectable()
export class ProductsService {
  private readonly file = join(__dirname, '..', 'products.json');
  private pendingWrite = Promise.resolve();

  async list(): Promise<Product[]> {
    return JSON.parse(await readFile(this.file, 'utf8'));
  }

  async get(id: number): Promise<Product> {
    const products = await this.list();
    return products[this.indexOf(products, id)];
  }

  create(input: ProductInput) {
    return this.mutate((products) => {
      const id = products.reduce((highest, product) => Math.max(highest, product.id), 0) + 1;
      const product = { id, ...input };
      products.push(product);
      return product;
    });
  }

  update(id: number, input: ProductInput) {
    return this.mutate((products) => {
      const index = this.indexOf(products, id);
      const product = { id, ...input };
      products[index] = product;
      return product;
    });
  }

  remove(id: number) {
    return this.mutate((products) => {
      const [deleted] = products.splice(this.indexOf(products, id), 1);
      return deleted;
    });
  }

  private indexOf(products: Product[], id: number) {
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) throw new NotFoundException('Product not found');
    return index;
  }

  private mutate(change: (products: Product[]) => Product): Promise<Product> {
    const write = this.pendingWrite.then(async () => {
      const products = await this.list();
      const product = change(products);
      const temporaryFile = `${this.file}.tmp`;
      try {
        await writeFile(temporaryFile, `${JSON.stringify(products, null, 2)}\n`);
        await rename(temporaryFile, this.file);
      } finally {
        await rm(temporaryFile, { force: true });
      }
      return product;
    });

    // A failed request must release the queue for the next write.
    this.pendingWrite = write.then(() => undefined, () => undefined);
    return write;
  }
}
