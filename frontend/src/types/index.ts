export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  giftPoints: number;
  phone?: string;
  avatarUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  _count?: { books: number };
}

export interface Publisher {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  _count?: { books: number };
}

export interface Review {
  id: string;
  userId: string;
  bookId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
}

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  isbn?: string;
  description: string;
  coverImage: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stockQuantity: number;
  pages?: number;
  publishedYear?: number;
  language: string;
  format: string;
  deliveryDaysEstimate: number;
  tentativeDeliveryDate?: string;
  tentativeDeliveryText?: string;
  recommendationReason?: string;
  isFeatured: boolean;
  isBestseller: boolean;
  isTrending: boolean;
  categoryId: string;
  publisherId: string;
  category?: { id: string; name: string; slug: string };
  publisher?: { id: string; name: string; slug: string };
  reviews?: Review[];
}

export interface Address {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
  addressType: string;
}

export interface CartItem {
  id: string;
  bookId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  inStock: boolean;
  availableStock: number;
  book: Book;
}

export interface CartSummary {
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  amountForFreeShipping: number;
  estimatedTax: number;
  estimatedTotal: number;
}

export interface CartResponse {
  items: CartItem[];
  summary: CartSummary;
}

export interface OrderItem {
  id: string;
  orderId: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCoverImage: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export type OrderStatus = 'PLACED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'CREDIT_CARD' | 'DEBIT_CARD' | 'UPI' | 'NET_BANKING' | 'CASH_ON_DELIVERY' | 'GIFT_POINTS';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  addressId?: string;
  shippingAddressText: string;
  subtotal: number;
  tax: number;
  shippingFee: number;
  pointsRedeemed: number;
  pointsDiscountAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  orderStatus: OrderStatus;
  orderDate: string;
  estimatedDeliveryDate: string;
  canCancelUntil: string;
  canCancel: boolean;
  isCancelled: boolean;
  cancellationReason?: string;
  cancelledAt?: string;
  hoursLeftToCancel: number;
  minutesLeftToCancel: number;
  cancellationTimeRemainingText: string;
  cancellationPolicy: string;
  items: OrderItem[];
  address?: Address;
}

export interface GiftPointTransaction {
  id: string;
  userId: string;
  points: number;
  type: string;
  orderId?: string;
  description: string;
  createdAt: string;
}

export interface GiftPointsLedger {
  currentBalance: number;
  pointValueDollars: string;
  transactions: GiftPointTransaction[];
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface BookCatalogueResponse {
  data: Book[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
