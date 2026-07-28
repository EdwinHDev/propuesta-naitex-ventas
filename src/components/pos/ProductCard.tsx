'use client';

import React, { useState } from 'react';
import { Tractor, Wrench, Leaf, Plus } from 'lucide-react';
import { Product } from '@/types/product';
import { useCart } from '@/contexts/CartContext';
import { formatUSD } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addProduct } = useCart();
  const [imageError, setImageError] = useState(false);

  const isOutOfStock = product.currentStock <= 0;
  const isLowStock = !isOutOfStock && product.currentStock <= product.minStock;

  // Configuration based on product type
  const typeConfig = {
    machinery: {
      accentColor: 'hsl(38 92% 50%)',
      badgeClass: 'bg-amber-500/10 dark:text-amber-400 text-amber-600 border-amber-500/20',
      icon: Tractor,
      placeholderBg: 'from-amber-500/5 to-amber-500/2',
    },
    'spare-part': {
      accentColor: 'hsl(217 91% 60%)',
      badgeClass: 'bg-blue-500/10 dark:text-blue-400 text-blue-600 border-blue-500/20',
      icon: Wrench,
      placeholderBg: 'from-blue-500/5 to-blue-500/2',
    },
    input: {
      accentColor: 'hsl(158 64% 50%)',
      badgeClass: 'bg-emerald-500/10 dark:text-emerald-400 text-emerald-600 border-emerald-500/20',
      icon: Leaf,
      placeholderBg: 'from-emerald-500/5 to-emerald-500/2',
    },
  }[product.type] || {
    accentColor: 'hsl(158 64% 50%)',
    badgeClass: 'bg-emerald-500/10 dark:text-emerald-400 text-emerald-600 border-emerald-500/20',
    icon: Leaf,
    placeholderBg: 'from-emerald-500/5 to-emerald-500/2',
  };

  const IconComponent = typeConfig.icon;
  const showImage = product.imageUrl && !imageError;

  return (
    <div
      className={`relative flex flex-col justify-between rounded-xl border bg-card/95 backdrop-blur-md shadow-sm transition-all duration-300 select-none group overflow-hidden ${isOutOfStock
        ? 'opacity-55 border-border/30 shadow-none'
        : 'border-border/60 hover:border-emerald-500/30 hover:shadow-md hover:shadow-emerald-500/5 hover:-translate-y-0.5'
        }`}
      style={{ minHeight: '260px' }}
    >
      {/* Product Image Container */}
      <div className="relative h-32 w-full bg-neutral-950/20 dark:bg-neutral-950/80 overflow-hidden shrink-0 border-b border-border/40 flex items-center justify-center">
        {showImage ? (
          <>
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/25 dark:from-black/50 via-transparent to-black/5 dark:to-black/15 z-10" />
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 z-0"
              loading="lazy"
            />
          </>
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${typeConfig.placeholderBg} flex flex-col items-center justify-center gap-2 text-neutral-500`}>
            <div className="p-3 bg-muted/50 border border-border/40 rounded-full">
              <IconComponent className="size-6" style={{ color: typeConfig.accentColor }} />
            </div>
          </div>
        )}

        {/* Absolute Badges on Image */}
        <span className="absolute top-2 left-2 z-20 bg-popover/80 backdrop-blur-xs text-[9px] uppercase font-bold tracking-wider text-popover-foreground font-mono px-1.5 py-0.5 rounded border border-border">
          {product.sku}
        </span>

        <Badge
          variant="outline"
          className={`absolute top-2 right-2 z-20 text-[9px] uppercase px-1.5 py-0.5 font-bold tracking-wide flex items-center gap-1 backdrop-blur-xs ${typeConfig.badgeClass}`}
        >
          <IconComponent className="size-2.5" />
          {product.categoryName.split(' ')[0]}
        </Badge>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col">
        <h3 className="font-bold text-foreground text-xs line-clamp-2 leading-snug mb-1 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors" title={product.name}>
          {product.name}
        </h3>
        <p className="text-[10px] text-muted-foreground line-clamp-1 mb-3 font-mono">
          Marca: {product.brandName}
        </p>

        {/* Stock Status Bar */}
        <div className="mt-auto pt-2 flex items-center justify-between border-t border-border/60 text-[10px]">
          <span className="text-muted-foreground uppercase font-bold tracking-wider">Stock</span>
          {isOutOfStock ? (
            <span className="font-bold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded-sm border border-red-500/10">
              Agotado
            </span>
          ) : isLowStock ? (
            <span className="font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-sm border border-amber-500/10">
              Bajo ({product.currentStock})
            </span>
          ) : (
            <span className="font-bold uppercase tracking-wider text-green-600 dark:text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded-sm border border-green-500/10">
              Disponible ({product.currentStock})
            </span>
          )}
        </div>
      </div>

      {/* Pricing / CTA Bottom Container */}
      <div className="px-3.5 py-2.5 bg-muted/30 border-t border-border flex items-center justify-between gap-3 shrink-0">
        <div className="flex flex-col">
          <span className="text-[9px] text-muted-foreground uppercase font-bold font-mono tracking-wider">Precio USD</span>
          <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-mono tracking-tight leading-tight">
            {formatUSD(product.priceUsd)}
          </span>
        </div>

        <Button
          size="default"
          className={`h-8 w-8 p-0 rounded-lg flex items-center justify-center shrink-0 cursor-pointer shadow-sm active:scale-95 transition-all ${isOutOfStock
            ? 'bg-muted text-muted-foreground border border-border'
            : 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 hover:shadow-md hover:shadow-emerald-500/10'
            }`}
          onClick={() => !isOutOfStock && addProduct(product)}
          disabled={isOutOfStock}
          title={isOutOfStock ? 'Sin stock' : 'Agregar al carrito'}
        >
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  );
}
