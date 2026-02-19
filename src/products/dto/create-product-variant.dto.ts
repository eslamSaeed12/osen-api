import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive } from 'class-validator';

export class CreateProductVariantDto {
  @IsString()
  @IsOptional()
  size?: string;

  @IsString()
  @IsOptional()
  unit?: string;

  @IsString()
  @IsOptional()
  variant_image_url?: string;

  @IsNumber()
  @IsPositive()
  product_id: number;
}