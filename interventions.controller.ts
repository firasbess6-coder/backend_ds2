import { Body, Controller, Post } from '@nestjs/common';
import { CurrentUser, JwtUser, RequireRole } from '../auth/auth.decorators';
import { Role } from '../users/user.entity';
import { CreateInterventionDto } from './interventions.dto';
import { InterventionsService } from './interventions.service';

@Controller('interventions')
export class InterventionsController {
  constructor(private readonly interventions: InterventionsService) {}

  @Post()
  @RequireRole(Role.TECH)
  create(@Body() dto: CreateInterventionDto, @CurrentUser() user: JwtUser) {
    return this.interventions.create(dto, user.sub);
  }
}
