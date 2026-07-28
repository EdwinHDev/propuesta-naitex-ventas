'use client';

import { Sale, Return } from '@/types/sales';

const RATE = 607.39;

// Pre-generated sales for demo
const _sales: Sale[] = [
  {
    id: 'sale-1', saleNumber: 'VTA-2026-0001',
    customerId: 'cust-1', customerName: 'Agropecuaria Los Llanos C.A.', customerRif: 'J-12345678-9',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-1', productName: 'Tractor YTO X904', productSku: 'YTO-X904-01', quantity: 1, unitPriceUsd: 28500, lineTotalUsd: 28500 },
      { productId: 'prod-6', productName: 'Filtro de Aceite YTO X904', productSku: 'YTO-FIL-ACE-01', quantity: 3, unitPriceUsd: 45, lineTotalUsd: 135 },
    ],
    subtotalUsd: 28635, discountPercent: 2, discountUsd: 572.70, totalUsd: 28062.30,
    exchangeRate: RATE, totalVes: 28062.30 * RATE,
    payments: [{ method: 'pago_movil', amountUsd: 28062.30, amountVes: 28062.30 * RATE, bank: 'Banco de Venezuela', reference: 'REF-001234' }],
    status: 'completed', createdAt: '2026-06-18T09:30:00Z',
  },
  {
    id: 'sale-2', saleNumber: 'VTA-2026-0002',
    customerId: 'cust-4', customerName: 'Distribuidora AgriSur C.A.', customerRif: 'J-11223344-5',
    sellerId: 'user-4', sellerName: 'Ana Martínez',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-9', productName: 'Herbicida Roundup 680 SL', productSku: 'BAY-RUP680-01', quantity: 20, unitPriceUsd: 85, lineTotalUsd: 1700 },
      { productId: 'prod-10', productName: 'Fungicida Score 250 EC', productSku: 'SYN-SCO250-01', quantity: 10, unitPriceUsd: 52, lineTotalUsd: 520 },
      { productId: 'prod-11', productName: 'Fertilizante NPK 15-15-15', productSku: 'MON-NPK151515-01', quantity: 30, unitPriceUsd: 48, lineTotalUsd: 1440 },
    ],
    subtotalUsd: 3660, discountPercent: 5, discountUsd: 183, totalUsd: 3477,
    exchangeRate: RATE, totalVes: 3477 * RATE,
    payments: [
      { method: 'efectivo_usd', amountUsd: 1000, amountVes: 1000 * RATE },
      { method: 'pago_movil', amountUsd: 2477, amountVes: 2477 * RATE, bank: 'Bancamiga', reference: 'REF-005678' },
    ],
    status: 'completed', createdAt: '2026-06-17T11:15:00Z',
  },
  {
    id: 'sale-3', saleNumber: 'VTA-2026-0003',
    customerId: 'cust-8', customerName: 'Grupo Agropecuario INVERSUR C.A.', customerRif: 'J-22334455-7',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-2', productName: 'Tractor New Holland T5.100', productSku: 'NH-T5100-01', quantity: 1, unitPriceUsd: 45000, lineTotalUsd: 45000 },
    ],
    subtotalUsd: 45000, discountPercent: 3, discountUsd: 1350, totalUsd: 43650,
    exchangeRate: RATE, totalVes: 43650 * RATE,
    payments: [
      { method: 'punto_venta', amountUsd: 20000, amountVes: 20000 * RATE, bank: 'Banesco', lastFour: '4521' },
      { method: 'efectivo_usd', amountUsd: 23650, amountVes: 23650 * RATE },
    ],
    status: 'completed', createdAt: '2026-06-15T14:00:00Z',
  },
  {
    id: 'sale-4', saleNumber: 'VTA-2026-0004',
    customerId: 'cust-2', customerName: 'Gregorio Fernández', customerRif: 'V-12111333',
    sellerId: 'user-4', sellerName: 'Ana Martínez',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-7', productName: 'Correa de Transmisión NH T5', productSku: 'NH-COR-TRA-01', quantity: 2, unitPriceUsd: 125, lineTotalUsd: 250 },
      { productId: 'prod-18', productName: 'Batería 12V 150Ah Tractor', productSku: 'GEN-BAT150-01', quantity: 1, unitPriceUsd: 180, lineTotalUsd: 180 },
    ],
    subtotalUsd: 430, discountPercent: 0, discountUsd: 0, totalUsd: 430,
    exchangeRate: RATE, totalVes: 430 * RATE,
    payments: [{ method: 'efectivo_ves', amountUsd: 430, amountVes: 430 * RATE }],
    status: 'completed', createdAt: '2026-06-14T10:00:00Z',
  },
  {
    id: 'sale-5', saleNumber: 'VTA-2026-0005',
    customerId: 'cust-3', customerName: 'Hacienda La Providencia C.A.', customerRif: 'J-87654321-0',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-13', productName: 'Semilla de Maíz Híbrido DK 7088', productSku: 'DEK-DK7088-01', quantity: 15, unitPriceUsd: 125, lineTotalUsd: 1875 },
      { productId: 'prod-12', productName: 'Insecticida Karate Zeon 50CS', productSku: 'SYN-KAR50-01', quantity: 10, unitPriceUsd: 38, lineTotalUsd: 380 },
    ],
    subtotalUsd: 2255, discountPercent: 0, discountUsd: 0, totalUsd: 2255,
    exchangeRate: RATE, totalVes: 2255 * RATE,
    payments: [{ method: 'pago_movil', amountUsd: 2255, amountVes: 2255 * RATE, bank: 'Mercantil', reference: 'REF-009012' }],
    status: 'cancelled', createdAt: '2026-06-13T16:30:00Z',
    notes: 'Cliente canceló por cambio de plan de siembra',
  },
  {
    id: 'sale-6', saleNumber: 'VTA-2026-0006',
    customerId: 'cust-6', customerName: 'Grupo Agro Occidente S.A.', customerRif: 'J-55443322-1',
    sellerId: 'user-5', sellerName: 'María Rodríguez',
    branchId: 'branch-2', branchName: 'Sucursal Valencia',
    items: [
      { productId: 'prod-5', productName: 'Tractor Massey Ferguson 4710', productSku: 'MF-4710-01', quantity: 1, unitPriceUsd: 38500, lineTotalUsd: 38500 },
    ],
    subtotalUsd: 38500, discountPercent: 4, discountUsd: 1540, totalUsd: 36960,
    exchangeRate: RATE, totalVes: 36960 * RATE,
    payments: [{ method: 'efectivo_usd', amountUsd: 36960, amountVes: 36960 * RATE }],
    status: 'returned', createdAt: '2026-06-10T08:00:00Z',
  },
  {
    id: 'sale-7', saleNumber: 'VTA-2026-0007',
    customerId: 'cust-9', customerName: 'Manuel Díaz Ramos', customerRif: 'V-77665544',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-11', productName: 'Fertilizante NPK 15-15-15', productSku: 'MON-NPK151515-01', quantity: 5, unitPriceUsd: 48, lineTotalUsd: 240 },
      { productId: 'prod-20', productName: 'Urea 46% Granulada', productSku: 'MON-UREA46-01', quantity: 3, unitPriceUsd: 35, lineTotalUsd: 105 },
    ],
    subtotalUsd: 345, discountPercent: 0, discountUsd: 0, totalUsd: 345,
    exchangeRate: RATE, totalVes: 345 * RATE,
    payments: [{ method: 'efectivo_ves', amountUsd: 345, amountVes: 345 * RATE }],
    status: 'partial_return', createdAt: '2026-06-08T11:00:00Z',
  },
  {
    id: 'sale-8', saleNumber: 'VTA-2026-0008',
    customerId: 'cust-1', customerName: 'Agropecuaria Los Llanos C.A.', customerRif: 'J-12345678-9',
    sellerId: 'user-4', sellerName: 'Ana Martínez',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-19', productName: 'Neumático 18.4-38 Tractor', productSku: 'BRI-NEU1838-01', quantity: 4, unitPriceUsd: 850, lineTotalUsd: 3400 },
    ],
    subtotalUsd: 3400, discountPercent: 0, discountUsd: 0, totalUsd: 3400,
    exchangeRate: RATE, totalVes: 3400 * RATE,
    payments: [
      { method: 'punto_venta', amountUsd: 1700, amountVes: 1700 * RATE, bank: 'Venezuela', lastFour: '8823' },
      { method: 'efectivo_usd', amountUsd: 1700, amountVes: 1700 * RATE },
    ],
    status: 'completed', createdAt: '2026-06-06T09:00:00Z',
  },
  {
    id: 'sale-9', saleNumber: 'VTA-2026-0009',
    customerId: 'cust-7', customerName: 'Agroexport Tachira C.A.', customerRif: 'J-99887766-3',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    items: [
      { productId: 'prod-17', productName: 'Sembradora de Maíz 4 Surcos', productSku: 'NAI-SEM4S-01', quantity: 2, unitPriceUsd: 8500, lineTotalUsd: 17000 },
      { productId: 'prod-4', productName: 'Fumigadora de Arrastre 3000L', productSku: 'NAI-FUM3000-01', quantity: 1, unitPriceUsd: 12000, lineTotalUsd: 12000 },
    ],
    subtotalUsd: 29000, discountPercent: 5, discountUsd: 1450, totalUsd: 27550,
    exchangeRate: RATE, totalVes: 27550 * RATE,
    payments: [{ method: 'efectivo_usd', amountUsd: 27550, amountVes: 27550 * RATE }],
    status: 'completed', createdAt: '2026-06-04T13:00:00Z',
  },
  {
    id: 'sale-10', saleNumber: 'VTA-2026-0010',
    customerId: 'cust-10', customerName: 'Semillas y Agro Carabobo C.A.', customerRif: 'J-33445566-8',
    sellerId: 'user-5', sellerName: 'María Rodríguez',
    branchId: 'branch-2', branchName: 'Sucursal Valencia',
    items: [
      { productId: 'prod-16', productName: 'Motocultivador Honda F500', productSku: 'HON-F500-01', quantity: 3, unitPriceUsd: 3200, lineTotalUsd: 9600 },
    ],
    subtotalUsd: 9600, discountPercent: 0, discountUsd: 0, totalUsd: 9600,
    exchangeRate: RATE, totalVes: 9600 * RATE,
    payments: [{ method: 'pago_movil', amountUsd: 9600, amountVes: 9600 * RATE, bank: 'BBVA Provincial', reference: 'REF-112233' }],
    status: 'completed', createdAt: '2026-06-02T10:00:00Z',
  },
];

