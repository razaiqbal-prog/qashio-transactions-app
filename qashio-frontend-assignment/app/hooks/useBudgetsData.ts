import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createBudget, fetchBudgets, fetchBudgetSummaries } from '@/app/api/budgets';
import { Budget, BudgetPayload } from '@/app/types';

export const useBudgetsQuery = () =>
  useQuery({
    queryKey: ['budgets'],
    queryFn: fetchBudgets,
  });

export const useBudgetSummariesQuery = () =>
  useQuery({
    queryKey: ['budget-summaries'],
    queryFn: fetchBudgetSummaries,
  });

export const useCreateBudgetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: BudgetPayload) => createBudget(payload),
    onSuccess: (_data: Budget) => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budget-summaries'] });
    },
  });
};


