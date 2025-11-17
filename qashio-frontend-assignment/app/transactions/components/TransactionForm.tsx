'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import {
  useCreateTransactionMutation,
  useTransactionQuery,
  useUpdateTransactionMutation,
} from '@/app/hooks/useTransactionsData';
import { useCategoriesQuery } from '@/app/hooks/useCategoriesData';
import { TransactionType } from '@/app/types';

const transactionSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((value) => Number(value) > 0, 'Amount must be greater than 0'),
  type: z.enum(['income', 'expense']),
  categoryId: z.string().uuid('Please select a category'),
  date: z.date(),
  note: z
    .string()
    .max(255, 'Note should be 255 characters or fewer')
    .optional()
    .or(z.literal('')),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

const defaultValues: TransactionFormValues = {
  amount: '',
  type: 'expense',
  categoryId: '',
  date: new Date(),
  note: '',
};

interface TransactionFormProps {
  transactionUuid?: string;
}

export function TransactionForm({ transactionUuid }: TransactionFormProps) {
  const router = useRouter();
  const isEditMode = Boolean(transactionUuid);
  const { data: categories, isLoading: isLoadingCategories } =
    useCategoriesQuery();
  const { data: transaction, isLoading: isLoadingTransaction } =
    useTransactionQuery(transactionUuid);
  const createMutation = useCreateTransactionMutation();
  const updateMutation = useUpdateTransactionMutation();
  const [status, setStatus] = useState<'success' | 'error' | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues,
  });

  const selectedType = watch('type');

  // Load transaction data when editing
  useEffect(() => {
    if (transaction && isEditMode) {
      reset({
        amount: String(transaction.amount),
        type: transaction.type,
        categoryId: transaction.category?.uuid || '',
        date: new Date(transaction.date),
        note: transaction.note || '',
      });
    }
  }, [transaction, isEditMode, reset]);

  const onSubmit = async (values: TransactionFormValues) => {
    setStatus(null);
    try {
      if (isEditMode && transactionUuid) {
        await updateMutation.mutateAsync({
          id: transactionUuid,
          payload: {
            amount: Number(values.amount),
            type: values.type,
            categoryId: values.categoryId,
            date: values.date.toISOString(),
            note: values.note?.trim() || undefined,
          },
        });
      } else {
        await createMutation.mutateAsync({
          amount: Number(values.amount),
          type: values.type,
          categoryId: values.categoryId,
          date: values.date.toISOString(),
          note: values.note?.trim() || undefined,
        });
      }
      setStatus('success');
      if (!isEditMode) {
        reset(defaultValues);
      }
      setTimeout(() => {
        router.push('/transactions');
      }, 1000);
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  const isLoading = isLoadingTransaction || isLoadingCategories;
  const isPending = createMutation.isPending || updateMutation.isPending;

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
            {isEditMode ? 'Edit transaction' : 'Create a new transaction'}
          </Typography>
          <Typography color="text.secondary">
            {isEditMode
              ? 'Update the transaction details below.'
              : 'Capture income or expense entries with categories and notes to keep budgets up to date.'}
          </Typography>
        </Box>

        {isLoading && (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 4 }}>
            <CircularProgress />
          </Stack>
        )}

        {status === 'success' && (
          <Alert severity="success">
            Transaction {isEditMode ? 'updated' : 'saved'} successfully!
          </Alert>
        )}
        {status === 'error' && (
          <Alert severity="error">
            Something went wrong. Please try again.
          </Alert>
        )}

        {!isLoading && (
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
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
              name="amount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  type="number"
                  label="Amount"
                  fullWidth
                  inputProps={{ min: 0, step: '0.01' }}
                  error={Boolean(errors.amount)}
                  helperText={errors.amount?.message}
                />
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Type"
                  fullWidth
                  error={Boolean(errors.type)}
                  helperText={errors.type?.message}
                  onChange={(e) => {
                    field.onChange(e);
                    // Reset category when type changes
                    setValue('categoryId', '');
                  }}
                >
                  <MenuItem value="income">Income</MenuItem>
                  <MenuItem value="expense">Expense</MenuItem>
                </TextField>
              )}
            />

            <Controller
              name="categoryId"
              control={control}
              render={({ field }) => {
                // Filter categories based on selected transaction type
                const filteredCategories = categories?.filter(
                  (category) => category.type === selectedType,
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
                        : filteredCategories.length === 0
                          ? `No ${selectedType} categories available`
                          : undefined)
                    }
                    onChange={(e) => {
                      field.onChange(e);
                    }}
                  >
                    <MenuItem value="" disabled>
                      Select category
                    </MenuItem>
                    {filteredCategories.map((category) => (
                      <MenuItem key={category.uuid} value={category.uuid}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </TextField>
                );
              }}
            />

            <Controller
              name="date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Date"
                  value={field.value}
                  onChange={(date) => field.onChange(date ?? new Date())}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: Boolean(errors.date),
                      helperText: errors.date?.message,
                    },
                  }}
                />
              )}
            />

            <Box sx={{ gridColumn: { xs: 'span 1', md: '1 / -1' } }}>
              <Controller
                name="note"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Note"
                    fullWidth
                    multiline
                    minRows={3}
                    error={Boolean(errors.note)}
                    helperText={errors.note?.message ?? 'Optional'}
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
              disabled={isSubmitting || isPending}
            >
              {isPending
                ? isEditMode
                  ? 'Updating...'
                  : 'Saving...'
                : isEditMode
                  ? 'Update transaction'
                  : 'Save transaction'}
            </Button>
            {!isEditMode && (
              <Button
                type="button"
                variant="text"
                onClick={() => reset(defaultValues)}
              >
                Clear form
              </Button>
            )}
            {isEditMode && (
              <Button
                type="button"
                variant="text"
                onClick={() => router.push('/transactions')}
              >
                Cancel
              </Button>
            )}
          </Stack>
        </Box>
        )}
      </Stack>
    </Paper>
  );
}

