import { Type } from 'class-transformer';
import { IsArray, IsInt, IsObject, IsString, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { PartUsedDto } from './part-used.dto';

export class CreateInterventionDto {
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  deviceId: number;

  @IsString()
  @Matches(/\S/)
  @MaxLength(2000)
  description: string;

  @IsArray()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => PartUsedDto)
  parts: PartUsedDto[];
}
