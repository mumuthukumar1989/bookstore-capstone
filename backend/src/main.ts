import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Global API Prefix
  app.setGlobalPrefix('api');

  // Enable CORS for local and deployed frontend origins
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global DTO Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // OpenAPI Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('📚 Bookstore E-Commerce Platform API')
    .setDescription(
      'RESTful APIs & OpenAPI Specification for the AI Specialist Capstone Project.\n' +
        'Implements all 12 Customer Journey Touchpoints: Authentication, Catalogue, ' +
        'Delivery Estimates, Basket, Checkout, Gift Points Redemption, and 48-Hour Order Cancellation.',
    )
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter your Bearer JWT token here',
        in: 'header',
      },
      'bearer',
    )
    .addTag('Authentication & User', 'Login, registration, profile, and gift points ledger')
    .addTag('Categories', 'Product categories navigation')
    .addTag('Publishers (Brands)', 'Browse books by publisher/brand')
    .addTag('Books & Catalogue', 'Search, filter, delivery dates, and related books')
    .addTag('Shopping Cart', 'Basket management and totals calculation')
    .addTag('Delivery Addresses', 'Customer shipping addresses')
    .addTag('Orders, Checkout & Cancellation', 'Checkout, Gift Points, 48hr cancellation, and Buy It Again')
    .addTag('Recommendations', 'Tailored recommendations from order history')
    .addTag('Reviews & Ratings', 'Customer reviews and star ratings')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    customSiteTitle: 'Bookstore API Documentation',
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 Bookstore API server running at: http://localhost:${port}/api`);
  logger.log(`📖 OpenAPI Swagger docs available at: http://localhost:${port}/api/docs`);
}

bootstrap();
