import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { isEmail, length } from 'class-validator';
import { AppModule } from './app.module';
import { settings } from './config';
import { Role } from './users/user.entity';
import { UsersService } from './users/users.service';

async function seedAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const users = app.get(UsersService);
    // Na3mlou awel 7seb ADMIN ken ma fammech wa7ed fel base.
    const adminExists = await users.hasAdmin();
    if (adminExists) {
      console.log('Un administrateur existe déjà.');
      return;
    }

    const email = settings.adminEmail;
    const username = settings.adminUsername.trim();
    const password = settings.adminPassword;
    const validEmail = isEmail(email) && email.length <= 254;
    const validUsername = length(username, 1, 80);
    const validPassword = length(password, 8, 72);
    if (!validEmail || !validUsername || !validPassword) {
      throw new Error('Vérifie ADMIN_EMAIL, ADMIN_USERNAME et ADMIN_PASSWORD dans .env.');
    }

    await users.create(email, password, username, Role.ADMIN);
    console.log(`Administrateur créé (${email}).`);
  } finally {
    await app.close();
  }
}

seedAdmin().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
