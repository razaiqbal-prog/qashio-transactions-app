'use client';

import { useState } from 'react';
import NextLink from 'next/link';
import {
  Box,
  Breadcrumbs,
  Button,
  Stack,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DownloadIcon from '@mui/icons-material/Download';

import { useTransactionsQuery } from '@/app/hooks/useTransactionsData';
import { TransactionDrawer } from './components/TransactionDrawer';
import { TransactionFilters } from './components/TransactionFilters';
import { TransactionSummary } from './components/TransactionSummary';
import { TransactionsTable } from './components/TransactionsTable';

export default function TransactionsPage() {
  const { data, isLoading, error } = useTransactionsQuery();
  const [selectedTransactionUuid, setSelectedTransactionUuid] = useState<
    string | undefined
  >(undefined);

  return (
    <Box>
      <Box
        sx={{
          background:
            'linear-gradient(135deg, rgba(0,99,204,0.08), rgba(0,99,204,0.02))',
          borderRadius: 3,
          p: 3,
          mb: 3,
        }}
      >
        <Breadcrumbs sx={{ mb: 1 }}>
          <Typography color="text.secondary">Dashboard</Typography>
          <Typography color="text.primary">Transactions</Typography>
        </Breadcrumbs>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h4" component="h1">
              Transactions
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitor cash flow, review spending, and keep budgets in check.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => {
                if (!data?.data?.length) return;
                const csvContent = [
                  ['Date', 'Category', 'Type', 'Amount', 'Note'],
                  ...(data.data ?? []).map((transaction) => [
                    new Date(transaction.date).toLocaleDateString(),
                    transaction.category?.name ?? '',
                    transaction.type,
                    transaction.amount.toString(),
                    transaction.note ?? '',
                  ]),
                ]
                  .map((row) => row.join(','))
                  .join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', 'transactions.csv');
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              }}
            >
              Export CSV
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              component={NextLink}
              href="/transactions/new"
            >
              New transaction
            </Button>
          </Stack>
        </Stack>
      </Box>

      <TransactionSummary data={data} />
      <TransactionFilters />
      <TransactionsTable
        data={data}
        isLoading={isLoading}
        error={error as Error | undefined}
        onRowClick={(uuid) => setSelectedTransactionUuid(uuid)}
      />
      <TransactionDrawer
        transactionUuid={selectedTransactionUuid}
        open={Boolean(selectedTransactionUuid)}
        onClose={() => setSelectedTransactionUuid(undefined)}
      />
    </Box>
  );
}