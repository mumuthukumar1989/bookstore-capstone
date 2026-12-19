import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Recommends books based on the customer's previous order history,
   * matching preferred categories and authors, with fallback to bestsellers.
   */
  async getPersonalizedRecommendations(userId: string, limit = 8) {
    // 1. Get user's purchased book categories and authors
    const pastOrderItems = await this.prisma.orderItem.findMany({
      where: {
        order: {
          userId,
          isCancelled: false,
        },
      },
      include: {
        book: {
          select: {
            id: true,
            categoryId: true,
            publisherId: true,
            author: true,
          },
        },
      },
    });

    const purchasedBookIds = new Set<string>();
    const preferredCategoryIds = new Set<string>();
    const preferredAuthors = new Set<string>();

    for (const item of pastOrderItems) {
      if (item.book) {
        purchasedBookIds.add(item.book.id);
        preferredCategoryIds.add(item.book.categoryId);
        preferredAuthors.add(item.book.author);
      }
    }

    let recommendedBooks = [];

    // If user has order history, recommend books from matching categories/authors
    if (preferredCategoryIds.size > 0 || preferredAuthors.size > 0) {
      recommendedBooks = await this.prisma.book.findMany({
        where: {
          id: { notIn: Array.from(purchasedBookIds) },
          OR: [
            { categoryId: { in: Array.from(preferredCategoryIds) } },
            { author: { in: Array.from(preferredAuthors) } },
          ],
        },
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          publisher: { select: { id: true, name: true, slug: true } },
        },
        orderBy: [{ rating: 'desc' }, { reviewCount: 'desc' }],
      });
    }

    // Fallback if user has no orders or fewer than limit books found
    if (recommendedBooks.length < limit) {
      const remainingNeeded = limit - recommendedBooks.length;
      const existingIds = [
        ...Array.from(purchasedBookIds),
        ...recommendedBooks.map((b) => b.id),
      ];

      const fallbackBooks = await this.prisma.book.findMany({
        where: {
          id: { notIn: existingIds },
          OR: [{ isBestseller: true }, { isFeatured: true }, { isTrending: true }],
        },
        take: remainingNeeded,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          publisher: { select: { id: true, name: true, slug: true } },
        },
        orderBy: { rating: 'desc' },
      });

      recommendedBooks.push(...fallbackBooks);
    }

    const now = new Date();
    return recommendedBooks.map((book) => {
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
        recommendationReason:
          pastOrderItems.length > 0
            ? 'Based on your previous order history & preferences'
            : 'Popular bestselling recommendation',
      };
    });
  }
}
