import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: 'John Doe', description: 'Full name of recipient' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: '+1 (555) 019-2834', description: 'Phone number for delivery contact' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: '452 Broadway, Apt 4B', description: 'Street address' })
  @IsString()
  @IsNotEmpty()
  street: string;

  @ApiProperty({ example: 'New York', description: 'City' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'NY', description: 'State or Province' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ example: '10013', description: 'ZIP / Postal code' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiPropertyOptional({ example: 'United States', default: 'United States' })
  @IsOptional()
  @IsString()
  country?: string = 'United States';

  @ApiPropertyOptional({ example: 'Home', default: 'Home', description: 'Home, Office, Other' })
  @IsOptional()
  @IsString()
  addressType?: string = 'Home';

  @ApiPropertyOptional({ example: true, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;
}
