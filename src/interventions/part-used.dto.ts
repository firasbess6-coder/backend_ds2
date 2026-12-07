import { IsInt, Max, Min } from 'class-validator';

// Kol 9ot3a 3andha identifiant w 9addech bech n9ossou mel stock.
export class PartUsedDto {
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  partId: number;

  @IsInt()
  @Min(1)
  @Max(4_294_967_295)
  quantity: number;
}
