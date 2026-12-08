import { BadRequestException, Body, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequireRole } from '../auth/auth.decorators';
import { isMysqlError } from '../database/mysql-error';
import { Role } from '../users/user.entity';
import { CreatePartDto, UpdatePartDto } from './parts.dto';
import { SparePart } from './spare-part.entity';

@Controller('parts')
export class PartsController {
  constructor(@InjectRepository(SparePart) private readonly parts: Repository<SparePart>) {}

  @Get()
  findAll() {
    return this.parts.find({ order: { id: 'ASC' } });
  }

  @Post()
  @RequireRole(Role.ADMIN)
  create(@Body() dto: CreatePartDto) {
    const part = new SparePart();
    part.name = dto.name.trim();
    part.stock = dto.stock;
    part.price = dto.price;
    return this.parts.save(part);
  }

  @Patch(':id')
  @RequireRole(Role.ADMIN)
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePartDto) {
    if (dto.stock === undefined && dto.price === undefined) {
      throw new BadRequestException('Indique le stock ou le prix.');
    }
    const result = await this.parts.update(id, dto);
    if (!result.affected) {
      throw new NotFoundException('Pièce introuvable.');
    }
    return this.parts.findOneBy({ id });
  }

  @Delete(':id')
  @RequireRole(Role.ADMIN)
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.parts.delete(id);
      if (!result.affected) {
        throw new NotFoundException('Pièce introuvable.');
      }
    } catch (error) {
      if (isMysqlError(error, 'ER_ROW_IS_REFERENCED_2')) {
        // Ken el 9ot3a testa3mlet fi tasli7a, n5alliouha fel base.
        throw new ConflictException('Cette pièce figure dans une intervention.');
      }
      throw error;
    }
  }
}
