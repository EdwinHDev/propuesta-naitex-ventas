'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, Smartphone, Banknote, Trash2, CheckCircle2, ChevronRight } from 'lucide-react';
import { PaymentEntry, PaymentMethod } from '@/types/sales';
import { formatUSD, formatVES } from '@/lib/utils';
import { getCurrentRate } from '@/data/exchange-rates';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { addSale } from '@/data/store';
import { useToast } from '@/contexts/ToastContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const VENEZUELAN_BANKS = [
  'Banco de Venezuela',
  'Bancamiga',
  'Banesco',
  'BBVA Provincial',
  'Mercantil',
  'BNC',
  'Bancaribe',
];

export function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const { user } = useAuth();
  const { items, discountPercent, discountUsd, subtotalUsd, totalUsd, customerId, customerName, customerRif, clearCart } = useCart();
  const { toast } = useToast();
  const rate = getCurrentRate().rateVesPerUsd;

  // Payment states
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [activeTab, setActiveTab] = useState<PaymentMethod>('pago_movil');

  // Input states for active method
  const [amountInput, setAmountInput] = useState('');
  const [selectedBank, setSelectedBank] = useState(VENEZUELAN_BANKS[0]);
  const [referenceInput, setReferenceInput] = useState('');
  const [lastFourInput, setLastFourInput] = useState('');

  // Result state
  const [saleResult, setSaleResult] = useState<{ saleNumber: string } | null>(null);

  // Computations
  const totalReceivedUsd = payments.reduce((sum, p) => sum + p.amountUsd, 0);
  const remainingUsd = Math.max(0, totalUsd - totalReceivedUsd);
  const changeUsd = Math.max(0, totalReceivedUsd - totalUsd);

  // Reset inputs when tab changes
  useEffect(() => {
    // Prefill remaining amount
    if (remainingUsd > 0) {
      if (activeTab === 'efectivo_ves' || activeTab === 'pago_movil') {
        setAmountInput((remainingUsd * rate).toFixed(2));
      } else {
        setAmountInput(remainingUsd.toFixed(2));
      }
    } else {
      setAmountInput('');
    }
    setReferenceInput('');
    setLastFourInput('');
  }, [activeTab, remainingUsd, rate]);

  // Reset modal state on open/close
  useEffect(() => {
    if (isOpen) {
      setPayments([]);
      setActiveTab('pago_movil');
      setSaleResult(null);
    }
  }, [isOpen]);

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();

    const amt = parseFloat(amountInput);
    if (isNaN(amt) || amt <= 0) {
      toast({
        title: 'Monto inválido',
        message: 'Por favor ingresa un monto mayor a cero.',
        type: 'error',
      });
      return;
    }

    let amtUsd = 0;
    let amtVes = 0;

    if (activeTab === 'efectivo_ves' || activeTab === 'pago_movil') {
      amtVes = amt;
      amtUsd = parseFloat((amt / rate).toFixed(2));
    } else {
      amtUsd = amt;
      amtVes = parseFloat((amt * rate).toFixed(2));
    }

    const newPayment: PaymentEntry = {
      method: activeTab,
      amountUsd: amtUsd,
      amountVes: amtVes,
    };

    if (activeTab === 'pago_movil') {
      if (!referenceInput.trim()) {
        toast({
          title: 'Referencia requerida',
          message: 'Por favor ingresa el número de referencia del Pago Móvil.',
          type: 'error',
        });
        return;
      }
      newPayment.bank = selectedBank;
      newPayment.reference = referenceInput.trim();
    } else if (activeTab === 'punto_venta') {
      if (!lastFourInput.trim() || lastFourInput.length !== 4 || isNaN(Number(lastFourInput))) {
        toast({
          title: 'Datos requeridos',
          message: 'Por favor ingresa los últimos 4 dígitos de la tarjeta (deben ser 4 números).',
          type: 'error',
        });
        return;
      }
      newPayment.bank = selectedBank;
      newPayment.lastFour = lastFourInput.trim();
    }

    setPayments(prev => [...prev, newPayment]);
    toast({
      title: 'Pago agregado',
      message: `Se agregaron ${activeTab === 'efectivo_ves' || activeTab === 'pago_movil' ? formatVES(amtVes) : formatUSD(amtUsd)} al cobro.`,
      type: 'success',
    });
  };

  const handleRemovePayment = (index: number) => {
    setPayments(prev => prev.filter((_, i) => i !== index));
  };

  const handleFinalizeSale = () => {
    if (!user) return;
    if (totalReceivedUsd < totalUsd - 0.01) {
      toast({
        title: 'Monto insuficiente',
        message: 'El total recibido no cubre el total de la venta.',
        type: 'error',
      });
      return;
    }

    try {
      // Map cart items to sale items
      const saleItems = items.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        productSku: item.product.sku,
        quantity: item.quantity,
        unitPriceUsd: item.unitPriceUsd,
        lineTotalUsd: item.lineTotalUsd,
      }));

      const newSale = addSale({
        customerId,
        customerName,
        customerRif,
        sellerId: user.id,
        sellerName: `${user.firstName} ${user.lastName}`,
        branchId: user.branchId,
        branchName: user.branchName,
        items: saleItems,
        subtotalUsd,
        discountPercent,
        discountUsd,
        totalUsd,
        exchangeRate: rate,
        totalVes: totalUsd * rate,
        payments,
        status: 'completed',
      });

      setSaleResult({ saleNumber: newSale.saleNumber });
      toast({
        title: 'Venta registrada con éxito',
        message: `Se ha generado el comprobante ${newSale.saleNumber}.`,
        type: 'success',
      });
    } catch (err: any) {
      toast({
        title: 'Error al registrar venta',
        message: err.message || 'Ha ocurrido un error inesperado.',
        type: 'error',
      });
    }
  };

  const handleCloseSuccess = () => {
    clearCart();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => !saleResult && onClose()}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 overflow-hidden bg-popover border border-border shadow-emerald-500/1 text-foreground">
        
        {saleResult ? (
          /* SUCCESS SCREEN */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-popover">
            <div className="size-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4 border border-emerald-500/20">
              <CheckCircle2 className="size-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">¡Venta Completada!</h2>
            <p className="text-muted-foreground text-sm max-w-md mb-6">
              La venta ha sido registrada correctamente en el sistema. El número de factura asignado es:
            </p>
            <div className="bg-muted border border-border rounded-lg py-3 px-6 text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 tracking-wider mb-6">
              {saleResult.saleNumber}
            </div>

            {changeUsd > 0 && (
              <div className="mb-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg max-w-sm">
                <span className="text-xs text-amber-600 dark:text-amber-400 uppercase font-mono font-bold block mb-1">
                  Cambio a Entregar (Vuelto)
                </span>
                <span className="text-2xl font-black text-foreground font-mono">
                  {formatUSD(changeUsd)}
                </span>
                <span className="text-xs text-muted-foreground block mt-1">
                  Equivalente a: {formatVES(changeUsd * rate)}
                </span>
              </div>
            )}

            <Button size="lg" className="w-full max-w-xs cursor-pointer" onClick={handleCloseSuccess}>
              Terminar y Nueva Venta
            </Button>
          </div>
        ) : (
          /* BILLING INTERFACE */
          <>
            <DialogHeader className="p-6 border-b border-border flex flex-row items-center justify-between shrink-0">
              <div>
                <DialogTitle className="text-xl font-bold">Cobro de Venta</DialogTitle>
                <DialogDescription className="text-muted-foreground text-xs">
                  Aplica los pagos correspondientes. RIF Cliente: <span className="font-mono text-foreground">{customerRif}</span>
                </DialogDescription>
              </div>
              <div className="text-right flex flex-col">
                <span className="text-[10px] text-muted-foreground uppercase font-bold font-mono">Tasa BCV</span>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 font-mono">{formatVES(rate)}</span>
              </div>
            </DialogHeader>

            <div className="flex-1 flex overflow-hidden min-h-0">
              {/* Left Panel: Form & Payment methods */}
              <div className="flex-1 flex flex-col border-r border-border p-6 overflow-y-auto">
                <h3 className="text-sm font-semibold text-foreground mb-4">Método de Pago</h3>

                {/* Tabs */}
                <div className="grid grid-cols-4 gap-2 mb-6 shrink-0">
                  <button
                    onClick={() => setActiveTab('pago_movil')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                      activeTab === 'pago_movil'
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                        : 'border-border bg-input text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Smartphone className="size-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Pago Móvil</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('efectivo_usd')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                      activeTab === 'efectivo_usd'
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                        : 'border-border bg-input text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <DollarSign className="size-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Efectivo $</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('efectivo_ves')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                      activeTab === 'efectivo_ves'
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                        : 'border-border bg-input text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Banknote className="size-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Efectivo Bs</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('punto_venta')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all cursor-pointer ${
                      activeTab === 'punto_venta'
                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'
                        : 'border-border bg-input text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <CreditCard className="size-5 mb-1" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Punto Vta</span>
                  </button>
                </div>

                {/* Form fields */}
                <form onSubmit={handleAddPayment} className="space-y-4 flex-1">
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1 font-semibold">
                      Monto a Recibir ({activeTab === 'efectivo_ves' || activeTab === 'pago_movil' ? 'Bs' : 'USD'})
                    </label>
                    <div className="relative">
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="text-lg font-bold font-mono h-12 pr-12 text-foreground"
                        value={amountInput}
                        onChange={e => setAmountInput(e.target.value)}
                        required
                        autoFocus
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-bold font-mono">
                        {activeTab === 'efectivo_ves' || activeTab === 'pago_movil' ? 'Bs.' : 'USD'}
                      </span>
                    </div>
                    {/* Equivalent display */}
                    {amountInput && !isNaN(parseFloat(amountInput)) && (
                      <p className="text-[10px] text-muted-foreground mt-1 font-mono">
                        Equivale a:{' '}
                        {activeTab === 'efectivo_ves' || activeTab === 'pago_movil'
                          ? formatUSD(parseFloat(amountInput) / rate)
                          : formatVES(parseFloat(amountInput) * rate)}
                      </p>
                    )}
                  </div>

                  {activeTab === 'pago_movil' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1 font-semibold">Banco Emisor</label>
                        <Select value={selectedBank} onValueChange={setSelectedBank}>
                          <SelectTrigger className="h-10 text-xs">
                            <SelectValue placeholder="Selecciona banco" />
                          </SelectTrigger>
                          <SelectContent>
                            {VENEZUELAN_BANKS.map(b => (
                              <SelectItem key={b} value={b} className="text-xs">
                                {b}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1 font-semibold">Referencia (Últimos 6)</label>
                        <Input
                          type="text"
                          placeholder="Ej: 123456"
                          maxLength={12}
                          className="h-10 text-xs font-mono"
                          value={referenceInput}
                          onChange={e => setReferenceInput(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'punto_venta' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1 font-semibold">Banco Operador</label>
                        <Select value={selectedBank} onValueChange={setSelectedBank}>
                          <SelectTrigger className="h-10 text-xs">
                            <SelectValue placeholder="Selecciona banco" />
                          </SelectTrigger>
                          <SelectContent>
                            {VENEZUELAN_BANKS.map(b => (
                              <SelectItem key={b} value={b} className="text-xs">
                                {b}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-xs text-muted-foreground mb-1 font-semibold">Últimos 4 Dígitos</label>
                        <Input
                          type="text"
                          placeholder="Ej: 4321"
                          maxLength={4}
                          className="h-10 text-xs font-mono"
                          value={lastFourInput}
                          onChange={e => setLastFourInput(e.target.value)}
                        />
                      </div>
                    </div>
                  )}

                  <Button type="submit" className="w-full h-12 font-bold cursor-pointer mt-4">
                    Agregar Pago
                  </Button>
                </form>
              </div>

              {/* Right Panel: Summary of Payments added */}
              <div className="w-80 bg-muted/20 p-6 flex flex-col justify-between overflow-y-auto">
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-4">Resumen de Cobro</h3>

                  {/* Totals */}
                  <div className="space-y-2 border-b border-border pb-4 mb-4">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Total de la venta:</span>
                      <span className="font-mono font-medium text-foreground">{formatUSD(totalUsd)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>En Bolívares (Bs.):</span>
                      <span className="font-mono font-medium text-foreground">{formatVES(totalUsd * rate)}</span>
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground font-bold">
                      <span>Recibido:</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">{formatUSD(totalReceivedUsd)}</span>
                    </div>
                  </div>

                  {/* Added Payments List */}
                  <h4 className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-2">
                    Pagos Registrados ({payments.length})
                  </h4>

                  {payments.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                      No se han agregado pagos.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {payments.map((p, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 rounded-lg bg-muted border border-border text-xs"
                        >
                          <div>
                            <div className="font-semibold text-foreground uppercase text-[9px] tracking-wide">
                              {p.method.replace('_', ' ')}
                            </div>
                            <div className="text-[10px] text-muted-foreground font-mono">
                              {p.method === 'efectivo_ves' || p.method === 'pago_movil'
                                ? formatVES(p.amountVes)
                                : formatUSD(p.amountUsd)}
                              {p.reference && ` | Ref: ${p.reference}`}
                              {p.lastFour && ` | Tarj: *${p.lastFour}`}
                            </div>
                          </div>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                            onClick={() => handleRemovePayment(index)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Final status & Complete Button */}
                <div className="mt-6 border-t border-border pt-4 space-y-4 shrink-0">
                  {remainingUsd > 0 ? (
                    <div className="p-3 bg-muted border border-border rounded-lg">
                      <span className="text-[10px] text-muted-foreground uppercase font-mono font-bold block">
                        Resta por Pagar
                      </span>
                      <span className="text-lg font-bold text-red-600 dark:text-red-400 font-mono">
                        {formatUSD(remainingUsd)}
                      </span>
                      <span className="text-[10px] text-muted-foreground block mt-0.5 font-mono">
                        Equivalente: {formatVES(remainingUsd * rate)}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-500/80 uppercase font-mono font-bold block">
                        Cobro Completado
                      </span>
                      <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                        Listo para registrar
                      </span>
                      {changeUsd > 0 && (
                        <span className="text-xs text-amber-600 dark:text-amber-400 block mt-0.5 font-mono">
                          Cambio: {formatUSD(changeUsd)} ({formatVES(changeUsd * rate)})
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 cursor-pointer" onClick={onClose}>
                      Cancelar
                    </Button>
                    <Button
                      className="flex-1 font-bold cursor-pointer"
                      disabled={totalReceivedUsd < totalUsd - 0.01}
                      onClick={handleFinalizeSale}
                    >
                      Facturar <ChevronRight className="size-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
