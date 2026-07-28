import { Status } from './common';

export type ProductType = 'machinery' | 'spare-part' | 'input';

export interface Product {
  id: string;
  name: string;
  sku: string;
  type: ProductType;
  categoryId: string;
  categoryName: string;
  subcategoryId?: string;
  subcategoryName?: string;
  brandId: string;
  brandName: string;
  branchId: string;
  branchName: string;
  priceUsd: number;
  minStock: number;
  currentStock: number;
  status: Status;
  createdAt: string;
  description?: string;
  imageUrl?: string;
  // machinery fields
  serialNumber?: string;
  manufactureYear?: number;
  originCountry?: string;
  powerHp?: number;
  warrantyMonths?: number;
  hoursOfUse?: number;
  // spare-part fields
  manufacturerRef?: string;
  compatibleModels?: string[];
}
