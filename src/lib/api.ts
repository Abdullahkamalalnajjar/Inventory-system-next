import { clearSession, getSession, type Session } from "./auth";
import type {
  Category,
  CreateStockMovementRequest,
  Dashboard,
  PagedResult,
  Product,
  SaveProductRequest,
  StockMovement,
  Supplier,
  Warehouse,
} from "./types";

// Set NEXT_PUBLIC_API_URL to override. `.env.local` (local dev) and `.env.production` (deploys) set it.
const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "https://api-inventory-system.tryasp.net" : "http://localhost:5119");

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getSession()?.token;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (res.status === 401 && token && !path.startsWith("/api/auth/login")) {
    // Token expired or revoked: drop it so the guard sends the user to the login page.
    clearSession();
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? body.title ?? detail;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(res.status, detail);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

const json = (body: unknown) => JSON.stringify(body);

function toQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<Session>("/api/auth/login", { method: "POST", body: json({ email, password }) }),
    me: () => request<Session["user"]>("/api/auth/me"),
  },

  dashboard: () => request<Dashboard>("/api/dashboard"),

  categories: {
    list: () => request<Category[]>("/api/categories"),
    create: (b: Pick<Category, "name" | "description">) =>
      request<Category>("/api/categories", { method: "POST", body: json(b) }),
    update: (id: number, b: Pick<Category, "name" | "description">) =>
      request<Category>(`/api/categories/${id}`, { method: "PUT", body: json(b) }),
    remove: (id: number) => request<void>(`/api/categories/${id}`, { method: "DELETE" }),
  },

  suppliers: {
    list: () => request<Supplier[]>("/api/suppliers"),
    create: (b: Omit<Supplier, "id">) => request<Supplier>("/api/suppliers", { method: "POST", body: json(b) }),
    update: (id: number, b: Omit<Supplier, "id">) =>
      request<Supplier>(`/api/suppliers/${id}`, { method: "PUT", body: json(b) }),
    remove: (id: number) => request<void>(`/api/suppliers/${id}`, { method: "DELETE" }),
  },

  warehouses: {
    list: () => request<Warehouse[]>("/api/warehouses"),
    create: (b: Omit<Warehouse, "id">) => request<Warehouse>("/api/warehouses", { method: "POST", body: json(b) }),
    update: (id: number, b: Omit<Warehouse, "id">) =>
      request<Warehouse>(`/api/warehouses/${id}`, { method: "PUT", body: json(b) }),
    remove: (id: number) => request<void>(`/api/warehouses/${id}`, { method: "DELETE" }),
  },

  products: {
    list: (p: { search?: string; categoryId?: number; lowStockOnly?: boolean; page?: number; pageSize?: number }) =>
      request<PagedResult<Product>>(`/api/products${toQuery(p)}`),
    get: (id: number) => request<Product>(`/api/products/${id}`),
    create: (b: SaveProductRequest) => request<Product>("/api/products", { method: "POST", body: json(b) }),
    update: (id: number, b: SaveProductRequest) =>
      request<Product>(`/api/products/${id}`, { method: "PUT", body: json(b) }),
    remove: (id: number) => request<void>(`/api/products/${id}`, { method: "DELETE" }),
  },

  stockMovements: {
    list: (p: { productId?: number; page?: number; pageSize?: number }) =>
      request<PagedResult<StockMovement>>(`/api/stock-movements${toQuery(p)}`),
    create: (b: CreateStockMovementRequest) =>
      request<StockMovement>("/api/stock-movements", { method: "POST", body: json(b) }),
  },
};
