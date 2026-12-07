import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Intervention } from '../interventions/intervention.entity';

export enum Role {
  ADMIN = 'ADMIN',
  TECH = 'TECH',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 254, unique: true })
  email: string;

  @Column({ length: 60, select: false })
  password: string;

  @Column({ length: 80 })
  username: string;

  @Column({ type: 'enum', enum: Role, default: Role.TECH })
  role: Role;

  @OneToMany(() => Intervention, (intervention) => intervention.technician)
  interventions: Intervention[];
}
