'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Search, ChevronDown, ChevronUp, ArrowLeftRight, Clock, User, CheckCircle2, AlertCircle, RefreshCw, XCircle } from 'lucide-react';
import { getSales, getReturnsBySaleId } from '@/data/store';
import { Sale, SaleStatus } from '@/types/sales';
import { useAuth } from '@/contexts/AuthContext';
import { formatUSD, formatVES, formatDateTime } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

export default function VentasPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState<'hoy' | 'semana' | 'mes' | 'todas'>('hoy');
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);

  // Get sales for the user's branch
  const branchSales = useMemo(() => {
    const allSales = getSales();
    if (!user) return [];
    return allSales.filter(s => s.branchId === user.branchId);
  }, [user]);

  // Apply date and search filters
  const filteredSales = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(now.getDate() - 7);

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(now.getMonth() - 1);

    return branchSales.filter(sale => {
      // 1. Period filter
      const saleDate = new Date(sale.createdAt);
      if (periodFilter === 'hoy') {
        const saleDateStr = sale.createdAt.split('T')[0];
        if (saleDateStr !== todayStr) return false;
      } else if (periodFilter === 'semana') {
        if (saleDate < oneWeekAgo) return false;
      } else if (periodFilter === 'mes') {
        if (saleDate < oneMonthAgo) return false;
      }

      // 2. Search query filter (sale number, customer name, or RIF)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesNumber = sale.saleNumber.toLowerCase().includes(query);
        const matchesCustName = sale.customerName.toLowerCase().includes(query);
        const matchesCustRif = sale.customerRif.toLowerCase().includes(query);
        return matchesNumber || matchesCustName || matchesCustRif;
      }

      return true;
    });
  }, [branchSales, periodFilter, searchQuery]);

  const toggleExpand = (saleId: string) => {
    setExpandedSaleId(prev => (prev === saleId ? null : saleId));
  };

  const getStatusBadge = (status: SaleStatus) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">Completado</Badge>;
      case 'partial_return':
        return <Badge variant="warning">Devolución Parcial</Badge>;
      case 'returned':
        return <Badge variant="destructive">Devuelto Total</Badge>;
      case 'cancelled':
        return <Badge variant="secondary">Anulado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-background p-6 overflow-hidden select-none text-foreground">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-foreground mb-1">Historial de Ventas</h1>
          <p className="text-xs text-muted-foreground">
            Mostrando ventas registradas en la sucursal:{' '}
            <span className="font-semibold text-foreground">{user?.branchName}</span>
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por VTA o cliente..."
            className="pl-9 w-full"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Period Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3 mb-6 shrink-0 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setPeriodFilter('hoy')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            periodFilter === 'hoy'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'text-muted-foreground border border-transparent hover:text-foreground'
          }`}
        >
          Hoy
        </button>
        <button
          onClick={() => setPeriodFilter('semana')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            periodFilter === 'semana'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'text-muted-foreground border border-transparent hover:text-foreground'
          }`}
        >
          Últimos 7 días
        </button>
        <button
          onClick={() => setPeriodFilter('mes')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            periodFilter === 'mes'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'text-muted-foreground border border-transparent hover:text-foreground'
          }`}
        >
          Último mes
        </button>
        <button
          onClick={() => setPeriodFilter('todas')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
            periodFilter === 'todas'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              : 'text-muted-foreground border border-transparent hover:text-foreground'
          }`}
        >
          Todas
        </button>
      </div>

      {/* Main List Container */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-1">
        {filteredSales.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Clock className="size-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground mb-1">No se encontraron ventas para este período</p>
            <p className="text-xs text-muted-foreground/80">Prueba cambiando los filtros o ingresa una búsqueda diferente.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSales.map(sale => {
              const isExpanded = expandedSaleId === sale.id;
              // Get connected returns for this sale
              const linkedReturns = getReturnsBySaleId(sale.id);

              return (
                <div
                  key={sale.id}
                  className={`rounded-xl border bg-card/40 transition-all ${
                    isExpanded ? 'border-emerald-500/20 shadow-lg shadow-emerald-500/1' : 'border-border hover:border-border/80'
                  }`}
                >
                  {/* Summary Card Row */}
                  <div
                    onClick={() => toggleExpand(sale.id)}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="size-10 bg-input border border-border rounded-lg flex items-center justify-center font-bold text-xs text-muted-foreground font-mono">
                        VTA
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground font-mono tracking-wide">{sale.saleNumber}</span>
                          {getStatusBadge(sale.status)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {sale.customerName} <span className="text-[10px] text-muted-foreground font-mono">RIF: {sale.customerRif}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6">
                      <div className="text-left sm:text-right">
                        <span className="text-sm font-bold text-foreground font-mono block">
                          {formatUSD(sale.totalUsd)}
                        </span>
                        <span className="text-[10px] text-muted-foreground block font-mono">
                          {formatVES(sale.totalVes)}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="hidden md:block text-right">
                          <span className="text-[10px] text-muted-foreground block font-mono">
                            {formatDateTime(sale.createdAt)}
                          </span>
                          <span className="text-[10px] text-muted-foreground block font-semibold mt-0.5">
                            {sale.sellerName}
                          </span>
                        </div>
                        
                        <Button variant="ghost" size="icon" className="size-8 rounded-lg cursor-pointer">
                          {isExpanded ? <ChevronUp className="size-4 text-muted-foreground" /> : <ChevronDown className="size-4 text-muted-foreground" />}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Detail Section */}
                  {isExpanded && (
                    <div className="px-6 pb-6 border-t border-border bg-muted/10 rounded-b-xl animate-in fade-in duration-200">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6">
                        
                        {/* Column 1: Items list */}
                        <div className="lg:col-span-2 space-y-4">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                              Artículos Vendidos
                            </h4>
                            <div className="border border-border rounded-lg overflow-hidden bg-input/50">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="border-b border-border bg-muted text-muted-foreground font-medium">
                                    <th className="p-3">Producto</th>
                                    <th className="p-3 text-center">Cant.</th>
                                    <th className="p-3 text-right">Precio Unit.</th>
                                    <th className="p-3 text-right">Total</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-foreground">
                                  {sale.items.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-muted/30">
                                      <td className="p-3">
                                        <div className="font-medium text-foreground">{item.productName}</div>
                                        <div className="text-[10px] text-muted-foreground font-mono mt-0.5">{item.productSku}</div>
                                      </td>
                                      <td className="p-3 text-center font-mono font-semibold">{item.quantity}</td>
                                      <td className="p-3 text-right font-mono">{formatUSD(item.unitPriceUsd)}</td>
                                      <td className="p-3 text-right font-mono font-semibold">{formatUSD(item.lineTotalUsd)}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>

                          {/* Breakdown of values */}
                          <div className="flex justify-end">
                            <div className="w-64 space-y-1.5 text-xs text-muted-foreground bg-input/40 p-3 rounded-lg border border-border font-mono">
                              <div className="flex justify-between">
                                <span>Subtotal:</span>
                                <span className="text-foreground">{formatUSD(sale.subtotalUsd)}</span>
                              </div>
                              {sale.discountUsd > 0 && (
                                <div className="flex justify-between text-amber-600 dark:text-amber-400">
                                  <span>Descuento ({sale.discountPercent}%):</span>
                                  <span>-{formatUSD(sale.discountUsd)}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-foreground font-bold border-t border-border pt-1.5">
                                <span>Total Venta:</span>
                                <span className="text-emerald-600 dark:text-emerald-400">{formatUSD(sale.totalUsd)}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Column 2: Payment details and actions */}
                        <div className="space-y-6">
                          {/* Payments summary */}
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                              Pagos Recibidos
                            </h4>
                            <div className="space-y-2">
                              {sale.payments.map((payment, pidx) => (
                                <div
                                  key={pidx}
                                  className="p-3 rounded-lg border border-border bg-input/40 text-xs flex justify-between items-center"
                                >
                                  <div>
                                    <span className="font-bold text-foreground uppercase block text-[10px] tracking-wide">
                                      {payment.method.replace('_', ' ')}
                                    </span>
                                    {payment.bank && (
                                      <span className="text-[10px] text-muted-foreground block mt-0.5">
                                        {payment.bank}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-right font-mono">
                                    <span className="font-bold text-foreground block">
                                      {payment.method === 'efectivo_ves' || payment.method === 'pago_movil'
                                        ? formatVES(payment.amountVes)
                                        : formatUSD(payment.amountUsd)}
                                    </span>
                                    {payment.reference && (
                                      <span className="text-[9px] text-muted-foreground block mt-0.5">
                                        Ref: {payment.reference}
                                      </span>
                                    )}
                                    {payment.lastFour && (
                                      <span className="text-[9px] text-muted-foreground block mt-0.5">
                                        Tarj: *{payment.lastFour}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Linked returns if any */}
                          {linkedReturns.length > 0 && (
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                                Devoluciones Relacionadas
                              </h4>
                              <div className="space-y-2">
                                {linkedReturns.map(ret => (
                                  <div
                                    key={ret.id}
                                    className="p-3 rounded-lg border border-red-500/10 bg-red-500/5 text-xs flex items-center justify-between"
                                  >
                                    <div>
                                      <span className="font-mono font-bold text-red-400">{ret.returnNumber}</span>
                                      <span className="text-[10px] text-muted-foreground block mt-0.5">
                                        Razón: {
                                          {
                                            defect: 'Defecto',
                                            wrong_product: 'Producto incorrecto',
                                            customer_request: 'A solicitud del cliente',
                                            transport_damage: 'Daño en transporte',
                                            other: 'Otro',
                                          }[ret.reason]
                                        }
                                      </span>
                                    </div>
                                    <div className="text-right font-mono">
                                      <span className="font-bold text-red-400">-{formatUSD(ret.totalUsd)}</span>
                                      <span className="text-[9px] text-muted-foreground block mt-0.5">
                                        {formatDateTime(ret.processedAt).split(' ')[0]}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="border-t border-border pt-4">
                            {sale.status !== 'returned' && sale.status !== 'cancelled' ? (
                              <Button
                                variant="outline"
                                className="w-full flex items-center justify-center gap-2 border-red-500/20 text-red-650 dark:text-red-400 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-300 h-11 font-semibold rounded-lg cursor-pointer"
                                onClick={() => router.push(`/devoluciones?saleNumber=${sale.saleNumber}`)}
                              >
                                <ArrowLeftRight className="size-4" />
                                Devolver Productos
                              </Button>
                            ) : (
                              <div className="text-center text-xs text-muted-foreground p-3 border border-border rounded-lg bg-muted/20">
                                {sale.status === 'returned'
                                  ? 'Esta venta ya fue completamente devuelta.'
                                  : 'Esta venta ha sido anulada.'}
                              </div>
                            )}
                          </div>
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
  );
}
