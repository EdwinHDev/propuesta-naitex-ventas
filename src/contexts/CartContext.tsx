'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { Product } from '@/types/product';

export interface CartLineItem {
  product: Product;
  quantity: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
}

interface CartContextValue {
  items: CartLineItem[];
  discountPercent: number;
  customerId: string;
  customerName: string;
  customerRif: string;
  subtotalUsd: number;
  discountUsd: number;
  totalUsd: number;
  addProduct: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, qty: number) => void;
  setDiscount: (percent: number) => void;
  setCustomer: (id: string, name: string, rif: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLineItem[]>([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerRif, setCustomerRif] = useState('');

  const subtotalUsd = items.reduce((s, i) => s + i.lineTotalUsd, 0);
  const discountUsd = parseFloat((subtotalUsd * discountPercent / 100).toFixed(2));
  const totalUsd = parseFloat((subtotalUsd - discountUsd).toFixed(2));

  const addProduct = useCallback((product: Product) => {
    setItems(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        return prev.map(i => i.product.id === product.id
          ? { ...i, quantity: i.quantity + 1, lineTotalUsd: parseFloat(((i.quantity + 1) * i.unitPriceUsd).toFixed(2)) }
          : i
        );
      }
      return [...prev, {
        product,
        quantity: 1,
        unitPriceUsd: product.priceUsd,
        lineTotalUsd: product.priceUsd,
      }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems(prev => prev.filter(i => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setItems(prev => prev.filter(i => i.product.id !== productId));
    } else {
      setItems(prev => prev.map(i => i.product.id === productId
        ? { ...i, quantity: qty, lineTotalUsd: parseFloat((qty * i.unitPriceUsd).toFixed(2)) }
        : i
      ));
    }
  }, []);

  const setDiscount = useCallback((percent: number) => {
    setDiscountPercent(Math.min(100, Math.max(0, percent)));
  }, []);

  const setCustomer = useCallback((id: string, name: string, rif: string) => {
    setCustomerId(id);
    setCustomerName(name);
    setCustomerRif(rif);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setDiscountPercent(0);
    setCustomerId('');
    setCustomerName('');
    setCustomerRif('');
  }, []);

  return (
    <CartContext.Provider value={{
      items, discountPercent, customerId, customerName, customerRif,
      subtotalUsd, discountUsd, totalUsd,
      addProduct, removeItem, updateQuantity, setDiscount, setCustomer, clearCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
