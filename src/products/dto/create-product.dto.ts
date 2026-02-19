import { IsNotEmpty, IsOptional, IsString, IsNumber, IsPositive } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  product_ar_name: string;

  @IsString()
  @IsNotEmpty()
  product_en_name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  image_url?: string;

  @IsNumber()
  @IsPositive()
  category_id: number;
}