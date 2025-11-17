import { apiFetch } from './client';
import {
  PaginatedTransactionsResponse,
  Transaction,
  TransactionListFilters,
  TransactionPayload,
} from '@/app/types';

const buildQueryString = (filters: TransactionListFilters) => {
  const params = new URLSearchParams();
  params.set('page', String(filters.page + 1));
  params.set('limit', String(filters.pageSize));
  params.set('sortBy', filters.sortBy);
  params.set('sortOrder', filters.sortOrder);

  if (filters.type) {
    params.set('type', filters.type);
  }

  if (filters.categoryId) {
    params.set('categoryId', filters.categoryId);
  }

  if (filters.searchTerm) {
    params.set('search', filters.searchTerm);
  }

  if (filters.dateRange.startDate) {
    params.set('dateFrom', filters.dateRange.startDate.toISOString());
  }

  if (filters.dateRange.endDate) {
    params.set('dateTo', filters.dateRange.endDate.toISOString());
  }

  return params.toString();
};

const normalizeAmount = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  const parsed = parseFloat(String(value ?? '').replace(/[^0-9.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeTransaction = (transaction: Transaction): Transaction => ({
  ...transaction,
  amount: normalizeAmount(transaction.amount),
});

export const fetchTransactions = async (
  filters: TransactionListFilters,
): Promise<PaginatedTransactionsResponse> => {
  const response = await apiFetch<PaginatedTransactionsResponse>(
    `/transactions?${buildQueryString(filters)}`,
  );

  return {
    ...response,
    data: response.data.map(normalizeTransaction),
  };
};

export const fetchTransactionById = async (
  uuid: string,
): Promise<Transaction> => {
  const transaction = await apiFetch<Transaction>(`/transactions/${uuid}`);
  return normalizeTransaction(transaction);
};

export const createTransaction = async (
  payload: TransactionPayload,
): Promise<Transaction> => {
  const transaction = await apiFetch<Transaction>(`/transactions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeTransaction(transaction);
};

export const updateTransaction = async (
  uuid: string,
  payload: Partial<TransactionPayload>,
): Promise<Transaction> => {
  const transaction = await apiFetch<Transaction>(`/transactions/${uuid}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return normalizeTransaction(transaction);
};

export const deleteTransaction = async (uuid: string): Promise<void> => {
  await apiFetch(`/transactions/${uuid}`, {
    method: 'DELETE',
  });
};

