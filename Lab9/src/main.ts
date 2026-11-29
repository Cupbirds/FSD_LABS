import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'node:path';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ApiExceptionFilter, RequestInterceptor, requestMiddleware } from './request-pipeline';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.use(requestMiddleware);
  app.useGlobalInterceptors(new RequestInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter());
  app.useStaticAssets(join(__dirname, '..', 'public'));
  await app.listen(process.env.PORT ?? 3009);
}

void bootstrap();
