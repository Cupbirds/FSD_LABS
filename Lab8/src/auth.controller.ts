import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { AuthRequest } from './auth.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() body: { name?: unknown; email?: unknown; password?: unknown }) {
    return this.auth.register(body?.name, body?.email, body?.password);
  }

  @Post('login')
  login(@Body() body: { email?: unknown; password?: unknown }) {
    return this.auth.login(body?.email, body?.password);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  profile(@Req() request: AuthRequest) {
    return request.user;
  }
}
