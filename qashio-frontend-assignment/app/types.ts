export type TransactionType = 'income' | 'expense';
export type CategoryType = 'income' | 'expense';

export interface Category {
  id: number;
  uuid: string;
  name: string;
  type: CategoryType;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Transaction {
  id: number;
  uuid: string;
  amount: number;
  type: TransactionType;
  date: string;
  note?: string | null;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionsMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedTransactionsResponse {
  data: Transaction[];
  meta: TransactionsMeta;
}

export interface TransactionListFilters {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  type?: TransactionType | '';
  categoryId?: string;
  searchTerm: string;
  dateRange: {
    startDate: Date | null;
    endDate: Date | null;
  };
}

export interface TransactionPayload {
  amount: number;
  type: TransactionType;
  date: string;
  categoryId: string;
  note?: string;
}

export interface Budget {
  id: number;
  uuid: string;
  limitAmount: number;
  periodStart: string;
  periodEnd: string;
  description?: string | null;
  category: Category;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetSummary {
  budget: Budget;
  remaining: number;
  utilization: number; // 0..1
}

export interface BudgetPayload {
  categoryId: string;
  limitAmount: number;
  periodStart: string; // ISO
  periodEnd: string; // ISO
  description?: string | null;
}

export interface User {
  id: number;
  uuid: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}