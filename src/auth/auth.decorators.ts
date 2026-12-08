import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Role } from '../users/user.entity';

export interface JwtUser {
  // sub houwa mo3arref el 7seb fel jeton.
  sub: number;
  role: Role;
}

export const ACCESS_KEY = 'access';
export const ROLE_KEY = 'requiredRole';

export function Public() {
  return SetMetadata(ACCESS_KEY, 'public');
}

export function OptionalToken() {
  return SetMetadata(ACCESS_KEY, 'optional');
}

export function RequireRole(role: Role) {
  return SetMetadata(ROLE_KEY, role);
}

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest();
  return request.user;
});
