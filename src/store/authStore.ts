import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  username: string | null;
  expiresAt: number | null;
  login: (params: { token: string; username: string; expiresIn: number }) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      username: null,
      expiresAt: null,
      login: ({ token, username, expiresIn }) =>
        set({
          token,
          username,
          expiresAt: Date.now() + expiresIn * 1000,
        }),
      logout: () => set({ token: null, username: null, expiresAt: null }),
      isAuthenticated: () => {
        const { token, expiresAt } = get();
        if (!token) return false;
        if (expiresAt && Date.now() > expiresAt) return false;
        return true;
      },
    }),
    {
      name: 'assisty.auth',
    }
  )
);
