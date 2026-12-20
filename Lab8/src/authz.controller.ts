import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { AuthRequest } from './auth.types';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';

@Controller('authorization')
@UseGuards(AuthGuard, RolesGuard)
export class AuthzController {
  @Get('customer')
  @Roles('customer', 'admin')
  customerArea(@Req() request: AuthRequest) {
    return { message: `Welcome to your Velora account, ${request.user?.name}.`, role: request.user?.role };
  }

  @Get('admin')
  @Roles('admin')
  adminArea() {
    return { message: 'Admin access granted.' };
  }
}
