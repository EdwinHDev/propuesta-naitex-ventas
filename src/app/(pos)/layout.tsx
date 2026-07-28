'use client';
 
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { POSTopBar } from '@/components/layout/POSTopBar';
 
export default function POSLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
 
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);
 
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(220 15% 8%)' }}>
        <div className="size-8 border-2 rounded-full animate-spin" style={{ borderColor: 'hsl(158 64% 52% / 0.3)', borderTopColor: 'hsl(158 64% 52%)' }} />
      </div>
    );
  }
 
  if (!isAuthenticated) return null;
 
  return (
    <CartProvider>
      <div className="flex flex-col h-screen overflow-hidden bg-background">
        <POSTopBar />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </CartProvider>
  );
}
