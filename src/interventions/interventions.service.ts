import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Device, DeviceStatus } from '../devices/device.entity';
import { SparePart } from '../parts/spare-part.entity';
import { Intervention } from './intervention.entity';
import { CreateInterventionDto } from './interventions.dto';

@Injectable()
export class InterventionsService {
  constructor(private readonly dataSource: DataSource) {}

  create(dto: CreateInterventionDto, technicianId: number) {
    // Nsakrou el 9ta3 b nafs ettartib bech ettasli7at ma yetsakrouch 3la b3adhhom.
    const orderedParts = dto.parts.slice();
    orderedParts.sort((first, second) => first.partId - second.partId);

    for (let i = 1; i < orderedParts.length; i++) {
      const partId = orderedParts[i].partId;
      const previousPartId = orderedParts[i - 1].partId;
      if (partId === previousPartId) {
        throw new BadRequestException(`Indique la pièce ${partId} une seule fois.`);
      }
    }

    // El stock, el fiche w el statut yetbaddlou m3a b3adhhom. Ken fama ghalta, kol chay yarja3.
    return this.dataSource.transaction(async (manager) => {
      const device = await manager.findOne(Device, {
        where: { id: dto.deviceId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!device) {
        throw new NotFoundException('Appareil introuvable.');
      }

      const usedParts: SparePart[] = [];
      for (const requestedPart of orderedParts) {
        // MySQL y5alli el 9ot3a msakra lin toufa el transaction.
        const part = await manager.findOne(SparePart, {
          where: { id: requestedPart.partId },
          lock: { mode: 'pessimistic_write' },
        });
        if (!part) {
          throw new BadRequestException(`Pièce ${requestedPart.partId} introuvable.`);
        }
        if (part.stock < requestedPart.quantity) {
          throw new BadRequestException(`Stock insuffisant pour ${part.name}.`);
        }

        part.stock -= requestedPart.quantity;
        await manager.update(SparePart, part.id, { stock: part.stock });
        usedParts.push(part);
      }

      // Nsajjlou el fiche b mo3arref ettechnicien elli 3mal ettasli7a.
      const intervention = new Intervention();
      intervention.deviceId = device.id;
      intervention.technicianId = technicianId;
      intervention.description = dto.description.trim();
      intervention.spareParts = usedParts;
      await manager.save(intervention);
      await manager.update(Device, device.id, { status: DeviceStatus.REPAIRING });

      return {
        id: intervention.id,
        date: intervention.date,
        description: intervention.description,
        deviceId: intervention.deviceId,
        technicianId: intervention.technicianId,
        spareParts: usedParts,
        deviceStatus: DeviceStatus.REPAIRING,
      };
    });
  }
}
