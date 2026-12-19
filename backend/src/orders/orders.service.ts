import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CheckoutDto } from './dto/checkout.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async checkout(userId: string, dto: CheckoutDto) {
    // 1. Fetch user's cart items
    const cartItems = await this.prisma.cartItem.findMany({
      where: { userId },
      include: { book: true },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException('Cannot checkout: your shopping cart is empty');
    }

    // 2. Validate Address
    const address = await this.prisma.address.findFirst({
      where: { id: dto.addressId, userId },
    });

    if (!address) {
      throw new NotFoundException(`Delivery address not found`);
    }

    const shippingAddressText = `${address.fullName}, ${address.phone} | ${address.street}, ${address.city}, ${address.state} ${address.zipCode}, ${address.country} (${address.addressType})`;

    // 3. Stock Check & Subtotal
    let subtotal = 0;
    let maxDeliveryDays = 3;

    for (const item of cartItems) {
      if (item.book.stockQuantity < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for '${item.book.title}'. Available: ${item.book.stockQuantity}`,
        );
      }
      const lineTotal = Number((Number(item.book.price) * item.quantity).toFixed(2));
      subtotal += lineTotal;
      if (item.book.deliveryDaysEstimate > maxDeliveryDays) {
        maxDeliveryDays = item.book.deliveryDaysEstimate;
      }
    }

    subtotal = Number(subtotal.toFixed(2));
    const shippingFee = subtotal >= 35 ? 0.0 : 4.99;
    const tax = Number((subtotal * 0.08).toFixed(2));

    // 4. Gift Points Redemption Check
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    let pointsToRedeem = dto.pointsToRedeem || 0;
    if (pointsToRedeem > user.giftPoints) {
      throw new BadRequestException(
        `You only have ${user.giftPoints} gift points available (requested ${pointsToRedeem})`,
      );
    }

    // 1 point = $0.10 discount
    let pointsDiscount = Number((pointsToRedeem * 0.1).toFixed(2));
    const grossTotal = subtotal + shippingFee + tax;
    if (pointsDiscount > grossTotal) {
      pointsDiscount = grossTotal;
      pointsToRedeem = Math.ceil(grossTotal / 0.1);
    }

    const totalAmount = Number((grossTotal - pointsDiscount).toFixed(2));

    // 5. Generate Order Number & Estimated Delivery
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `BK-${new Date().getFullYear()}-${randomSuffix}`;

    const orderDate = new Date();
    const estimatedDeliveryDate = new Date(
      orderDate.getTime() + maxDeliveryDays * 24 * 60 * 60 * 1000,
    );
    // 48-Hour Cancellation Window
    const canCancelUntil = new Date(orderDate.getTime() + 48 * 60 * 60 * 1000);

    // 6. Execute Transaction
    const order = await this.prisma.$transaction(async (tx) => {
      // Create Order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          addressId: address.id,
          shippingAddressText,
          subtotal,
          tax,
          shippingFee,
          pointsRedeemed: pointsToRedeem,
          pointsDiscountAmount: pointsDiscount,
          totalAmount,
          paymentMethod: dto.paymentMethod,
          paymentStatus: PaymentStatus.COMPLETED,
          orderStatus: OrderStatus.PLACED,
          orderDate,
          estimatedDeliveryDate,
          canCancelUntil,
        },
      });

      // Create Order Items & Decrement Stock
      for (const item of cartItems) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            bookId: item.bookId,
            bookTitle: item.book.title,
            bookAuthor: item.book.author,
            bookCoverImage: item.book.coverImage,
            unitPrice: item.book.price,
            quantity: item.quantity,
            totalPrice: Number((Number(item.book.price) * item.quantity).toFixed(2)),
          },
        });

        await tx.book.update({
          where: { id: item.bookId },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
      }

      // Deduct redeemed points if any
      if (pointsToRedeem > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { giftPoints: { decrement: pointsToRedeem } },
        });

        await tx.giftPointTransaction.create({
          data: {
            userId,
            points: -pointsToRedeem,
            type: 'ORDER_REDEMPTION',
            orderId: newOrder.id,
            description: `Redeemed ${pointsToRedeem} points ($${pointsDiscount} discount) on Order ${orderNumber}`,
          },
        });
      }

      // Award purchase bonus points (10 points per order)
      const earnedPoints = 10;
      await tx.user.update({
        where: { id: userId },
        data: { giftPoints: { increment: earnedPoints } },
      });

      await tx.giftPointTransaction.create({
        data: {
          userId,
          points: earnedPoints,
          type: 'PURCHASE_REWARD',
          orderId: newOrder.id,
          description: `Earned ${earnedPoints} reward points from Order ${orderNumber}`,
        },
      });

      // Clear Shopping Cart
      await tx.cartItem.deleteMany({ where: { userId } });

      return newOrder;
    });

    return this.findOne(userId, order.id);
  }

  async findAllForUser(userId: string) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      include: {
        items: true,
      },
      orderBy: { orderDate: 'desc' },
    });

    return orders.map((order) => this.enrichOrderWithCancelDetails(order));
  }

  async findOne(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: {
        items: true,
        address: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID '${orderId}' not found`);
    }

    return this.enrichOrderWithCancelDetails(order);
  }

  async cancelOrder(userId: string, orderId: string, dto: CancelOrderDto) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException(`Order not found`);
    }

    if (order.isCancelled || order.orderStatus === OrderStatus.CANCELLED) {
      throw new BadRequestException('Order is already cancelled');
    }

    if (order.orderStatus === OrderStatus.DELIVERED) {
      throw new BadRequestException('Delivered orders cannot be cancelled');
    }

    const now = new Date();
    if (now > order.canCancelUntil) {
      const placedDate = order.orderDate.toLocaleString('en-US');
      throw new ForbiddenException(
        `Cancellation window expired. Orders can only be cancelled within 48 hours of placement (Placed: ${placedDate}).`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      // 1. Update order status
      await tx.order.update({
        where: { id: orderId },
        data: {
          orderStatus: OrderStatus.CANCELLED,
          isCancelled: true,
          cancellationReason: dto.reason || 'Cancelled by customer within 48 hours',
          cancelledAt: now,
        },
      });

      // 2. Restore book stock quantities
      for (const item of order.items) {
        await tx.book.update({
          where: { id: item.bookId },
          data: { stockQuantity: { increment: item.quantity } },
        });
      }

      // 3. Refund redeemed gift points if any
      if (order.pointsRedeemed > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { giftPoints: { increment: order.pointsRedeemed } },
        });

        await tx.giftPointTransaction.create({
          data: {
            userId,
            points: order.pointsRedeemed,
            type: 'ORDER_CANCELLED_REFUND',
            orderId: order.id,
            description: `Refund of ${order.pointsRedeemed} gift points from cancelled Order ${order.orderNumber}`,
          },
        });
      }
    });

    return {
      message: `Order ${order.orderNumber} successfully cancelled within the 48-hour window. Any redeemed gift points have been refunded.`,
      cancelledOrder: await this.findOne(userId, orderId),
    };
  }

  async buyItAgain(userId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException(`Order not found`);
    }

    let addedCount = 0;

    for (const item of order.items) {
      const book = await this.prisma.book.findUnique({
        where: { id: item.bookId },
      });

      if (book && book.stockQuantity > 0) {
        const existing = await this.prisma.cartItem.findUnique({
          where: {
            userId_bookId: { userId, bookId: item.bookId },
          },
        });

        if (existing) {
          await this.prisma.cartItem.update({
            where: { id: existing.id },
            data: { quantity: existing.quantity + item.quantity },
          });
        } else {
          await this.prisma.cartItem.create({
            data: {
              userId,
              bookId: item.bookId,
              quantity: item.quantity,
            },
          });
        }
        addedCount++;
      }
    }

    return {
      message: `Added ${addedCount} items from Order ${order.orderNumber} to your shopping basket!`,
    };
  }

  private enrichOrderWithCancelDetails<T extends { orderDate: Date; canCancelUntil: Date; isCancelled: boolean; orderStatus: OrderStatus }>(order: T) {
    const now = new Date();
    const canCancel = !order.isCancelled && order.orderStatus === OrderStatus.PLACED && now < order.canCancelUntil;
    const millisecondsLeft = order.canCancelUntil.getTime() - now.getTime();
    const hoursLeft = canCancel ? Math.max(0, Math.floor(millisecondsLeft / (1000 * 60 * 60))) : 0;
    const minutesLeft = canCancel ? Math.max(0, Math.floor((millisecondsLeft % (1000 * 60 * 60)) / (1000 * 60))) : 0;

    return {
      ...order,
      canCancel,
      cancellationPolicy: 'Orders are eligible for full cancellation within 48 hours of purchase.',
      hoursLeftToCancel: hoursLeft,
      minutesLeftToCancel: minutesLeft,
      cancellationTimeRemainingText: canCancel
        ? `${hoursLeft}h ${minutesLeft}m remaining to cancel`
        : 'Cancellation window expired (48h limit)',
    };
  }
}
