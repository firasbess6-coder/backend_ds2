import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { hash, truncates } from 'bcryptjs';
import { Repository } from 'typeorm';
import { isMysqlError } from '../database/mysql-error';
import { Role, User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  async create(email: string, password: string, username: string, role: Role) {
    if (truncates(password)) {
      throw new BadRequestException('Le mot de passe est limité à 72 octets.');
    }

    const user = new User();
    user.email = email.trim().toLowerCase();
    user.username = username.trim();
    // Fel base nsajjlou el basma mta3 el kelma esserriya.
    user.password = await hash(password, 10);
    user.role = role;

    try {
      await this.users.save(user);
    } catch (error) {
      if (isMysqlError(error, 'ER_DUP_ENTRY')) {
        throw new ConflictException('Cette adresse email est déjà utilisée.');
      }
      throw error;
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    };
  }

  findForLogin(email: string) {
    const loginEmail = email.trim().toLowerCase();

    // Na9raw el basma ken wa9t el connexion bech nethabtou mel kelma esserriya.
    return this.users.findOne({
      where: { email: loginEmail },
      select: { id: true, role: true, password: true },
    });
  }

  async getProfile(id: number) {
    const user = await this.users.findOneBy({ id });
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable.');
    }
    return user;
  }

  hasAdmin() {
    return this.users.existsBy({ role: Role.ADMIN });
  }
}
