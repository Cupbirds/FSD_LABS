import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthUser, Role } from './auth.types';

@Injectable()
export class AuthzService {
  hasRole(user: AuthUser | undefined, allowedRoles: Role[]) {
    return Boolean(user && allowedRoles.includes(user.role));
  }

  assertRole(user: AuthUser | undefined, allowedRoles: Role[]) {
    if (!this.hasRole(user, allowedRoles)) throw new ForbiddenException('Your account does not have permission to access this resource.');
  }
}
