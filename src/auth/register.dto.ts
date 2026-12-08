import { Transform } from 'class-transformer';
import { IsEnum, IsString, Length, ValidateIf } from 'class-validator';
import { Role } from '../users/user.entity';
import { LoginDto } from './login.dto';

// Fel tasjil nesta3mlou nafs el email w kelmet esserr elli fel connexion.
export class RegisterDto extends LoginDto {
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.trim();
    }
    return value;
  })
  @IsString()
  @Length(1, 80)
  username: string;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(Role)
  role?: Role;
}
