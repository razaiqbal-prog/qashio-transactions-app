import { apiFetch } from './client';
import { Budget, BudgetSummary, BudgetPayload } from '@/app/types';

export const fetchBudgets = async (): Promise<Budget[]> => {
  const budgets = await apiFetch<Budget[]>(`/budgets`);
  return budgets.map((b) => ({
    ...b,
    limitAmount: typeof b.limitAmount === 'number' ? b.limitAmount : parseFloat(String(b.limitAmount)),
  }));
};

export const fetchBudgetSummaries = async (): Promise<BudgetSummary[]> => {
  const summaries = await apiFetch<BudgetSummary[]>(`/budgets/summary`);
  return summaries.map((s) => ({
    ...s,
    budget: {
      ...s.budget,
      limitAmount:
        typeof s.budget.limitAmount === 'number'
          ? s.budget.limitAmount
          : parseFloat(String(s.budget.limitAmount)),
    },
    remaining: typeof s.remaining === 'number' ? s.remaining : parseFloat(String(s.remaining)),
    utilization: Number(s.utilization),
  }));
};

export const createBudget = async (payload: BudgetPayload): Promise<Budget> => {
  const budget = await apiFetch<Budget>(`/budgets`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return {
    ...budget,
    limitAmount:
      typeof budget.limitAmount === 'number'
        ? budget.limitAmount
        : parseFloat(String(budget.limitAmount)),
  };
};


