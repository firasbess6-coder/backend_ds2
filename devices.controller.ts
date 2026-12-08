import { BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequireRole } from '../auth/auth.decorators';
import { isMysqlError } from '../database/mysql-error';
import { Role } from '../users/user.entity';
import { Device } from './device.entity';
import { CreateDeviceDto, UpdateDeviceDto } from './devices.dto';

@Controller('devices')
export class DevicesController {
  constructor(@InjectRepository(Device) private readonly devices: Repository<Device>) {}

  @Get()
  findAll() {
    return this.devices.find({ order: { id: 'ASC' } });
  }

  @Post()
  async create(@Body() dto: CreateDeviceDto) {
    const device = new Device();
    device.serialNumber = dto.serialNumber.trim();
    device.brand = dto.brand.trim();
    device.model = dto.model.trim();

    try {
      return await this.devices.save(device);
    } catch (error) {
      if (isMysqlError(error, 'ER_DUP_ENTRY')) {
        // Ma najmouch nsajjlou zouz ajhza b nafs numero de serie.
        throw new ConflictException('Ce numéro de série est déjà enregistré.');
      }
      throw error;
    }
  }

  @Patch(':id')
  @RequireRole(Role.TECH)
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDeviceDto) {
    if (dto.status === undefined && dto.grade === undefined) {
      throw new BadRequestException('Indique le statut ou le grade.');
    }
    const result = await this.devices.update(id, dto);
    if (!result.affected) {
      throw new NotFoundException('Appareil introuvable.');
    }
    return this.devices.findOneBy({ id });
  }

  @Delete(':id')
  @RequireRole(Role.ADMIN)
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.devices.delete(id);
      if (!result.affected) {
        throw new NotFoundException('Appareil introuvable.');
      }
    } catch (error) {
      if (isMysqlError(error, 'ER_ROW_IS_REFERENCED_2')) {
        throw new ConflictException('Cet appareil figure dans une intervention.');
      }
      throw error;
    }
  }
}