// In-memory store (mutable for demo)
let salesStore: Sale[] = [..._sales];
let returnStore: Return[] = [
  {
    id: 'ret-1', returnNumber: 'DEV-2026-0001',
    originalSaleId: 'sale-6', originalSaleNumber: 'VTA-2026-0006',
    customerId: 'cust-6', customerName: 'Grupo Agro Occidente S.A.',
    sellerId: 'user-5', sellerName: 'María Rodríguez',
    branchId: 'branch-2',
    items: [{ productId: 'prod-5', productName: 'Tractor Massey Ferguson 4710', productSku: 'MF-4710-01', quantity: 1, unitPriceUsd: 38500, lineTotalUsd: 38500 }],
    totalUsd: 38500, totalVes: 38500 * RATE, exchangeRate: RATE,
    reason: 'defect', reasonNotes: 'Fallo en transmisión a las 2 horas de uso',
    reimbursementMethod: 'cash_refund',
    status: 'processed', processedAt: '2026-06-12T10:00:00Z', processedBy: 'user-5',
  },
  {
    id: 'ret-2', returnNumber: 'DEV-2026-0002',
    originalSaleId: 'sale-7', originalSaleNumber: 'VTA-2026-0007',
    customerId: 'cust-9', customerName: 'Manuel Díaz Ramos',
    sellerId: 'user-2', sellerName: 'Luisa Guerrero',
    branchId: 'branch-1',
    items: [{ productId: 'prod-20', productName: 'Urea 46% Granulada', productSku: 'MON-UREA46-01', quantity: 3, unitPriceUsd: 35, lineTotalUsd: 105 }],
    totalUsd: 105, totalVes: 105 * RATE, exchangeRate: RATE,
    reason: 'wrong_product',
    reimbursementMethod: 'credit_note',
    status: 'processed', processedAt: '2026-06-10T14:00:00Z', processedBy: 'user-2',
  },
];

