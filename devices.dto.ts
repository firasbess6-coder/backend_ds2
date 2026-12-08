import { IsEnum, IsString, Matches, MaxLength, ValidateIf } from 'class-validator';
import { DeviceGrade, DeviceStatus } from './device.entity';

export class CreateDeviceDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  serialNumber: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(80)
  brand: string;

  @IsString()
  @Matches(/\S/)
  @MaxLength(100)
  model: string;
}

export class UpdateDeviceDto {
  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(DeviceGrade)
  grade?: DeviceGrade;
}
