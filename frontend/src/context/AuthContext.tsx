import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Address } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  addresses: Address[];
  giftPoints: number;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  refreshGiftPoints: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bookstore_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('bookstore_token');
  });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [giftPoints, setGiftPoints] = useState<number>(user?.giftPoints || 0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const refreshProfile = async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const profile = await api.auth.getProfile();
      setUser({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        giftPoints: profile.giftPoints,
        phone: profile.phone,
        avatarUrl: profile.avatarUrl,
      });
      setGiftPoints(profile.giftPoints);
      setAddresses(profile.addresses || []);
      localStorage.setItem('bookstore_user', JSON.stringify(profile));
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshGiftPoints = async () => {
    if (!token) return;
    try {
      const ledger = await api.auth.getGiftPoints();
      setGiftPoints(ledger.currentBalance);
      if (user) {
        setUser((prev) => (prev ? { ...prev, giftPoints: ledger.currentBalance } : null));
      }
    } catch (err) {
      console.error('Failed to refresh gift points:', err);
    }
  };

  useEffect(() => {
    if (token) {
      refreshProfile();
    } else {
      setIsLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    localStorage.setItem('bookstore_token', res.token);
    localStorage.setItem('bookstore_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    setGiftPoints(res.user.giftPoints);
    closeAuthModal();
  };

  const register = async (name: string, email: string, password: string, phone?: string) => {
    const res = await api.auth.register({ name, email, password, phone });
    localStorage.setItem('bookstore_token', res.token);
    localStorage.setItem('bookstore_user', JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    setGiftPoints(res.user.giftPoints);
    closeAuthModal();
  };

  const logout = () => {
    localStorage.removeItem('bookstore_token');
    localStorage.removeItem('bookstore_user');
    setToken(null);
    setUser(null);
    setAddresses([]);
    setGiftPoints(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        addresses,
        giftPoints,
        isAuthenticated: !!token && !!user,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        refreshProfile,
        refreshGiftPoints,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
