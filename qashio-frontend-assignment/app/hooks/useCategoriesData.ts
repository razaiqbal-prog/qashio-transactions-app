import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createCategory, fetchCategories } from '@/app/api/categories';
import { Category } from '@/app/types';

export const useCategoriesQuery = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5,
  });

export const useCreateCategoryMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Pick<Category, 'name' | 'type' | 'description'>) =>
      createCategory(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

