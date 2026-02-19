import { IsNotEmpty, IsString } from 'class-validator';

export class ConfirmPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Password is required to confirm this action' })
  currentPassword: string;
}
