import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(userId: string) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        book: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            publisher: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    let subtotal = 0;
    let totalItems = 0;

    const enrichedItems = items.map((item) => {
      const price = Number(item.book.price);
      const lineTotal = Number((price * item.quantity).toFixed(2));
      subtotal += lineTotal;
      totalItems += item.quantity;

      const now = new Date();
      const days = item.book.deliveryDaysEstimate || 3;
      const estDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

      return {
        id: item.id,
        bookId: item.bookId,
        quantity: item.quantity,
        unitPrice: price,
        lineTotal,
        inStock: item.book.stockQuantity >= item.quantity,
        availableStock: item.book.stockQuantity,
        book: {
          id: item.book.id,
          title: item.book.title,
          author: item.book.author,
          coverImage: item.book.coverImage,
          price: price,
          originalPrice: item.book.originalPrice ? Number(item.book.originalPrice) : null,
          format: item.book.format,
          category: item.book.category,
          publisher: item.book.publisher,
          deliveryDaysEstimate: item.book.deliveryDaysEstimate,
          tentativeDeliveryDate: estDate.toISOString(),
          tentativeDeliveryText: `Arrives in ${days} days`,
        },
      };
    });

    subtotal = Number(subtotal.toFixed(2));
    const shippingFee = subtotal >= 35 || subtotal === 0 ? 0.0 : 4.99;
    const taxRate = 0.08; // 8% sales tax
    const estimatedTax = Number((subtotal * taxRate).toFixed(2));
    const estimatedTotal = Number((subtotal + shippingFee + estimatedTax).toFixed(2));

    return {
      items: enrichedItems,
      summary: {
        totalItems,
        subtotal,
        shippingFee,
        freeShippingThreshold: 35.0,
        amountForFreeShipping: subtotal < 35 && subtotal > 0 ? Number((35 - subtotal).toFixed(2)) : 0,
        estimatedTax,
        estimatedTotal,
      },
    };
  }

  async addToCart(userId: string, dto: AddToCartDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID '${dto.bookId}' not found`);
    }

    const requestedQty = dto.quantity || 1;

    if (book.stockQuantity < requestedQty) {
      throw new BadRequestException(`Only ${book.stockQuantity} copies available in stock`);
    }

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId: dto.bookId,
        },
      },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + requestedQty;
      if (book.stockQuantity < newQty) {
        throw new BadRequestException(`Cannot add more. Stock limit is ${book.stockQuantity}`);
      }

      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await this.prisma.cartItem.create({
        data: {
          userId,
          bookId: dto.bookId,
          quantity: requestedQty,
        },
      });
    }

    return this.getCart(userId);
  }

  async updateItemQuantity(userId: string, itemId: string, dto: UpdateCartItemDto) {
    const cartItem = await this.prisma.cartItem.findFirst({
      where: { id: itemId, userId },
      include: { book: true },
    });

    if (!cartItem) {
      throw new NotFoundException(`Cart item not found`);
    }

    if (dto.quantity <= 0) {
      await this.prisma.cartItem.delete({
        where: { id: itemId },
      });
    } else {
      if (cartItem.book.stockQuantity < dto.quantity) {
        throw new BadRequestException(`Only ${cartItem.book.stockQuantity} copies available in stock`);
      }

      await this.prisma.cartItem.update({
        where: { id: itemId },
        data: { quantity: dto.quantity },
      });
    }

    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string) {
    const cartItem = await this.prisma.cartItem.findFirst({
      where: { id: itemId, userId },
    });

    if (!cartItem) {
      throw new NotFoundException(`Cart item not found`);
    }

    await this.prisma.cartItem.delete({
      where: { id: itemId },
    });

    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    await this.prisma.cartItem.deleteMany({
      where: { userId },
    });

    return { message: 'Cart cleared successfully' };
  }
}
