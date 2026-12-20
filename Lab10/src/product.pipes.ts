import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';

export interface ProductInput {
  name: string;
  category: string;
  price: number;
}

@Injectable()
export class ProductBodyPipe implements PipeTransform<unknown, ProductInput> {
  transform(value: unknown): ProductInput {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new BadRequestException('A product must be a JSON object');
    }

    const { name, category, price } = value as Partial<ProductInput>;
    if (
      typeof name !== 'string' || !name.trim() ||
      typeof category !== 'string' || !category.trim() ||
      typeof price !== 'number' || !Number.isFinite(price) || price < 0
    ) {
      throw new BadRequestException('Name, category, and non-negative price are required');
    }

    return { name: name.trim(), category: category.trim(), price };
  }
}

@Injectable()
export class ProductIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    const id = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
      throw new BadRequestException('Product ID must be a positive integer');
    }
    return id;
  }
}
