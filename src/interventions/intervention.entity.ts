import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Device } from '../devices/device.entity';
import { SparePart } from '../parts/spare-part.entity';
import { User } from '../users/user.entity';

@Entity('interventions')
export class Intervention {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  date: Date;

  @Column({ type: 'text' })
  description: string;

  @Column()
  deviceId: number;

  @ManyToOne(() => Device, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'deviceId' })
  device: Device;

  @Column()
  technicianId: number;

  @ManyToOne(() => User, (user) => user.interventions, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'technicianId' })
  technician: User;

  // El table intervention_parts torbet kol tasli7a bel 9ta3 elli testa3mlou fiha.
  @ManyToMany(() => SparePart, (part) => part.interventions)
  @JoinTable({
    name: 'intervention_parts',
    joinColumn: { name: 'interventionId' },
    inverseJoinColumn: { name: 'partId' },
  })
  spareParts: SparePart[];
}
