import axios from 'axios';
import {
  AuthResponse,
  Book,
  BookCatalogueResponse,
  CartResponse,
  Category,
  GiftPointsLedger,
  Order,
  Publisher,
  Review,
  User,
  Address,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('bookstore_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle unauthorized errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url?.includes('/auth/login')) {
      localStorage.removeItem('bookstore_token');
      localStorage.removeItem('bookstore_user');
    }
    return Promise.reject(error);
  },
);

// ==========================================
// API Endpoints
// ==========================================

export const api = {
  // 1. Auth & Profile
  auth: {
    login: async (credentials: { email: string; password: string }): Promise<AuthResponse> => {
      const res = await apiClient.post<AuthResponse>('/auth/login', credentials);
      return res.data;
    },
    register: async (userData: { name: string; email: string; password: string; phone?: string }): Promise<AuthResponse> => {
      const res = await apiClient.post<AuthResponse>('/auth/register', userData);
      return res.data;
    },
    getProfile: async (): Promise<User & { addresses: Address[] }> => {
      const res = await apiClient.get('/auth/profile');
      return res.data;
    },
    getGiftPoints: async (): Promise<GiftPointsLedger> => {
      const res = await apiClient.get<GiftPointsLedger>('/auth/gift-points');
      return res.data;
    },
  },

  // 2. Categories & Publishers (Brands)
  categories: {
    getAll: async (): Promise<Category[]> => {
      const res = await apiClient.get<Category[]>('/categories');
      return res.data;
    },
    getBySlug: async (slug: string): Promise<Category> => {
      const res = await apiClient.get<Category>(`/categories/${slug}`);
      return res.data;
    },
  },

  publishers: {
    getAll: async (): Promise<Publisher[]> => {
      const res = await apiClient.get<Publisher[]>('/publishers');
      return res.data;
    },
    getBySlug: async (slug: string): Promise<Publisher> => {
      const res = await apiClient.get<Publisher>(`/publishers/${slug}`);
      return res.data;
    },
  },

  // 3. Books & Catalogue
  books: {
    getAll: async (params?: Record<string, any>): Promise<BookCatalogueResponse> => {
      const res = await apiClient.get<BookCatalogueResponse>('/books', { params });
      return res.data;
    },
    getById: async (id: string): Promise<Book> => {
      const res = await apiClient.get<Book>(`/books/${id}`);
      return res.data;
    },
    getRelated: async (id: string): Promise<Book[]> => {
      const res = await apiClient.get<Book[]>(`/books/${id}/related`);
      return res.data;
    },
    getFeatured: async (): Promise<Book[]> => {
      const res = await apiClient.get<Book[]>('/books/featured');
      return res.data;
    },
    getBestsellers: async (): Promise<Book[]> => {
      const res = await apiClient.get<Book[]>('/books/bestsellers');
      return res.data;
    },
    getTrending: async (): Promise<Book[]> => {
      const res = await apiClient.get<Book[]>('/books/trending');
      return res.data;
    },
  },

  // 4. Shopping Basket / Cart
  cart: {
    get: async (): Promise<CartResponse> => {
      const res = await apiClient.get<CartResponse>('/cart');
      return res.data;
    },
    addItem: async (bookId: string, quantity = 1): Promise<CartResponse> => {
      const res = await apiClient.post<CartResponse>('/cart/items', { bookId, quantity });
      return res.data;
    },
    updateQuantity: async (itemId: string, quantity: number): Promise<CartResponse> => {
      const res = await apiClient.patch<CartResponse>(`/cart/items/${itemId}`, { quantity });
      return res.data;
    },
    removeItem: async (itemId: string): Promise<CartResponse> => {
      const res = await apiClient.delete<CartResponse>(`/cart/items/${itemId}`);
      return res.data;
    },
    clear: async (): Promise<{ message: string }> => {
      const res = await apiClient.delete('/cart');
      return res.data;
    },
  },

  // 5. Customer Delivery Addresses
  addresses: {
    getAll: async (): Promise<Address[]> => {
      const res = await apiClient.get<Address[]>('/addresses');
      return res.data;
    },
    create: async (data: Omit<Address, 'id' | 'userId'>): Promise<Address> => {
      const res = await apiClient.post<Address>('/addresses', data);
      return res.data;
    },
    update: async (id: string, data: Partial<Address>): Promise<Address> => {
      const res = await apiClient.put<Address>(`/addresses/${id}`, data);
      return res.data;
    },
    setDefault: async (id: string): Promise<Address> => {
      const res = await apiClient.patch<Address>(`/addresses/${id}/default`);
      return res.data;
    },
    remove: async (id: string): Promise<{ message: string }> => {
      const res = await apiClient.delete(`/addresses/${id}`);
      return res.data;
    },
  },

  // 6. Orders, Checkout & Cancellation
  orders: {
    checkout: async (data: {
      addressId: string;
      paymentMethod: string;
      pointsToRedeem?: number;
      deliveryInstructions?: string;
    }): Promise<Order> => {
      const res = await apiClient.post<Order>('/orders/checkout', data);
      return res.data;
    },
    getAll: async (): Promise<Order[]> => {
      const res = await apiClient.get<Order[]>('/orders');
      return res.data;
    },
    getById: async (id: string): Promise<Order> => {
      const res = await apiClient.get<Order>(`/orders/${id}`);
      return res.data;
    },
    cancel: async (id: string, reason?: string): Promise<{ message: string; cancelledOrder: Order }> => {
      const res = await apiClient.post(`/orders/${id}/cancel`, { reason });
      return res.data;
    },
    buyItAgain: async (id: string): Promise<{ message: string }> => {
      const res = await apiClient.post(`/orders/${id}/buy-it-again`);
      return res.data;
    },
  },

  // 7. Recommendations
  recommendations: {
    getForYou: async (limit = 8): Promise<Book[]> => {
      const res = await apiClient.get<Book[]>('/recommendations/for-you', { params: { limit } });
      return res.data;
    },
  },

  // 8. Reviews
  reviews: {
    create: async (data: { bookId: string; rating: number; comment?: string }): Promise<Review> => {
      const res = await apiClient.post<Review>('/reviews', data);
      return res.data;
    },
    getByBookId: async (bookId: string): Promise<Review[]> => {
      const res = await apiClient.get<Review[]>(`/reviews/book/${bookId}`);
      return res.data;
    },
  },
};
