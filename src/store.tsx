import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User } from '@/types/auth';

type StoreState = {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
};

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  return (
    <StoreContext.Provider value={{ user, setUser, isAuthenticated: user !== null }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
