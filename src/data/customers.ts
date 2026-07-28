import { Customer } from '@/types/sales';

export const customers: Customer[] = [
  {
    id: 'cust-1', rif: 'J-12345678-9', name: 'Agropecuaria Los Llanos C.A.', type: 'juridical',
    phone: '0426-111-2233', email: 'compras@losllanos.com.ve',
    address: 'Carretera Nacional, Km 45, Calabozo, Guárico',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 150000, outstandingBalanceUsd: 28500, status: 'active', createdAt: '2022-03-01T08:00:00Z',
  },
  {
    id: 'cust-2', rif: 'V-12111333', name: 'Gregorio Fernández', type: 'natural',
    phone: '0414-333-4455',
    address: 'Finca El Palmar, San Carlos, Cojedes',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 20000, outstandingBalanceUsd: 0, status: 'active', createdAt: '2022-05-10T08:00:00Z',
  },
  {
    id: 'cust-3', rif: 'J-87654321-0', name: 'Hacienda La Providencia C.A.', type: 'juridical',
    phone: '0424-555-6677', email: 'admin@haciendaprovidencia.com',
    address: 'Sector El Limón, Aragua de Barcelona, Anzoátegui',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 80000, outstandingBalanceUsd: 12000, status: 'active', createdAt: '2022-06-15T08:00:00Z',
  },
  {
    id: 'cust-4', rif: 'J-11223344-5', name: 'Distribuidora AgriSur C.A.', type: 'juridical',
    phone: '0212-777-8899', email: 'ventas@agrisur.com.ve',
    address: 'Av. Libertador, Maracaibo, Zulia',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 200000, outstandingBalanceUsd: 45000, status: 'active', createdAt: '2022-07-01T08:00:00Z',
  },
  {
    id: 'cust-5', rif: 'V-98877665', name: 'Rosa Elena Salcedo', type: 'natural',
    phone: '0416-222-3344',
    branchId: 'branch-2', branchName: 'Sucursal Valencia',
    creditLimitUsd: 15000, outstandingBalanceUsd: 5000, status: 'active', createdAt: '2022-08-01T08:00:00Z',
  },
  {
    id: 'cust-6', rif: 'J-55443322-1', name: 'Grupo Agro Occidente S.A.', type: 'juridical',
    phone: '0261-444-5566', email: 'gerencia@agrooccidente.com',
    address: 'Zona Industrial, Barquisimeto, Lara',
    branchId: 'branch-2', branchName: 'Sucursal Valencia',
    creditLimitUsd: 300000, outstandingBalanceUsd: 95000, status: 'active', createdAt: '2022-09-01T08:00:00Z',
  },
  {
    id: 'cust-7', rif: 'J-99887766-3', name: 'Agroexport Tachira C.A.', type: 'juridical',
    phone: '0276-888-9900', email: 'info@agroexporttachira.com',
    branchId: 'branch-3', branchName: 'Sucursal Maracay',
    creditLimitUsd: 250000, outstandingBalanceUsd: 0, status: 'active', createdAt: '2023-01-15T08:00:00Z',
  },
  {
    id: 'cust-8', rif: 'J-22334455-7', name: 'Grupo Agropecuario INVERSUR C.A.', type: 'juridical',
    phone: '0212-999-0011', email: 'compras@inversur.com.ve',
    address: 'Torre Centro, Av. Francisco de Miranda, Caracas',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 500000, outstandingBalanceUsd: 185000, status: 'active', createdAt: '2023-02-01T08:00:00Z',
  },
  {
    id: 'cust-9', rif: 'V-77665544', name: 'Manuel Díaz Ramos', type: 'natural',
    phone: '0412-100-2030',
    branchId: 'branch-1', branchName: 'Sede Principal Caracas',
    creditLimitUsd: 10000, outstandingBalanceUsd: 0, status: 'active', createdAt: '2023-03-10T08:00:00Z',
  },
  {
    id: 'cust-10', rif: 'J-33445566-8', name: 'Semillas y Agro Carabobo C.A.', type: 'juridical',
    phone: '0241-333-4455', email: 'admin@agrocabobo.com.ve',
    address: 'Zona Industrial Norte, Valencia, Carabobo',
    branchId: 'branch-2', branchName: 'Sucursal Valencia',
    creditLimitUsd: 120000, outstandingBalanceUsd: 22000, status: 'active', createdAt: '2023-04-01T08:00:00Z',
  },
];

export function getCustomerById(id: string): Customer | undefined {
  return customers.find(c => c.id === id);
}
