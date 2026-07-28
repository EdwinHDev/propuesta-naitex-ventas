import { Status } from './common';

export type SaleStatus = 'completed' | 'pending' | 'cancelled' | 'returned' | 'partial_return';
export type CustomerType = 'natural' | 'juridical';
export type PaymentMethod = 'pago_movil' | 'efectivo_usd' | 'efectivo_ves' | 'punto_venta';
export type ReturnReason = 'defect' | 'wrong_product' | 'customer_request' | 'transport_damage' | 'other';
export type ReimbursementMethod = 'credit_note' | 'cash_refund';

export interface Customer {
  id: string;
  rif: string;
  name: string;
  type: CustomerType;
  phone?: string;
  email?: string;
  address?: string;
  branchId: string;
  branchName: string;
  creditLimitUsd: number;
  outstandingBalanceUsd: number;
  status: Status;
  createdAt: string;
}

export interface SaleLineItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
}

export interface PaymentEntry {
  method: PaymentMethod;
  amountUsd: number;
  amountVes: number;
  // Pago Móvil fields
  bank?: string;
  reference?: string;
  // Punto de Venta
  lastFour?: string;
}

export interface Sale {
  id: string;
  saleNumber: string;
  customerId: string;
  customerName: string;
  customerRif: string;
  sellerId: string;
  sellerName: string;
  branchId: string;
  branchName: string;
  items: SaleLineItem[];
  subtotalUsd: number;
  discountPercent: number;
  discountUsd: number;
  totalUsd: number;
  exchangeRate: number;
  totalVes: number;
  payments: PaymentEntry[];
  status: SaleStatus;
  notes?: string;
  createdAt: string;
}

export interface ReturnLineItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPriceUsd: number;
  lineTotalUsd: number;
}

export interface Return {
  id: string;
  returnNumber: string;
  originalSaleId: string;
  originalSaleNumber: string;
  customerId: string;
  customerName: string;
  sellerId: string;
  sellerName: string;
  branchId: string;
  items: ReturnLineItem[];
  totalUsd: number;
  totalVes: number;
  exchangeRate: number;
  reason: ReturnReason;
  reasonNotes?: string;
  reimbursementMethod: ReimbursementMethod;
  status: 'processed';
  processedAt: string;
  processedBy: string;
}
