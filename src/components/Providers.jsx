'use client';
import { ToastProvider } from '@/components/Toast';
import { TokenProvider } from '@/contexts/TokenContext';
import { SalesProvider } from '@/contexts/SalesContext';

export default function Providers({ children }) {
  return (
    <ToastProvider>
      <TokenProvider>
        <SalesProvider>
          {children}
        </SalesProvider>
      </TokenProvider>
    </ToastProvider>
  );
}
