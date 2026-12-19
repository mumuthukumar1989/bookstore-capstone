# 📚 Online Bookstore E-Commerce Platform — Capstone Project
> **Forward Deployed Practitioner / AI Specialist Capstone Project**  
> Built with AI-assisted Agentic IDE (IBM Bob)

---

## 🌟 Project Overview
This project is an end-to-end, modern, responsive **E-Commerce Bookstore Platform** where customers can browse, select, and purchase books online. It implements all 12 customer journey touchpoints outlined in the capstone curriculum.

---

## 📁 Directory Structure
```text
capstoneProject/
├── backend/               # NestJS + Prisma ORM + PostgreSQL REST APIs & OpenAPI Specs
│   ├── prisma/
│   │   ├── schema.prisma  # Domain Models (Users, Books, Categories, Brands, Cart, Orders, Points)
│   │   └── seed.ts        # Comprehensive Seed Data (Books, Users, Sample Orders)
│   ├── src/               # Modular Backend Source Code
│   ├── .env               # Environment Configuration
│   └── package.json
├── frontend/              # React 18 + Vite + TypeScript + Tailwind CSS (Responsive Web & Mobile)
│   ├── src/
│   │   ├── components/    # Reusable UI Components (Navbar, BookCard, CartDrawer, etc.)
│   │   ├── pages/         # Customer Journey Pages (Home, Catalogue, Details, Checkout, Orders)
│   │   ├── services/      # API Clients & State Management
│   │   └── types/         # TypeScript Interfaces
│   └── package.json
├── docker-compose.yml     # PostgreSQL + Adminer Database Services
└── README.md
```

---

## 🎯 12 Customer Journey Touchpoints
1. **Login Page**: Secure authentication for customers and admins.
2. **User Authentication**: JWT-based session management, profile, and gift points ledger.
3. **Product Catalogue Navigation**: Category-based browsing and search.
4. **Order History with 'Buy It Again'**: Repeat previous book orders with a single click.
5. **Category Selection**: Filtering by Technology, Fiction, Business, Science, Self-Help, Design.
6. **Browse by Brands / Publishers**: Filter by O'Reilly, Penguin Random House, HarperCollins, MIT Press, Manning, etc.
7. **Product Details & Tentative Delivery Date**: Book specifications, live tentative delivery date estimate, ratings, and related books carousel.
8. **Shopping Basket / Cart**: Add/remove items, quantity adjustments, live badge count.
9. **Delivery Address Selection**: Multiple saved shipping addresses with default selection.
10. **Payment Options & Gift Points Redemption**: Credit/Debit Cards, UPI, Net Banking, COD + redeemable loyalty reward points.
11. **Payment Confirmation**: Secure payment simulation and transaction receipt.
12. **Purchase Confirmation & 48-Hour Cancellation**: Order confirmation page, order tracking, and **cancellation allowed within 48 hours** from order placement.

---

## 🚀 Demo Credentials
- **Customer Account**: `customer@bookstore.com` / `Password@123` *(Pre-loaded with 250 Gift Points & saved addresses)*
- **Admin Account**: `admin@bookstore.com` / `Admin@123`

---

## 💻 Running the Application Locally

### 1. Database (PostgreSQL & Adminer)
```bash
docker-compose up -d
```

### 2. Backend REST API (NestJS + Swagger Docs)
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run start:dev
```
- API Base: `http://localhost:3000/api`
- Swagger OpenAPI Specs: `http://localhost:3000/api/docs`

### 3. Frontend Web & Mobile UI (React + Vite + Tailwind)
```bash
cd frontend
npm install
npm run dev
```
- Web Application: `http://localhost:5173`
