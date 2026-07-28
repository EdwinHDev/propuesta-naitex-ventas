'use client';

import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { products } from '@/data/products';
import { ProductType } from '@/types/product';
import { ProductCard } from './ProductCard';
import { Input } from '@/components/ui/input';

export function ProductGrid() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ProductType | 'all'>('all');

  // Compute counts for categories (always based on full product list, not filtered by search)
  const categoryCounts = useMemo(() => {
    const activeProducts = products.filter(p => p.status === 'active');
    return {
      all: activeProducts.length,
      machinery: activeProducts.filter(p => p.type === 'machinery').length,
      'spare-part': activeProducts.filter(p => p.type === 'spare-part').length,
      input: activeProducts.filter(p => p.type === 'input').length,
    };
  }, []);

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Must be active
      if (product.status !== 'active') return false;

      // Filter by type
      if (selectedType !== 'all' && product.type !== selectedType) return false;

      // Filter by query (name or sku)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesSku = product.sku.toLowerCase().includes(query);
        return matchesName || matchesSku;
      }

      return true;
    });
  }, [searchQuery, selectedType]);

  return (
    <div className="flex flex-col h-full bg-background/20 p-6">
      {/* Header with Search and Categories */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-1">Catálogo de Productos</h2>
          <p className="text-xs text-muted-foreground">Selecciona los productos para agregarlos al carrito de compra</p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground group-focus-within:text-emerald-500 transition-colors" />
          <Input
            type="text"
            placeholder="Buscar por nombre o SKU..."
            className="pl-9 w-full bg-card shadow-sm border-border/50 focus-visible:ring-emerald-500/30 transition-all h-10"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1">
            <kbd className="pointer-events-none inline-flex h-5 items-center gap-1 rounded border border-border/40 bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="inline-flex items-center gap-1 bg-muted/30 p-1 rounded-xl mb-6 overflow-x-auto scrollbar-none border border-border/40 w-max max-w-full">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${selectedType === 'all'
              ? 'bg-card text-emerald-600 dark:text-emerald-400 shadow-sm border border-border/50'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
            }`}
        >
          Todos ({categoryCounts.all})
        </button>
        <button
          onClick={() => setSelectedType('machinery')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${selectedType === 'machinery'
              ? 'bg-card text-amber-600 dark:text-amber-400 shadow-sm border border-border/50'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
            }`}
        >
          Maquinaria ({categoryCounts.machinery})
        </button>
        <button
          onClick={() => setSelectedType('spare-part')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${selectedType === 'spare-part'
              ? 'bg-card text-blue-600 dark:text-blue-400 shadow-sm border border-border/50'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
            }`}
        >
          Repuestos ({categoryCounts['spare-part']})
        </button>
        <button
          onClick={() => setSelectedType('input')}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${selectedType === 'input'
              ? 'bg-card text-emerald-600 dark:text-emerald-400 shadow-sm border border-border/50'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'
            }`}
        >
          Insumos ({categoryCounts.input})
        </button>
      </div>

      {/* Grid of Product Cards */}
      <div className="flex-1 overflow-y-auto pr-1">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <p className="text-muted-foreground mb-1">No se encontraron productos</p>
            <p className="text-xs text-muted-foreground/80">Prueba ajustando tu búsqueda o filtros de categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
