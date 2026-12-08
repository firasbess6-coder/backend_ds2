import { IsInt, IsNumber, IsString, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';

export class CreatePartDto {
  @IsString()
  @Matches(/\S/)
  @MaxLength(120)
  name: string;

  @IsInt()
  @Min(0)
  @Max(4_294_967_295)
  stock: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999.99)
  price: number;
}

export class UpdatePartDto {
  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(4_294_967_295)
  stock?: number;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99_999_999.99)
  price?: number;
}
