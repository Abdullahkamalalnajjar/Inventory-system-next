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

export type InvoiceType = "Sale" | "Purchase";
export type InvoiceStatus = "Posted" | "Cancelled";

export interface InvoiceLine {
  id: number;
  productId: number;
  productSku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: number;
  number: string;
  type: InvoiceType;
  status: InvoiceStatus;
  invoiceDate: string;
  warehouseId: number;
  warehouseName: string;
  supplierId: number | null;
  supplierName: string | null;
  customerName: string | null;
  notes: string | null;
  subtotal: number;
  discount: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  itemCount: number;
  cancelledAt: string | null;
  lines: InvoiceLine[];
}

export interface InvoiceListResult extends PagedResult<Invoice> {
  /** Sum of Total over every posted invoice matching the filters. */
  sumTotal: number;
}

export interface CreateInvoiceRequest {
  type: InvoiceType;
  warehouseId: number;
  supplierId: number | null;
  customerName: string | null;
  invoiceDate: string | null;
  notes: string | null;
  discount: number;
  taxRate: number;
  lines: { productId: number; quantity: number; unitPrice: number }[];
}

export interface WarehouseStock {
  productId: number;
  quantity: number;
}

export interface Report {
  year: number;
  month: number | null;
  warehouseId: number | null;
  years: number[];
  totals: {
    salesCount: number;
    salesTotal: number;
    salesNet: number;
    taxCollected: number;
    costOfSales: number;
    grossProfit: number;
    purchaseCount: number;
    purchasesTotal: number;
    unitsIn: number;
    unitsOut: number;
    unitsAdjusted: number;
    cancelledCount: number;
    stockValue: number;
    lowStockCount: number;
  };
  /** Month 1-12 for a year report, day of month for a month report. */
  periods: { period: number; sales: number; purchases: number; profit: number }[];
  topProducts: { productId: number; sku: string; name: string; quantitySold: number; revenue: number; profit: number }[];
  warehouses: { warehouseId: number; name: string; salesCount: number; sales: number; purchases: number; units: number; stockValue: number }[];
  categories: { name: string; quantitySold: number; revenue: number }[];
  suppliers: { supplierId: number | null; name: string; count: number; total: number }[];
  stock: { productId: number; sku: string; name: string; category: string; quantity: number; reorderLevel: number; costValue: number; saleValue: number }[];
}
