import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @ApiProperty({ example: 'uuid-of-book', description: 'Book ID to review' })
  @IsString()
  @IsNotEmpty()
  bookId: string;

  @ApiProperty({ example: 5, description: 'Rating between 1 and 5 stars' })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({
    example: 'An incredible read! The concepts were explained with crisp clarity.',
    description: 'Review comments',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
