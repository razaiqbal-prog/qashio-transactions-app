import { apiFetch } from './client';
import { Category } from '@/app/types';

export const fetchCategories = (): Promise<Category[]> =>
  apiFetch<Category[]>('/categories');

export const createCategory = (
  payload: Pick<Category, 'name' | 'type' | 'description'>,
): Promise<Category> =>
  apiFetch<Category>('/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

