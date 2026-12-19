import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentMethod } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CheckoutDto {
  @ApiProperty({ example: 'uuid-of-shipping-address', description: 'Selected shipping address ID' })
  @IsString()
  @IsNotEmpty()
  addressId: string;

  @ApiProperty({
    enum: PaymentMethod,
    example: PaymentMethod.CREDIT_CARD,
    description: 'Payment method: CREDIT_CARD, DEBIT_CARD, UPI, NET_BANKING, CASH_ON_DELIVERY, GIFT_POINTS',
  })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @ApiPropertyOptional({ example: 50, default: 0, description: 'Number of gift points to redeem for discount' })
  @IsOptional()
  @IsInt()
  @Min(0)
  pointsToRedeem?: number = 0;

  @ApiPropertyOptional({ example: 'Please leave package by the front door', description: 'Delivery instructions' })
  @IsOptional()
  @IsString()
  deliveryInstructions?: string;
}
