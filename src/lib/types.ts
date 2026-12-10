export type MovementType = "In" | "Out" | "Adjustment";

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  productCount: number;
}

export interface Supplier {
  id: number;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface Warehouse {
  id: number;
  name: string;
  location: string | null;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  unitPrice: number;
  costPrice: number;
  quantityInStock: number;
  reorderLevel: number;
  isActive: boolean;
  categoryId: number;
  categoryName: string;
  supplierId: number | null;
  supplierName: string | null;
  isLowStock: boolean;
}

export interface SaveProductRequest {
  sku: string;
  name: string;
  description: string | null;
  unitPrice: number;
  costPrice: number;
  reorderLevel: number;
  isActive: boolean;
  categoryId: number;
  supplierId: number | null;
}

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  warehouseId: number;
  warehouseName: string;
  type: MovementType;
  quantity: number;
  reference: string | null;
  notes: string | null;
  movementDate: string;
}

export interface CreateStockMovementRequest {
  productId: number;
  warehouseId: number;
  type: MovementType;
  quantity: number;
  reference: string | null;
  notes: string | null;
}

export interface Dashboard {
  totalProducts: number;
  lowStockProducts: number;
  totalCategories: number;
  totalSuppliers: number;
  inventoryValue: number;
  recentMovements: StockMovement[];
}
