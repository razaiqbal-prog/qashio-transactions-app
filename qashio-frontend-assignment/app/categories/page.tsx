'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';

import {
  useCategoriesQuery,
  useCreateCategoryMutation,
} from '@/app/hooks/useCategoriesData';
import { Category, CategoryType } from '@/app/types';

const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters long'),
  type: z.enum(['income', 'expense']),
  description: z
    .string()
    .max(255, 'Description should be 255 characters or fewer')
    .optional()
    .or(z.literal('')),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export default function CategoriesPage() {
  const { data, isLoading } = useCategoriesQuery();
  const createMutation = useCreateCategoryMutation();
  const [openDialog, setOpenDialog] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: '', type: 'expense', description: '' },
  });

  const onSubmit = async (values: CategoryFormValues) => {
    await createMutation.mutateAsync({
      name: values.name.trim(),
      type: values.type,
      description: values.description?.trim() || undefined,
    });
    reset();
    setOpenDialog(false);
  };

type FormatterParams = { value?: Category[keyof Category] | null };

const columns: GridColDef<Category>[] = [
  {
    field: 'name',
    headerName: 'Category',
    flex: 1,
  },
  {
    field: 'type',
    headerName: 'Type',
    flex: 0.8,
    renderCell: (params) => {
      const type = params.row.type as CategoryType;
      return type === 'expense' ? 'Expense' : 'Income';
    },
  },
  {
    field: 'description',
    headerName: 'Description',
    flex: 2,
    renderCell: (params) => params.row.description ?? '—',
    sortable: false,
  },
  {
    field: 'createdAt',
    headerName: 'Created',
    flex: 1,
    renderCell: (params) =>
      params.row.createdAt
        ? new Date(params.row.createdAt as unknown as string).toLocaleDateString()
        : '—',
    sortComparator: (v1, v2) =>
      new Date(v1 as unknown as string).getTime() - new Date(v2 as unknown as string).getTime(),
  },
];

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Categories
          </Typography>
          <Typography color="text.secondary">
            Maintain the labels that power budgets and filtering in transactions.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          New category
        </Button>
      </Stack>

      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <DataGrid
          rows={data ?? []}
          columns={columns}
          loading={isLoading}
          disableRowSelectionOnClick
          autoHeight
          getRowId={(row) => row.uuid}
          sx={{
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: 'grey.50',
            },
          }}
          localeText={{
            noRowsLabel: 'No categories yet. Start by creating one.',
          }}
        />
      </Box>

      <Dialog fullWidth maxWidth="sm" open={openDialog} onClose={() => setOpenDialog(false)}>
        <DialogTitle>Create category</DialogTitle>
        <DialogContent dividers>
          {createMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Unable to create category. Please try again.
            </Alert>
          )}
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={3}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e?.target?.value ?? '')}
                    label="Name"
                    autoFocus
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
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
                    error={Boolean(errors.type)}
                    helperText={errors.type?.message}
                  >
                    <MenuItem value="expense">Expense</MenuItem>
                    <MenuItem value="income">Income</MenuItem>
                  </TextField>
                )}
              />
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    value={field.value ?? ''}
                    onChange={(e) => field.onChange(e?.target?.value ?? '')}
                    label="Description"
                    multiline
                    minRows={3}
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message ?? 'Optional'}
                  />
                )}
              />
            </Stack>
            <DialogActions sx={{ px: 0, py: 2 }}>
              <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                disabled={isSubmitting || createMutation.isPending}
              >
                {createMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </DialogActions>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

