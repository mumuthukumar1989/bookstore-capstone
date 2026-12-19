import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CancelOrderDto {
  @ApiPropertyOptional({
    example: 'Changed my mind / Ordered by mistake',
    description: 'Reason for order cancellation (allowed within 48 hours of purchase)',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
