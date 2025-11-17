'use client';

import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import { useCategoriesQuery } from '@/app/hooks/useCategoriesData';
import { useCreateBudgetMutation } from '@/app/hooks/useBudgetsData';

const schema = z
  .object({
    categoryId: z
      .string()
      .min(1, 'Category is required')
      .uuid('Please select a valid category'),
    limitAmount: z
      .string()
      .min(1, 'Limit amount is required')
      .refine(
        (v) => {
          const num = Number(v);
          return !isNaN(num) && isFinite(num) && num > 0;
        },
        'Limit amount must be a positive number greater than 0',
      ),
    periodStart: z
      .union([z.date(), z.null()])
      .refine((val) => val !== null, { message: 'Period start date is required' }),
    periodEnd: z
      .union([z.date(), z.null()])
      .refine((val) => val !== null, { message: 'Period end date is required' }),
    description: z
      .string()
      .max(255, 'Description must be 255 characters or fewer')
      .optional()
      .refine(
        (val) => {
          if (val === undefined || val === '') return true;
          return val.trim().length > 0;
        },
        'Description cannot be empty or only whitespace',
      )
      .or(z.literal('')),
  })
  .refine(
    (vals) => {
      if (!vals.periodStart || !vals.periodEnd) return true;
      return vals.periodEnd > vals.periodStart;
    },
    {
      message: 'Period end date must be after the start date',
      path: ['periodEnd'],
    },
  );

type FormValues = z.infer<typeof schema>;

const defaultValues: FormValues = {
  categoryId: '',
  limitAmount: '',
  periodStart: null as any,
  periodEnd: null as any,
  description: '',
};

export default function NewBudgetPage() {
  const router = useRouter();
  const { data: categories, isLoading: isLoadingCategories } = useCategoriesQuery();
  const createBudget = useCreateBudgetMutation();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const periodStart = watch('periodStart');
  const periodEnd = watch('periodEnd');

  const onSubmit = async (values: FormValues) => {
    try {
      await createBudget.mutateAsync({
        categoryId: values.categoryId,
        limitAmount: Number(values.limitAmount),
        periodStart: values.periodStart!.toISOString(),
        periodEnd: values.periodEnd!.toISOString(),
        description: values.description?.trim() || undefined,
      });
      reset(defaultValues);
      router.push('/budgets');
    } catch {
      // handled by UI alert below
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 3,
        backgroundColor: 'background.paper',
      }}
    >
      <Stack spacing={3}>
        <Box>
          <Typography variant="h5" gutterBottom>
            Create a new budget
          </Typography>
          <Typography color="text.secondary">
            Set a spending limit for a category within a date range.
          </Typography>
        </Box>

        {createBudget.isError && (
          <Alert severity="error">Failed to create budget. Please try again.</Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                md: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 3,
            }}
          >
            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => {
                // Only show expense categories for budgets
                const expenseCategories = categories?.filter(
                  (category) => category.type === 'expense',
                ) || [];

                return (
                  <TextField
                    {...field}
                    select
                    label="Category"
                    fullWidth
                    error={Boolean(errors.categoryId)}
                    helperText={
                      errors.categoryId?.message ??
                      (isLoadingCategories
                        ? 'Loading categories...'
                        : expenseCategories.length === 0
                          ? 'No expense categories available'
                          : undefined)
                    }
                  >
                    <MenuItem value="" disabled>
                      Select category
                    </MenuItem>
                    {expenseCategories.map((category) => (
                      <MenuItem key={category.uuid} value={category.uuid}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              }}
            />

            <Controller
              name="limitAmount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Limit amount"
                  fullWidth
                  inputProps={{ min: 0, step: '0.01' }}
                  error={Boolean(errors.limitAmount)}
                  helperText={errors.limitAmount?.message}
                />
              )}
            />

            <Controller
              name="periodStart"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Period start"
                  value={field.value}
                  onChange={(date) => field.onChange(date ?? null)}
                  maxDate={periodEnd ? new Date(periodEnd.getTime() - 86400000) : undefined}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.periodStart),
                      helperText: errors.periodStart?.message,
                    },
                  }}
                />
              )}
            />

            <Controller
              name="periodEnd"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Period end"
                  value={field.value}
                  onChange={(date) => field.onChange(date ?? null)}
                  minDate={
                    periodStart
                      ? new Date(periodStart.getTime() + 86400000)
                      : undefined
                  }
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.periodEnd),
                      helperText: errors.periodEnd?.message,
                    },
                  }}
                />
              )}
            />

            <Box sx={{ gridColumn: { xs: 'span 1', md: '1 / -1' } }}>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    fullWidth
                    multiline
                    minRows={3}
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message ?? 'Optional'}
                  />
                )}
              />
            </Box>
          </Box>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mt: 4 }}
          >
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting || createBudget.isPending}
            >
              {createBudget.isPending ? 'Saving...' : 'Save budget'}
            </Button>
            <Button
              type="button"
              variant="text"
              onClick={() => reset(defaultValues)}
            >
              Clear form
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  );
}


