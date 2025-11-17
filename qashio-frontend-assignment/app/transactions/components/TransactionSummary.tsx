'use client';

import { Box, Paper, Typography, Avatar, Stack } from '@mui/material';
import { alpha } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';

import { PaginatedTransactionsResponse } from '@/app/types';

interface TransactionSummaryProps {
  data?: PaginatedTransactionsResponse;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export function TransactionSummary({ data }: TransactionSummaryProps) {
  const totals = (data?.data ?? []).reduce(
    (acc, transaction) => {
      const amount = Number.isFinite(Number(transaction.amount))
        ? Number(transaction.amount)
        : 0;
      if (transaction.type === 'income') {
        acc.income += amount;
      } else {
        acc.expense += amount;
      }
      return acc;
    },
    { income: 0, expense: 0 },
  );

  const net = totals.income - totals.expense;

  const cards = [
    {
      label: 'Income',
      value: currencyFormatter.format(totals.income),
      palette: 'success' as const,
      icon: <TrendingUpIcon />,
    },
    {
      label: 'Expenses',
      value: currencyFormatter.format(totals.expense),
      palette: 'error' as const,
      icon: <TrendingDownIcon />,
    },
    {
      label: 'Net',
      value: currencyFormatter.format(net),
      palette: net >= 0 ? ('success' as const) : ('error' as const),
      icon: <AccountBalanceWalletIcon />,
    },
  ];

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
        gap: 2,
        mb: 3,
      }}
    >
      {cards.map((card) => (
        <Paper
          key={card.label}
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            height: '100%',
            background:
              card.label === 'Net'
                ? 'linear-gradient(135deg, rgba(0,99,204,0.08), rgba(0,99,204,0.02))'
                : 'background.paper',
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              sx={{
                bgcolor: (theme) =>
                  alpha(theme.palette[card.palette].main, 0.1),
                color: (theme) => theme.palette[card.palette].main,
                width: 48,
                height: 48,
              }}
            >
              {card.icon}
            </Avatar>
            <Box>
              <Typography variant="caption" color="text.secondary">
                {card.label}
              </Typography>
              <Typography
                variant="h5"
                sx={{ color: (theme) => theme.palette[card.palette].main }}
              >
                {card.value}
              </Typography>
            </Box>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Based on the current grid results
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}

