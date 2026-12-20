import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { AuthzController } from './authz.controller';
import { AuthzService } from './authz.service';
import { RolesGuard } from './roles.guard';

@Module({
  controllers: [AuthController, AuthzController],
  providers: [AuthService, AuthzService, AuthGuard, RolesGuard],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  await app.listen(Number(process.env.PORT) || 3011);
  console.log(`Velora authentication API listening on http://localhost:${Number(process.env.PORT) || 3011}`);
}

void bootstrap();