let saleCounter = _sales.length + 1;
let returnCounter = returnStore.length + 1;

export function getSales(): Sale[] {
  return [...salesStore].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getSaleById(id: string): Sale | undefined {
  return salesStore.find(s => s.id === id);
}

export function getReturnsBySaleId(saleId: string): Return[] {
  return returnStore.filter(r => r.originalSaleId === saleId);
}

export function getReturns(): Return[] {
  return [...returnStore].sort((a, b) => new Date(b.processedAt).getTime() - new Date(a.processedAt).getTime());
}

export function addSale(sale: Omit<Sale, 'id' | 'saleNumber' | 'createdAt'>): Sale {
  const newSale: Sale = {
    ...sale,
    id: `sale-${Date.now()}`,
    saleNumber: `VTA-2026-${String(saleCounter++).padStart(4, '0')}`,
    createdAt: new Date().toISOString(),
  };
  salesStore = [newSale, ...salesStore];
  return newSale;
}

export function processReturn(
  originalSaleId: string,
  items: Return['items'],
  reason: Return['reason'],
  reasonNotes: string | undefined,
  reimbursementMethod: Return['reimbursementMethod'],
  sellerId: string,
  sellerName: string,
  exchangeRate: number,
): Return {
  const sale = getSaleById(originalSaleId);
  if (!sale) throw new Error('Sale not found');

  const totalUsd = items.reduce((s, i) => s + i.lineTotalUsd, 0);
  const newReturn: Return = {
    id: `ret-${Date.now()}`,
    returnNumber: `DEV-2026-${String(returnCounter++).padStart(4, '0')}`,
    originalSaleId,
    originalSaleNumber: sale.saleNumber,
    customerId: sale.customerId,
    customerName: sale.customerName,
    sellerId,
    sellerName,
    branchId: sale.branchId,
    items,
    totalUsd,
    totalVes: totalUsd * exchangeRate,
    exchangeRate,
    reason,
    reasonNotes: reasonNotes || undefined,
    reimbursementMethod,
    status: 'processed',
    processedAt: new Date().toISOString(),
    processedBy: sellerId,
  };

  returnStore = [newReturn, ...returnStore];

  // Update original sale status
  const existingReturns = getReturnsBySaleId(originalSaleId);
  const allReturnedQtys: Record<string, number> = {};
  existingReturns.forEach(r => {
    r.items.forEach(i => {
      allReturnedQtys[i.productId] = (allReturnedQtys[i.productId] || 0) + i.quantity;
    });
  });

  const allReturned = sale.items.every(si => (allReturnedQtys[si.productId] || 0) >= si.quantity);
  salesStore = salesStore.map(s =>
    s.id === originalSaleId ? { ...s, status: allReturned ? 'returned' : 'partial_return' } : s
  );

  return newReturn;
}
