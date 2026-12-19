import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({ example: 'uuid-of-book', description: 'Book ID to add to cart' })
  @IsString()
  @IsNotEmpty()
  bookId: string;

  @ApiPropertyOptional({ example: 1, default: 1, description: 'Quantity to add' })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number = 1;
}
