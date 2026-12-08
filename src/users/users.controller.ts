import { Controller, Get } from '@nestjs/common';
import { CurrentUser, JwtUser, RequireRole } from '../auth/auth.decorators';
import { Role } from './user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('profile')
  @RequireRole(Role.ADMIN)
  getProfile(@CurrentUser() user: JwtUser) {
    return this.users.getProfile(user.sub);
  }
}
