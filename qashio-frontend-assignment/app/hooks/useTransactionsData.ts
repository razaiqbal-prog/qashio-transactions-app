import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  createTransaction,
  deleteTransaction,
  fetchTransactionById,
  fetchTransactions,
  updateTransaction,
} from '@/app/api/transactions';
import { Transaction, TransactionPayload } from '@/app/types';
import { useTransactionStore } from './useTransactionStore';

export const useTransactionsQuery = () => {
  const filters = useTransactionStore((state) => state.filters);

  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: () => fetchTransactions(filters),
    placeholderData: keepPreviousData,
  });
};

export const useTransactionQuery = (id?: string) =>
  useQuery({
    queryKey: ['transaction', id],
    queryFn: () => fetchTransactionById(id as string),
    enabled: Boolean(id),
  });

export const useCreateTransactionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TransactionPayload) => createTransaction(payload),
    onSuccess: (_data: Transaction) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};

export const useUpdateTransactionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id: uuid, payload }: { id: string; payload: Partial<TransactionPayload> }) =>
      updateTransaction(uuid, payload),
    onSuccess: (data: Transaction) => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', data.uuid] });
    },
  });
};

export const useDeleteTransactionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTransaction(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};

