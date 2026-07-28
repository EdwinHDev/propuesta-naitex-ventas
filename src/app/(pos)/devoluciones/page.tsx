'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowLeftRight, Search, FileText, Calendar, User, Check, RefreshCw, Undo2, AlertCircle } from 'lucide-react';
import { getSales, getReturns, getReturnsBySaleId, processReturn, getSaleById } from '@/data/store';
import { Sale, Return, ReturnReason, ReimbursementMethod, ReturnLineItem } from '@/types/sales';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { formatUSD, formatVES, formatDateTime } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

function ReturnsContent() {
  const { user } = useAuth();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const querySaleNumber = searchParams.get('saleNumber');

  // Search and selected sale state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  // Return form state
  const [selectedItems, setSelectedItems] = useState<Record<string, boolean>>({});
  const [returnQuantities, setReturnQuantities] = useState<Record<string, number>>({});
  const [returnReason, setReturnReason] = useState<ReturnReason>('defect');
  const [reasonNotes, setReasonNotes] = useState('');
  const [reimbursementMethod, setReimbursementMethod] = useState<ReimbursementMethod>('credit_note');

  // Return history state (from store)
  const [returnsHistory, setReturnsHistory] = useState<Return[]>([]);
  const [expandedReturnId, setExpandedReturnId] = useState<string | null>(null);

  // Load return history
  const loadReturnsHistory = () => {
    setReturnsHistory(getReturns());
  };

  useEffect(() => {
    loadReturnsHistory();
  }, []);

  // Pre-fill search query and select sale if passed in URL
  useEffect(() => {
    if (querySaleNumber) {
      setSearchQuery(querySaleNumber);
      const allSales = getSales();
      const found = allSales.find(s => s.saleNumber.toLowerCase() === querySaleNumber.toLowerCase());
      if (found) {
        if (found.status === 'returned') {
          toast({
            title: 'Venta ya devuelta',
            message: `La factura ${found.saleNumber} ya fue completamente devuelta.`,
            type: 'error',
          });
        } else if (found.status === 'cancelled') {
          toast({
            title: 'Venta anulada',
            message: `La factura ${found.saleNumber} está anulada y no acepta devoluciones.`,
            type: 'error',
          });
        } else {
          setSelectedSale(found);
          // Initialize quantities
          const initialQtys: Record<string, number> = {};
          const initialSelected: Record<string, boolean> = {};
          
          // Calculate returns for this sale
          const pastReturns = getReturnsBySaleId(found.id);
          const alreadyReturned: Record<string, number> = {};
          pastReturns.forEach(r => {
            r.items.forEach(i => {
              alreadyReturned[i.productId] = (alreadyReturned[i.productId] || 0) + i.quantity;
            });
          });

          found.items.forEach(item => {
            const avail = item.quantity - (alreadyReturned[item.productId] || 0);
            if (avail > 0) {
              initialQtys[item.productId] = 1;
              initialSelected[item.productId] = false;
            }
          });

          setReturnQuantities(initialQtys);
          setSelectedItems(initialSelected);
        }
      } else {
        toast({
          title: 'Factura no encontrada',
          message: `No se encontró ninguna factura con el número ${querySaleNumber}.`,
          type: 'error',
        });
      }
    }
  }, [querySaleNumber, toast]);

  // Handle manual search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const allSales = getSales();
    const found = allSales.find(s => s.saleNumber.toLowerCase() === searchQuery.trim().toLowerCase());

    if (found) {
      if (found.status === 'returned') {
        toast({
          title: 'Venta ya devuelta',
          message: `La factura ${found.saleNumber} ya fue completamente devuelta.`,
          type: 'error',
        });
        setSelectedSale(null);
      } else if (found.status === 'cancelled') {
        toast({
          title: 'Venta anulada',
          message: `La factura ${found.saleNumber} está anulada y no acepta devoluciones.`,
          type: 'error',
        });
        setSelectedSale(null);
      } else {
        setSelectedSale(found);
        
        // Compute already returned quantities
        const pastReturns = getReturnsBySaleId(found.id);
        const alreadyReturned: Record<string, number> = {};
        pastReturns.forEach(r => {
          r.items.forEach(i => {
            alreadyReturned[i.productId] = (alreadyReturned[i.productId] || 0) + i.quantity;
          });
        });

        const initialQtys: Record<string, number> = {};
        const initialSelected: Record<string, boolean> = {};

        found.items.forEach(item => {
          const avail = item.quantity - (alreadyReturned[item.productId] || 0);
          if (avail > 0) {
            initialQtys[item.productId] = 1;
            initialSelected[item.productId] = false;
          }
        });

        setReturnQuantities(initialQtys);
        setSelectedItems(initialSelected);
        setReasonNotes('');
      }
    } else {
      toast({
        title: 'Factura no encontrada',
        message: 'No se encontró ninguna factura con ese número. Verifica el código (Ej. VTA-2026-0001).',
        type: 'error',
      });
      setSelectedSale(null);
    }
  };

  // Calculate available-to-return quantities for the selected sale
  const availableQuantities = useMemo(() => {
    if (!selectedSale) return {};
    const pastReturns = getReturnsBySaleId(selectedSale.id);
    const alreadyReturned: Record<string, number> = {};
    pastReturns.forEach(r => {
      r.items.forEach(i => {
        alreadyReturned[i.productId] = (alreadyReturned[i.productId] || 0) + i.quantity;
      });
    });

    const avails: Record<string, number> = {};
    selectedSale.items.forEach(item => {
      avails[item.productId] = item.quantity - (alreadyReturned[item.productId] || 0);
    });
    return avails;
  }, [selectedSale]);

  const handleCheckboxChange = (productId: string) => {
    setSelectedItems(prev => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleQtyChange = (productId: string, val: number) => {
    const maxVal = availableQuantities[productId] || 0;
    setReturnQuantities(prev => ({
      ...prev,
      [productId]: Math.min(maxVal, Math.max(1, val)),
    }));
  };

  const isFormValid = useMemo(() => {
    if (!selectedSale) return false;
    const hasSelectedItems = Object.keys(selectedItems).some(id => selectedItems[id]);
    return hasSelectedItems;
  }, [selectedSale, selectedItems]);

  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSale || !user) return;

    try {
      // Build return line items list
      const itemsToReturn: ReturnLineItem[] = [];
      
      selectedSale.items.forEach(item => {
        if (selectedItems[item.productId]) {
          const qty = returnQuantities[item.productId] || 0;
          if (qty > 0) {
            itemsToReturn.push({
              productId: item.productId,
              productName: item.productName,
              productSku: item.productSku,
              quantity: qty,
              unitPriceUsd: item.unitPriceUsd,
              lineTotalUsd: parseFloat((qty * item.unitPriceUsd).toFixed(2)),
            });
          }
        }
      });

      if (itemsToReturn.length === 0) {
        toast({
          title: 'Error de formulario',
          message: 'Debe seleccionar al menos un producto y cantidad para devolver.',
          type: 'error',
        });
        return;
      }

      // Call API helper in store.ts
      const devRecord = processReturn(
        selectedSale.id,
        itemsToReturn,
        returnReason,
        reasonNotes.trim() || undefined,
        reimbursementMethod,
        user.id,
        `${user.firstName} ${user.lastName}`,
        selectedSale.exchangeRate
      );

      toast({
        title: 'Devolución procesada',
        message: `Se ha generado el comprobante ${devRecord.returnNumber}.`,
        type: 'success',
      });

      // Clear state
      setSelectedSale(null);
      setSearchQuery('');
      loadReturnsHistory();
    } catch (err: any) {
      toast({
        title: 'Error al procesar devolución',
        message: err.message || 'Ocurrió un error inesperado.',
        type: 'error',
      });
    }
  };

  const getReasonLabel = (reason: ReturnReason) => {
    return {
      defect: 'Defecto de Fábrica',
      wrong_product: 'Producto Incorrecto',
      customer_request: 'Solicitud del Cliente',
      transport_damage: 'Daño en Transporte',
      other: 'Otro (Ver notas)',
    }[reason] || reason;
  };

  return (
    <div className="h-full flex flex-col bg-background p-6 overflow-hidden select-none text-foreground">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-foreground mb-1">Módulo de Devoluciones</h1>
          <p className="text-xs text-muted-foreground">Procesa notas de crédito o reembolsos para los clientes</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden min-h-0">
        
        {/* Left Column: Form / Search (5 cols) */}
        <div className="lg:col-span-6 flex flex-col overflow-y-auto border border-border rounded-xl bg-card/40 p-5">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4">
            Procesar Nueva Devolución
          </h2>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex gap-2 mb-6 shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Número de Factura (ej: VTA-2026-0001)"
                className="pl-9 w-full font-mono uppercase"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <Button type="submit" className="shrink-0 font-semibold cursor-pointer">
              Buscar
            </Button>
          </form>

          {selectedSale ? (
            /* Return Form */
            <form onSubmit={handleSubmitReturn} className="space-y-6">
              <div className="p-3 bg-muted border border-border/60 rounded-lg text-xs space-y-1.5 font-mono">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Factura:</span>
                  <span className="font-bold text-foreground">{selectedSale.saleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cliente:</span>
                  <span className="font-bold text-foreground truncate max-w-[200px]" title={selectedSale.customerName}>
                    {selectedSale.customerName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Original:</span>
                  <span className="font-bold text-foreground">{formatUSD(selectedSale.totalUsd)}</span>
                </div>
              </div>

              {/* Items checklist */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-muted-foreground">
                  Selecciona los productos a devolver:
                </label>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {selectedSale.items.map(item => {
                    const maxQty = availableQuantities[item.productId] ?? 0;
                    const isFullyReturned = maxQty <= 0;
                    const isChecked = !!selectedItems[item.productId];

                    return (
                      <div
                        key={item.productId}
                        className={`p-3 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                          isFullyReturned
                            ? 'border-border/50 bg-input/20 opacity-55'
                            : isChecked
                            ? 'border-emerald-500/20 bg-emerald-500/3'
                            : 'border-border bg-input/40'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <input
                            type="checkbox"
                            disabled={isFullyReturned}
                            checked={isChecked}
                            onChange={() => handleCheckboxChange(item.productId)}
                            className="size-4 rounded-xs border-border bg-input text-emerald-500 focus:ring-emerald-500/30 cursor-pointer disabled:cursor-not-allowed"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-foreground truncate" title={item.productName}>
                              {item.productName}
                            </h4>
                            <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                              SKU: {item.productSku} | Original: {item.quantity} ud
                            </p>
                          </div>
                        </div>

                        {/* Spinner */}
                        {!isFullyReturned && isChecked && (
                          <div className="flex items-center gap-1 shrink-0 bg-input border border-border rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.productId, (returnQuantities[item.productId] || 1) - 1)}
                              className="size-6 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-5 text-center text-xs font-bold font-mono text-foreground">
                              {returnQuantities[item.productId] || 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item.productId, (returnQuantities[item.productId] || 1) + 1)}
                              className="size-6 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground cursor-pointer"
                              disabled={(returnQuantities[item.productId] || 1) >= maxQty}
                            >
                              +
                            </button>
                          </div>
                        )}

                        {isFullyReturned && (
                          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider pr-2">
                            Devuelto
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reason selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Motivo</label>
                  <Select
                    value={returnReason}
                    onValueChange={val => setReturnReason(val as ReturnReason)}
                  >
                    <SelectTrigger className="h-10 text-xs w-full">
                      <SelectValue placeholder="Motivo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="defect" className="text-xs">Defecto de fábrica</SelectItem>
                      <SelectItem value="wrong_product" className="text-xs">Producto incorrecto</SelectItem>
                      <SelectItem value="customer_request" className="text-xs">Solicitud del cliente</SelectItem>
                      <SelectItem value="transport_damage" className="text-xs">Daño en transporte</SelectItem>
                      <SelectItem value="other" className="text-xs">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5">Reembolso</label>
                  <Select
                    value={reimbursementMethod}
                    onValueChange={val => setReimbursementMethod(val as ReimbursementMethod)}
                  >
                    <SelectTrigger className="h-10 text-xs w-full">
                      <SelectValue placeholder="Reembolso" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_note" className="text-xs">Nota de Crédito</SelectItem>
                      <SelectItem value="cash_refund" className="text-xs">Efectivo / Caja</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                  Notas / Detalles Adicionales
                </label>
                <textarea
                  placeholder="Especifica el motivo de la devolución..."
                  className="w-full h-16 rounded-md border border-border bg-input p-2.5 text-xs text-foreground focus:outline-hidden focus:border-emerald-500/50"
                  value={reasonNotes}
                  onChange={e => setReasonNotes(e.target.value)}
                  required={returnReason === 'other'}
                />
              </div>

              {/* Form buttons */}
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 cursor-pointer h-11"
                  onClick={() => setSelectedSale(null)}
                >
                  <Undo2 className="size-4 mr-2" /> Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1 cursor-pointer h-11 font-bold"
                  disabled={!isFormValid}
                >
                  Procesar Devolución
                </Button>
              </div>
            </form>
          ) : (
            /* Prompt empty state */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 py-16 border border-dashed border-border rounded-lg">
              <FileText className="size-12 text-muted-foreground/30 mb-3" />
              <p className="text-muted-foreground text-sm font-medium">Búsqueda de Factura</p>
              <p className="text-muted-foreground/80 text-xs mt-1 max-w-[240px]">
                Ingresa el número correlativo de la venta para poder iniciar el reembolso de sus productos.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Return History list (6 cols) */}
        <div className="lg:col-span-6 flex flex-col overflow-hidden border border-border rounded-xl bg-card/40 p-5">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4 shrink-0">
            Registro de Devoluciones
          </h2>

          <div className="flex-1 overflow-y-auto pr-1 min-h-0">
            {returnsHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <ArrowLeftRight className="size-10 text-muted-foreground/30 mb-2" />
                <p className="text-xs font-semibold">No hay devoluciones registradas</p>
              </div>
            ) : (
              <div className="space-y-3">
                {returnsHistory.map(ret => {
                  const isExpanded = expandedReturnId === ret.id;

                  return (
                    <div
                      key={ret.id}
                      className="border border-border bg-card/25 rounded-lg hover:border-border/80 transition-colors"
                    >
                      <div
                        onClick={() => setExpandedReturnId(isExpanded ? null : ret.id)}
                        className="p-3 flex items-center justify-between gap-4 cursor-pointer select-none text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-red-600 dark:text-red-400">{ret.returnNumber}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">({ret.originalSaleNumber})</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-mono font-bold text-foreground">
                            {formatUSD(ret.totalUsd)}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {ret.processedAt.split('T')[0]}
                          </span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-2 border-t border-border/80 bg-muted/10 rounded-b-lg text-xs space-y-3 animate-in fade-in duration-150">
                          {/* Metadata */}
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-muted-foreground font-mono">
                            <div>
                              <span className="text-muted-foreground/80">Reembolso:</span>{' '}
                              <span className="text-foreground font-bold uppercase">
                                {ret.reimbursementMethod === 'credit_note' ? 'Nota de Crédito' : 'Efectivo'}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground/80">Motivo:</span>{' '}
                              <span className="text-foreground font-bold">
                                {getReasonLabel(ret.reason)}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground/80">Autoriza:</span>{' '}
                              <span className="text-foreground">{ret.sellerName}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground/80">Fecha/Hora:</span>{' '}
                              <span className="text-foreground">{formatDateTime(ret.processedAt)}</span>
                            </div>
                          </div>

                          {ret.reasonNotes && (
                            <div className="p-2 rounded bg-muted border border-border text-[10px] text-muted-foreground">
                              <span className="font-bold text-foreground">Notas:</span> {ret.reasonNotes}
                            </div>
                          )}

                          {/* Items Returned */}
                          <div className="space-y-1">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground font-mono">
                              Productos Devueltos:
                            </span>
                            <div className="space-y-1">
                              {ret.items.map((item, iidx) => (
                                <div
                                  key={iidx}
                                  className="flex justify-between items-center bg-input/40 p-1.5 rounded border border-border text-[10px]"
                                >
                                  <span className="text-foreground font-medium truncate max-w-[180px]">
                                    {item.productName}
                                  </span>
                                  <span className="font-mono text-muted-foreground shrink-0">
                                    {item.quantity} ud × {formatUSD(item.unitPriceUsd)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

export default function DevolucionesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-full flex items-center justify-center bg-neutral-950">
          <div className="size-8 border-2 rounded-full animate-spin" style={{ borderColor: 'hsl(158 64% 52% / 0.3)', borderTopColor: 'hsl(158 64% 52%)' }} />
        </div>
      }
    >
      <ReturnsContent />
    </Suspense>
  );
}
