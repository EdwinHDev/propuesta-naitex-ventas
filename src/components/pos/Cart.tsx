'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Percent, User, Receipt } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { customers } from '@/data/customers';
import { getCurrentRate } from '@/data/exchange-rates';
import { formatUSD, formatVES } from '@/lib/utils';
import { CartItem } from './CartItem';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaymentModal } from './PaymentModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function Cart() {
  const {
    items,
    discountPercent,
    customerId,
    subtotalUsd,
    discountUsd,
    totalUsd,
    updateQuantity,
    removeItem,
    setDiscount,
    setCustomer,
  } = useCart();

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const rate = getCurrentRate().rateVesPerUsd;

  // Pre-select the first active customer if none is selected
  useEffect(() => {
    if (!customerId && customers.length > 0) {
      const activeCust = customers.find(c => c.status === 'active');
      if (activeCust) {
        setCustomer(activeCust.id, activeCust.name, activeCust.rif);
      }
    }
  }, [customerId, setCustomer]);

  const handleCustomerChange = (val: string) => {
    const cust = customers.find(c => c.id === val);
    if (cust) {
      setCustomer(cust.id, cust.name, cust.rif);
    }
  };

  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    if (isNaN(val)) {
      setDiscount(0);
    } else {
      setDiscount(val);
    }
  };

  const isCartEmpty = items.length === 0;

  return (
    <div className="flex flex-col h-full bg-card border-l border-border/40 shadow-[-10px_0_30px_rgba(0,0,0,0.04)] w-[450px] shrink-0 text-foreground select-none relative z-10">
      {/* Cart Header */}
      <div className="p-4 border-b border-border/40 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingCart className="size-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-base font-bold">Carrito de Compras</h2>
        </div>
        <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-sidebar-accent border border-sidebar-border rounded-full text-muted-foreground">
          {items.reduce((sum, i) => sum + i.quantity, 0)} Items
        </span>
      </div>

      {/* Customer Selector */}
      <div className="p-4 border-b border-border/40 shrink-0">
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2 font-semibold">
          <User className="size-3.5 text-muted-foreground/80" />
          <span>Cliente / Facturar a:</span>
        </label>
        <Select value={customerId} onValueChange={handleCustomerChange}>
          <SelectTrigger className="h-10 text-xs w-full">
            <SelectValue placeholder="Seleccionar Cliente" />
          </SelectTrigger>
          <SelectContent className="max-w-[350px]">
            {customers
              .filter(c => c.status === 'active')
              .map(c => (
                <SelectItem key={c.id} value={c.id} className="text-xs">
                  <div className="flex flex-col text-left py-0.5">
                    <span className="font-semibold block truncate max-w-[280px]">{c.name}</span>
                    <span className="text-[10px] text-muted-foreground font-mono mt-0.5">RIF: {c.rif}</span>
                  </div>
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {isCartEmpty ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-12">
            <Receipt className="size-12 text-muted-foreground/30 mb-3" />
            <p className="text-sm font-medium">El carrito está vacío</p>
            <p className="text-xs text-muted-foreground/70 mt-1 max-w-[200px]">
              Selecciona productos del catálogo a la izquierda para comenzar.
            </p>
          </div>
        ) : (
          items.map(item => (
            <CartItem
              key={item.product.id}
              item={item}
              onUpdateQty={updateQuantity}
              onRemove={removeItem}
            />
          ))
        )}
      </div>

      {/* Totals & Actions */}
      <div className="p-4 border-t border-border/40 bg-card shrink-0 space-y-4">
        {/* Discount Input */}
        <div className="flex items-center justify-between gap-4">
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground font-semibold shrink-0">
            <Percent className="size-3.5 text-muted-foreground/80" />
            <span>Descuento (%):</span>
          </label>
          <div className="relative w-24">
            <Input
              type="number"
              min="0"
              max="100"
              className="text-right font-bold font-mono h-8 pr-6 text-xs text-foreground"
              value={discountPercent || ''}
              onChange={handleDiscountChange}
              placeholder="0"
              disabled={isCartEmpty}
            />
            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold font-mono">
              %
            </span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="space-y-1.5 text-xs text-muted-foreground border-t border-border/40 pt-3">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="font-mono text-foreground">{formatUSD(subtotalUsd)}</span>
          </div>
          {discountUsd > 0 && (
            <div className="flex justify-between text-amber-600 dark:text-amber-400">
              <span>Descuento ({discountPercent}%):</span>
              <span className="font-mono">-{formatUSD(discountUsd)}</span>
            </div>
          )}
          <div className="flex justify-between items-center text-sm font-bold text-foreground pt-1.5 border-t border-border/40">
            <span>TOTAL USD:</span>
            <span className="font-mono text-lg text-emerald-600 dark:text-emerald-400">{formatUSD(totalUsd)}</span>
          </div>
          <div className="flex justify-between items-center text-[11px] text-muted-foreground font-semibold pt-1">
            <span>TOTAL REF (BCV):</span>
            <span className="font-mono text-muted-foreground">{formatVES(totalUsd * rate)}</span>
          </div>
        </div>

        {/* BCV rate badge */}
        <div className="text-[10px] text-muted-foreground text-center font-mono py-1 border border-border/40 bg-muted/30 rounded-lg">
          Tasa BCV: {formatVES(rate)} (1 USD)
        </div>

        {/* Checkout Button */}
        <Button
          size="lg"
          className="w-full font-bold uppercase tracking-wider text-sm h-12 cursor-pointer"
          disabled={isCartEmpty || !customerId}
          onClick={() => setIsPaymentOpen(true)}
        >
          COBRAR
        </Button>
      </div>

      {/* Payment Dialog */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
      />
    </div>
  );
}
