'use client';

import { useMemo } from 'react';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridRenderCellParams,
  GridRowParams,
  GridSortModel,
  GridValidRowModel,
} from '@mui/x-data-grid';
import { Box, Chip, Typography } from '@mui/material';

import { PaginatedTransactionsResponse, Transaction } from '@/app/types';
import { useTransactionStore } from '@/app/hooks/useTransactionStore';

type TransactionRow = Transaction & GridValidRowModel;

interface TransactionsTableProps {
  data?: PaginatedTransactionsResponse;
  isLoading: boolean;
  error?: Error | null;
  onRowClick: (id: string) => void;
}

const amountFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export function TransactionsTable({
  data,
  isLoading,
  error,
  onRowClick,
}: TransactionsTableProps) {
  const { filters, setPagination, setSort } = useTransactionStore();

  const columns: GridColDef<TransactionRow>[] = useMemo(() => {
    return [
      {
        field: 'date',
        headerName: 'Date',
        flex: 1,
        renderCell: (params: GridRenderCellParams<TransactionRow>) =>
          params.row.date
            ? dateFormatter.format(new Date(params.row.date))
            : '—',
      },
      {
        field: 'category',
        headerName: 'Category',
        flex: 1,
        sortable: false,
        renderCell: (params: GridRenderCellParams<TransactionRow>) =>
          params.row.category?.name ?? '—',
      },
      {
        field: 'type',
        headerName: 'Type',
        width: 120,
        renderCell: (params: GridRenderCellParams<TransactionRow>) => {
          const isIncome = params.value === 'income';
          return (
            <Chip
              label={isIncome ? 'Income' : 'Expense'}
              size="small"
              color={isIncome ? 'success' : 'error'}
              variant="outlined"
            />
          );
        },
      },
      {
        field: 'amount',
        headerName: 'Amount',
        flex: 1,
        type: 'number',
        align: 'right',
        headerAlign: 'right',
        renderCell: (params: GridRenderCellParams<TransactionRow>) =>
          amountFormatter.format(Number(params.row.amount ?? 0)),
      },
      {
        field: 'note',
        headerName: 'Note',
        flex: 2,
      },
    ];
  }, []);

  const rows: TransactionRow[] = (data?.data ?? []) as TransactionRow[];

  const handlePaginationChange = (model: GridPaginationModel) => {
    setPagination(model.page, model.pageSize);
  };

  const handleSortModelChange = (model: GridSortModel) => {
    if (!model.length) {
      setSort('date', 'desc');
      return;
    }
    const { field, sort } = model[0];
    setSort(field, (sort ?? 'desc') as 'asc' | 'desc');
  };

  return (
    <Box sx={{ height: 600, width: '100%' }}>
      {error ? (
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Typography variant="h6">Unable to load transactions</Typography>
          <Typography color="text.secondary">{error.message}</Typography>
        </Box>
      ) : (
        <DataGrid<TransactionRow>
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          loading={isLoading}
          rowCount={data?.meta.total ?? 0}
          paginationMode="server"
          sortingMode="server"
          pageSizeOptions={[10, 20, 50]}
          paginationModel={{
            page: filters.page,
            pageSize: filters.pageSize,
          }}
          onPaginationModelChange={handlePaginationChange}
          onSortModelChange={handleSortModelChange}
          onRowClick={(params: GridRowParams<TransactionRow>) =>
            onRowClick(String(params.row.uuid))
          }
          getRowId={(row) => row.uuid}
          sx={{
            '--DataGrid-overlayHeight': '200px',
            border: 'none',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: 'grey.50',
              borderBottom: '1px solid',
              borderColor: 'divider',
            },
            '& .MuiDataGrid-row': {
              cursor: 'pointer',
            },
            '& .MuiDataGrid-row:nth-of-type(odd)': {
              backgroundColor: 'rgba(0,0,0,0.01)',
            },
            '& .MuiDataGrid-cell:focus': {
              outline: 'none',
            },
            '& .MuiDataGrid-columnHeader:focus': {
              outline: 'none',
            },
          }}
          slots={{
            noRowsOverlay: () => (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography color="text.secondary">
                  No transactions found
                </Typography>
              </Box>
            ),
          }}
        />
      )}
    </Box>
  );
}
