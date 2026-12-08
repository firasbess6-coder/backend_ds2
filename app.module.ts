import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { settings } from './config';
import { DevicesModule } from './devices/devices.module';
import { InterventionsModule } from './interventions/interventions.module';
import { PartsModule } from './parts/parts.module';
import { UsersModule } from './users/users.module';

const localHosts = ['127.0.0.1', 'localhost', '::1'];
const usesLocalMysql = localHosts.includes(settings.dbHost);

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: settings.dbHost,
      port: settings.dbPort,
      username: settings.dbUser,
      password: settings.dbPassword,
      database: settings.dbName,
      charset: 'utf8mb4',
      autoLoadEntities: true,
      synchronize: true,
      retryAttempts: 2,
      extra: {
        decimalNumbers: true,
        // Ken el base ma7alliya, MySQL ynajem yab3ath el mefta7.
        allowPublicKeyRetrieval: usesLocalMysql,
      },
    }),
    AuthModule,
    UsersModule,
    PartsModule,
    DevicesModule,
    InterventionsModule,
  ],
})
export class AppModule {}
