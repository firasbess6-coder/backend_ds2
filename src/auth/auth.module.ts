import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { settings } from '../config';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';

if (settings.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET doit contenir au moins 32 caractères dans .env.');
}

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: settings.jwtSecret,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthController],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AuthModule {}
