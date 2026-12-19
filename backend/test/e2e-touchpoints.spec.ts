import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('📚 E-Commerce Bookstore Platform — 12 Customer Journey Touchpoints E2E', () => {
  jest.setTimeout(30000);
  let app: INestApplication;
  let authToken: string;
  let customerId: string;
  let sampleBookId: string;
  let sampleAddressId: string;
  let testOrderId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ==========================================
  // Touchpoints 1 & 2: Login & Authentication
  // ==========================================
  describe('Touchpoints 1 & 2: User Authentication & Gift Points Ledger', () => {
    it('POST /api/auth/login — should authenticate customer and return JWT token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'customer@bookstore.com',
          password: 'Password@123',
        })
        .expect(200);

      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toHaveProperty('email', 'customer@bookstore.com');
      authToken = res.body.token;
      customerId = res.body.user.id;
    });

    it('GET /api/auth/profile — should retrieve customer profile with gift points', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.email).toBe('customer@bookstore.com');
      expect(res.body.giftPoints).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(res.body.addresses)).toBe(true);
      if (res.body.addresses.length > 0) {
        sampleAddressId = res.body.addresses[0].id;
      }
    });

    it('GET /api/auth/gift-points — should return gift points ledger and dollar value', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/auth/gift-points')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('currentBalance');
      expect(res.body).toHaveProperty('pointValueDollars');
      expect(Array.isArray(res.body.transactions)).toBe(true);
    });
  });

  // ==========================================
  // Touchpoint 5: Select Category of Products
  // ==========================================
  describe('Touchpoint 5: Category Selection', () => {
    it('GET /api/categories — should return list of categories with book counts', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/categories')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(6);
      expect(res.body[0]).toHaveProperty('slug');
      expect(res.body[0]).toHaveProperty('_count');
    });
  });

  // ==========================================
  // Touchpoint 6: Browse Brands / Publishers
  // ==========================================
  describe('Touchpoint 6: Browse Publishers / Brands', () => {
    it('GET /api/publishers — should return list of publisher brands', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/publishers')
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(6);
      expect(res.body.some((p: any) => p.slug === 'oreilly-media')).toBe(true);
    });
  });

  // ==========================================
  // Touchpoint 3: Access Product Catalogue
  // ==========================================
  describe('Touchpoint 3: Product Catalogue Navigation', () => {
    it('GET /api/books — should search and filter books with pagination', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/books')
        .query({ page: 1, limit: 12, sortBy: 'popularity' })
        .expect(200);

      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.data.length).toBeGreaterThan(0);
      sampleBookId = res.body.data[0].id;
    });

    it('GET /api/books?category=technology-ai — should filter books by category', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/books')
        .query({ category: 'technology-ai' })
        .expect(200);

      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data.every((b: any) => b.category.slug === 'technology-ai')).toBe(true);
    });
  });

  // ==========================================
  // Touchpoint 7: Select Product with Tentative Delivery Date & Related
  // ==========================================
  describe('Touchpoint 7: Product Details & Tentative Delivery Date Tagging', () => {
    it('GET /api/books/:id — should return book with computed tentative delivery date', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/books/${sampleBookId}`)
        .expect(200);

      expect(res.body.id).toBe(sampleBookId);
      expect(res.body).toHaveProperty('tentativeDeliveryDate');
      expect(res.body).toHaveProperty('tentativeDeliveryText');
      expect(res.body.deliveryDaysEstimate).toBeGreaterThan(0);
    });

    it('GET /api/books/:id/related — should return related recommendations', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/books/${sampleBookId}/related`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // ==========================================
  // Touchpoint 8: Shopping Basket / Cart
  // ==========================================
  describe('Touchpoint 8: Shopping Basket Management', () => {
    it('POST /api/cart/items — should add book to shopping basket', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/cart/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ bookId: sampleBookId, quantity: 2 })
        .expect(201);

      expect(res.body.items.length).toBeGreaterThan(0);
      expect(res.body.summary.totalItems).toBeGreaterThanOrEqual(2);
      expect(res.body.summary.subtotal).toBeGreaterThan(0);
    });

    it('GET /api/cart — should get shopping basket with tax and delivery estimates', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/cart')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body).toHaveProperty('items');
      expect(res.body).toHaveProperty('summary');
      expect(res.body.summary).toHaveProperty('estimatedTax');
      expect(res.body.summary).toHaveProperty('estimatedTotal');
    });
  });

  // ==========================================
  // Touchpoint 9: Delivery Address Selection
  // ==========================================
  describe('Touchpoint 9: Delivery Address Selection', () => {
    it('GET /api/addresses — should list saved shipping addresses', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/addresses')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      sampleAddressId = res.body[0].id;
    });
  });

  // ==========================================
  // Touchpoints 10 & 11: Checkout, Payment & Gift Points Redemption
  // ==========================================
  describe('Touchpoints 10 & 11: Payment & Gift Points Redemption & Order Placement', () => {
    it('POST /api/orders/checkout — should place order and apply gift points discount', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/orders/checkout')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          addressId: sampleAddressId,
          paymentMethod: 'CREDIT_CARD',
          pointsToRedeem: 20, // $2.00 discount
          deliveryInstructions: 'Handle with care',
        })
        .expect(201);

      expect(res.body).toHaveProperty('orderNumber');
      expect(res.body).toHaveProperty('canCancelUntil');
      expect(res.body.canCancel).toBe(true);
      expect(res.body.pointsRedeemed).toBe(20);
      expect(Number(res.body.pointsDiscountAmount)).toBe(2.0);
      testOrderId = res.body.id;
    });
  });

  // ==========================================
  // Touchpoint 12: 48-Hour Order Cancellation Rule
  // ==========================================
  describe('Touchpoint 12: Cancel Order Within 48 Hours', () => {
    it('POST /api/orders/:id/cancel — should cancel order within 48 hours and refund points', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/orders/${testOrderId}/cancel`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ reason: 'E2E Testing 48-Hour Cancellation Guarantee' })
        .expect(201);

      expect(res.body.message).toContain('successfully cancelled');
      expect(res.body.cancelledOrder.isCancelled).toBe(true);
      expect(res.body.cancelledOrder.orderStatus).toBe('CANCELLED');
    });
  });

  // ==========================================
  // Touchpoint 4: Order History with Buy It Again
  // ==========================================
  describe('Touchpoint 4: Order History with Buy It Again', () => {
    it('GET /api/orders — should return order history with 48h cancellation countdowns', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('cancellationTimeRemainingText');
    });

    it('POST /api/orders/:id/buy-it-again — should re-add items from past order to cart', async () => {
      const ordersRes = await request(app.getHttpServer())
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`);

      const targetOrder = ordersRes.body[0];

      const res = await request(app.getHttpServer())
        .post(`/api/orders/${targetOrder.id}/buy-it-again`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(201);

      expect(res.body.message).toContain('Added');

      // Verify cart has items again
      const cartRes = await request(app.getHttpServer())
        .get('/api/cart')
        .set('Authorization', `Bearer ${authToken}`);

      expect(cartRes.body.items.length).toBeGreaterThan(0);
    });
  });

  // ==========================================
  // Recommendations Engine
  // ==========================================
  describe('Recommendation Engine based on Order History', () => {
    it('GET /api/recommendations/for-you — should return personalized recommendations', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/recommendations/for-you')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toHaveProperty('recommendationReason');
    });
  });
});
