import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { BookQueryDto, BookSortBy } from './dto/book-query.dto';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: BookQueryDto) {
    const {
      search,
      category,
      publisher,
      format,
      minPrice,
      maxPrice,
      minRating,
      isFeatured,
      isBestseller,
      isTrending,
      sortBy = BookSortBy.POPULARITY,
      page = 1,
      limit = 12,
    } = query;

    const where: Prisma.BookWhereInput = {};

    if (search && search.trim() !== '') {
      where.OR = [
        { title: { contains: search.trim(), mode: 'insensitive' } },
        { author: { contains: search.trim(), mode: 'insensitive' } },
        { description: { contains: search.trim(), mode: 'insensitive' } },
        { subtitle: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = { slug: category };
    }

    if (publisher) {
      where.publisher = { slug: publisher };
    }

    if (format) {
      where.format = { equals: format, mode: 'insensitive' };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    if (isFeatured !== undefined) where.isFeatured = isFeatured;
    if (isBestseller !== undefined) where.isBestseller = isBestseller;
    if (isTrending !== undefined) where.isTrending = isTrending;

    // Sorting
    let orderBy: Prisma.BookOrderByWithRelationInput = { rating: 'desc' };
    switch (sortBy) {
      case BookSortBy.PRICE_ASC:
        orderBy = { price: 'asc' };
        break;
      case BookSortBy.PRICE_DESC:
        orderBy = { price: 'desc' };
        break;
      case BookSortBy.RATING:
        orderBy = { rating: 'desc' };
        break;
      case BookSortBy.NEWEST:
        orderBy = { createdAt: 'desc' };
        break;
      case BookSortBy.POPULARITY:
      default:
        orderBy = { reviewCount: 'desc' };
        break;
    }

    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          publisher: { select: { id: true, name: true, slug: true } },
        },
      }),
      this.prisma.book.count({ where }),
    ]);

    const enrichedBooks = books.map((book) => this.enrichWithDeliveryEstimate(book));

    return {
      data: enrichedBooks,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        publisher: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true, avatarUrl: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID '${id}' not found`);
    }

    return this.enrichWithDeliveryEstimate(book);
  }

  async findRelated(id: string, limit = 6) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      select: { categoryId: true, publisherId: true },
    });

    if (!book) {
      throw new NotFoundException(`Book not found`);
    }

    const related = await this.prisma.book.findMany({
      where: {
        id: { not: id },
        OR: [
          { categoryId: book.categoryId },
          { publisherId: book.publisherId },
        ],
      },
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        publisher: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { rating: 'desc' },
    });

    return related.map((b) => this.enrichWithDeliveryEstimate(b));
  }

  async getFeatured() {
    const books = await this.prisma.book.findMany({
      where: { isFeatured: true },
      take: 8,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        publisher: { select: { id: true, name: true, slug: true } },
      },
    });
    return books.map((b) => this.enrichWithDeliveryEstimate(b));
  }

  async getBestsellers() {
    const books = await this.prisma.book.findMany({
      where: { isBestseller: true },
      take: 8,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        publisher: { select: { id: true, name: true, slug: true } },
      },
    });
    return books.map((b) => this.enrichWithDeliveryEstimate(b));
  }

  async getTrending() {
    const books = await this.prisma.book.findMany({
      where: { isTrending: true },
      take: 8,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        publisher: { select: { id: true, name: true, slug: true } },
      },
    });
    return books.map((b) => this.enrichWithDeliveryEstimate(b));
  }

  private enrichWithDeliveryEstimate<T extends { deliveryDaysEstimate: number }>(book: T) {
    const now = new Date();
    const days = book.deliveryDaysEstimate || 3;
    const estDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const dateFormatted = estDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    return {
      ...book,
      tentativeDeliveryDate: estDate.toISOString(),
      tentativeDeliveryText: `Arrives by ${dateFormatted} (${days} business days)`,
    };
  }
}
