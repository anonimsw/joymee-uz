import { create } from 'zustand';
import { User } from '../types';
import { api } from '../lib/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  initAuth: () => Promise<void>;
  sendOtp: (phone: string) => Promise<{ success: boolean; code?: string; message: string }>;
  verifyOtp: (phone: string, code: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('joymee_token'),
  isLoading: true,
  isAuthModalOpen: false,

  openAuthModal: () => set({ isAuthModalOpen: true }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),

  initAuth: async () => {
    const token = localStorage.getItem('joymee_token');
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }

    try {
      const user = await api.getMe();
      set({ user, isLoading: false });
    } catch (err) {
      localStorage.removeItem('joymee_token');
      set({ user: null, token: null, isLoading: false });
    }
  },

  sendOtp: async (phone: string) => {
    return await api.sendOtp(phone);
  },

  verifyOtp: async (phone: string, code: string) => {
    const data = await api.verifyOtp(phone, code);
    set({ user: data.user, token: data.token, isAuthModalOpen: false });
  },

  logout: () => {
    localStorage.removeItem('joymee_token');
    set({ user: null, token: null });
  },

  updateProfile: async (data: Partial<User>) => {
    const updatedUser = await api.updateMe(data);
    set({ user: updatedUser });
  },
}));
