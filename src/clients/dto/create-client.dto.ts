import { IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  client_ar_name: string;

  @IsString()
  @IsNotEmpty()
  client_en_name: string;

  @IsUrl({require_tld: false, require_protocol: true})
  @IsNotEmpty()
  @IsOptional()
  client_logo_url?: string;
}
