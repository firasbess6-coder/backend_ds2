import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../users/user.entity';
import { ACCESS_KEY, JwtUser, ROLE_KEY } from './auth.decorators';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const route = context.getHandler();
    const access = this.reflector.get<string>(ACCESS_KEY, route);
    if (access === 'public') {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authorization: string | undefined = request.headers.authorization;

    if (authorization === undefined) {
      // Fel tasjil tnajem ta3mel 7seb TECH blech jeton.
      if (access === 'optional') {
        return true;
      }
      throw new UnauthorizedException('Token Bearer requis.');
    }

    // Na5dhou el jeton mel entete mta3 ettalab.
    const headerParts = authorization.split(' ');
    if (headerParts.length !== 2 || headerParts[0].toLowerCase() !== 'bearer' || !headerParts[1]) {
      throw new UnauthorizedException('Token Bearer requis.');
    }
    const token = headerParts[1];

    let user: JwtUser;
    try {
      user = this.jwt.verify<JwtUser>(token);
    } catch {
      throw new UnauthorizedException('Token invalide ou expiré.');
    }

    request.user = user;
    const requiredRole = this.reflector.get<Role>(ROLE_KEY, route);
    if (requiredRole === undefined) {
      return true;
    }
    return requiredRole === user.role;
  }
}
