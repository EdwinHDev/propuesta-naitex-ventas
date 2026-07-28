'use client';

import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { CartLineItem } from '@/contexts/CartContext';
import { formatUSD } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface CartItemProps {
  item: CartLineItem;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ item, onUpdateQty, onRemove }: CartItemProps) {
  const { product, quantity, unitPriceUsd, lineTotalUsd } = item;

  const handleMinus = () => {
    if (quantity <= 1) {
      onRemove(product.id);
    } else {
      onUpdateQty(product.id, quantity - 1);
    }
  };

  const handlePlus = () => {
    if (quantity < product.currentStock) {
      onUpdateQty(product.id, quantity + 1);
    }
  };

  const isAtMaxStock = quantity >= product.currentStock;

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-sidebar-border bg-sidebar-accent/30 hover:bg-sidebar-accent/50 transition-colors select-none">
      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-foreground truncate" title={product.name}>
          {product.name}
        </h4>
        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-muted-foreground font-mono">
          <span>{product.sku}</span>
          <span>•</span>
          <span>{formatUSD(unitPriceUsd)} c/u</span>
        </div>
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center gap-1.5 shrink-0 bg-sidebar border border-sidebar-border rounded-lg p-0.5">
        <Button
          variant="ghost"
          size="icon"
          className="size-7 rounded-md cursor-pointer"
          onClick={handleMinus}
        >
          <Minus className="size-3 text-muted-foreground" />
        </Button>
        <span className="w-6 text-center text-xs font-semibold text-foreground font-mono">
          {quantity}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 rounded-md cursor-pointer"
          onClick={handlePlus}
          disabled={isAtMaxStock}
        >
          <Plus className="size-3 text-muted-foreground" />
        </Button>
      </div>

      {/* Item Total & Remove */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm font-bold text-foreground font-mono w-20 text-right">
          {formatUSD(lineTotalUsd)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
          onClick={() => onRemove(product.id)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}
