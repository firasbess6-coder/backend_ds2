import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { settings } from './config';

async function startServer() {
  const app = await NestFactory.create(AppModule);
  // Nethabtou mel ma3loumet mta3 ettalab 9bal ma nouslou lel traitement.
  const validation = new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  });
  app.useGlobalPipes(validation);
  await app.listen(settings.port, '127.0.0.1');
}

startServer();
