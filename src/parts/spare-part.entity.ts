import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Intervention } from '../interventions/intervention.entity';

@Entity('spare_parts')
export class SparePart {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  name: string;

  @Column({ type: 'int', unsigned: true })
  stock: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @ManyToMany(() => Intervention, (intervention) => intervention.spareParts, { onDelete: 'RESTRICT' })
  interventions: Intervention[];
}
