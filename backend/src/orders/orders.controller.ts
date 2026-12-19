import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CheckoutDto } from './dto/checkout.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Orders, Checkout & Cancellation')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('checkout')
  @ApiOperation({
    summary: 'Complete checkout, apply gift points discount, process payment, and create order',
  })
  @ApiResponse({ status: 201, description: 'Order successfully placed' })
  @ApiResponse({ status: 400, description: 'Cart empty or invalid address/points' })
  async checkout(@CurrentUser('id') userId: string, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get order history with 48-hour cancellation countdowns' })
  @ApiResponse({ status: 200, description: 'List of past orders' })
  async findAll(@CurrentUser('id') userId: string) {
    return this.ordersService.findAllForUser(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get details of a specific order' })
  @ApiResponse({ status: 200, description: 'Order details' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  async findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.ordersService.findOne(userId, id);
  }

  @Post(':id/cancel')
  @ApiOperation({
    summary: 'Cancel an order within 48 hours of placement (restores stock & refunds gift points)',
  })
  @ApiResponse({ status: 200, description: 'Order cancelled successfully' })
  @ApiResponse({ status: 403, description: '48-hour cancellation window has expired' })
  async cancelOrder(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.ordersService.cancelOrder(userId, id, dto);
  }

  @Post(':id/buy-it-again')
  @ApiOperation({
    summary: 'One-click "Buy It Again": Re-add all items from a past order into current shopping cart',
  })
  @ApiResponse({ status: 200, description: 'Items added back to cart' })
  async buyItAgain(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.ordersService.buyItAgain(userId, id);
  }
}
