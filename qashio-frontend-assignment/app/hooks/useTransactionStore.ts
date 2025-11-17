'use client';

import { create } from 'zustand';
import { TransactionListFilters, TransactionType } from '@/app/types';

const initialFilters: TransactionListFilters = {
  page: 0,
  pageSize: 10,
  sortBy: 'date',
  sortOrder: 'desc',
  searchTerm: '',
  type: '',
  categoryId: undefined,
  dateRange: {
    startDate: null,
    endDate: null,
  },
};

interface TransactionState {
  filters: TransactionListFilters;
  setPagination: (page: number, pageSize: number) => void;
  setSort: (field: string, order: 'asc' | 'desc') => void;
  setSearchTerm: (term: string) => void;
  setTypeFilter: (type: TransactionType | '' | undefined) => void;
  setCategoryFilter: (categoryId?: string) => void;
  setDateRange: (startDate: Date | null, endDate: Date | null) => void;
  resetFilters: () => void;
}

export const useTransactionStore = create<TransactionState>((set) => ({
  filters: initialFilters,
  setPagination: (page, pageSize) =>
    set((state) => ({
      filters: {
        ...state.filters,
        page,
        pageSize,
      },
    })),
  setSort: (field, order) =>
    set((state) => ({
      filters: {
        ...state.filters,
        sortBy: field,
        sortOrder: order,
      },
    })),
  setSearchTerm: (term) =>
    set((state) => ({
      filters: {
        ...state.filters,
        searchTerm: term,
        page: 0,
      },
    })),
  setTypeFilter: (type) =>
    set((state) => ({
      filters: {
        ...state.filters,
        type: type ?? '',
        page: 0,
      },
    })),
  setCategoryFilter: (categoryId) =>
    set((state) => ({
      filters: {
        ...state.filters,
        categoryId,
        page: 0,
      },
    })),
  setDateRange: (startDate, endDate) =>
    set((state) => ({
      filters: {
        ...state.filters,
        dateRange: { startDate, endDate },
        page: 0,
      },
    })),
  resetFilters: () => set({ filters: initialFilters }),
}));