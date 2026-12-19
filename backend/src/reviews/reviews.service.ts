import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID '${dto.bookId}' not found`);
    }

    const review = await this.prisma.review.create({
      data: {
        userId,
        bookId: dto.bookId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    // Update book aggregate rating and review count
    const stats = await this.prisma.review.aggregate({
      where: { bookId: dto.bookId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await this.prisma.book.update({
      where: { id: dto.bookId },
      data: {
        rating: stats._avg.rating || 5.0,
        reviewCount: stats._count.id || 1,
      },
    });

    return review;
  }

  async findByBookId(bookId: string) {
    return this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
