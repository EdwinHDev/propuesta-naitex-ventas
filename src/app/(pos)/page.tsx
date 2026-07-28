'use client';

import React from 'react';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { Cart } from '@/components/pos/Cart';

export default function NuevaVentaPage() {
  return (
    <div className="flex h-full w-full overflow-hidden">
      {/* Product Catalog Grid (Left Panel) */}
      <div className="flex-1 h-full min-w-0 overflow-hidden">
        <ProductGrid />
      </div>

      {/* Cart (Right Panel) */}
      <div className="h-full overflow-hidden">
        <Cart />
      </div>
    </div>
  );
}
