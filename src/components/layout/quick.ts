import { create } from 'zustand';

/** Ações rápidas globais (menu mobile e confirmação de logout). */
interface QuickState {
  menu: boolean;
  logout: boolean;
  open: (k: 'menu' | 'logout') => void;
  close: (k: 'menu' | 'logout') => void;
}

export const useQuick = create<QuickState>()((set) => ({
  menu: false,
  logout: false,
  open: (k) => set({ [k]: true } as Partial<QuickState>),
  close: (k) => set({ [k]: false } as Partial<QuickState>),
}));
