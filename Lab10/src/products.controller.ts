import {
  All, Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Post, Put, Res, UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ProductBodyPipe, ProductIdPipe, ProductInput } from './product.pipes';
import { ProductsService } from './products.service';
import { JsonBodyGuard } from './request-pipeline';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list() {
    return this.products.list();
  }

  @Get(':id')
  get(@Param('id', ProductIdPipe) id: number) {
    return this.products.get(id);
  }

  @Post()
  @UseGuards(JsonBodyGuard)
  create(@Body(ProductBodyPipe) product: ProductInput) {
    return this.products.create(product);
  }

  @Put(':id')
  @UseGuards(JsonBodyGuard)
  update(@Param('id', ProductIdPipe) id: number, @Body(ProductBodyPipe) product: ProductInput) {
    return this.products.update(id, product);
  }

  @Delete(':id')
  remove(@Param('id', ProductIdPipe) id: number) {
    return this.products.remove(id);
  }

  @All()
  collectionMethodNotAllowed(@Res({ passthrough: true }) res: Response) {
    res.setHeader('Allow', 'GET, HEAD, POST');
    throw new HttpException('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED);
  }

  @All(':id')
  itemMethodNotAllowed(@Param('id', ProductIdPipe) _id: number, @Res({ passthrough: true }) res: Response) {
    res.setHeader('Allow', 'GET, HEAD, PUT, DELETE');
    throw new HttpException('Method not allowed', HttpStatus.METHOD_NOT_ALLOWED);
  }
}
