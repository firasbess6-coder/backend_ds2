import { Body, Controller, ForbiddenException, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, truncates } from 'bcryptjs';
import { Role } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { CurrentUser, JwtUser, OptionalToken, Public } from './auth.decorators';
import { LoginDto } from './login.dto';
import { RegisterDto } from './register.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly users: UsersService, private readonly jwt: JwtService) {}

  @Post('register')
  @OptionalToken()
  register(@Body() dto: RegisterDto, @CurrentUser() user?: JwtUser) {
    // El 7seb jdid yabda TECH. Ken elli 3andou 7seb ADMIN ynajem ya3mel ADMIN e5er.
    let role = Role.TECH;
    if (dto.role === Role.ADMIN) {
      if (!user || user.role !== Role.ADMIN) {
        throw new ForbiddenException('Seul un administrateur peut créer un compte ADMIN.');
      }
      role = Role.ADMIN;
    }

    return this.users.create(dto.email, dto.password, dto.username, role);
  }

  @Post('login')
  @Public()
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    const user = await this.users.findForLogin(dto.email);
    if (!user || truncates(dto.password)) {
      throw new UnauthorizedException('Email ou mot de passe incorrect.');
    }

    const passwordIsCorrect = await compare(dto.password, user.password);
    if (!passwordIsCorrect) {
      throw new UnauthorizedException('Email ou mot de passe incorrect.');
    }

    // Fel jeton fama mo3arref el 7seb w eddawr mte3ou.
    const token = this.jwt.sign({ sub: user.id, role: user.role });
    return { access_token: token };
  }
}
