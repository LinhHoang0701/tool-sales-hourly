'use client';
import { createContext, useContext } from 'react';
import { useToken } from '@/hooks/useToken';

const TokenContext = createContext(null);

export function TokenProvider({ children }) {
  const tokenState = useToken();
  return <TokenContext.Provider value={tokenState}>{children}</TokenContext.Provider>;
}

export function useTokenCtx() {
  const ctx = useContext(TokenContext);
  if (!ctx) throw new Error('useTokenCtx must be used within TokenProvider');
  return ctx;
}
