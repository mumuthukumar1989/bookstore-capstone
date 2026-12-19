import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PublishersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.publisher.findMany({
      include: {
        _count: {
          select: { books: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const publisher = await this.prisma.publisher.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    if (!publisher) {
      throw new NotFoundException(`Publisher/Brand with slug '${slug}' not found`);
    }

    return publisher;
  }
}
