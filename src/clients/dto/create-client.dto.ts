import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  client_ar_name: string;

  @IsString()
  @IsNotEmpty()
  client_en_name: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  client_logo_url?: string;
}
