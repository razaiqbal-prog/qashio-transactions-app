'use client';

import NextLink from 'next/link';
import {
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Typography,
  Button,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import AddIcon from '@mui/icons-material/Add';

import { useBudgetsQuery, useBudgetSummariesQuery } from '@/app/hooks/useBudgetsData';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function BudgetsPage() {
  const { data: budgets, isLoading: isLoadingBudgets, error: budgetsError } = useBudgetsQuery();
  const {
    data: summaries,
    isLoading: isLoadingSummaries,
    error: summariesError,
  } = useBudgetSummariesQuery();

  const isLoading = isLoadingBudgets || isLoadingSummaries;
  const error = budgetsError || summariesError;

  return (
    <Box>
      <Box
        sx={{
          background: 'linear-gradient(135deg, rgba(0,99,204,0.08), rgba(0,99,204,0.02))',
          borderRadius: 3,
          p: 3,
          mb: 3,
        }}
      >
        <Breadcrumbs sx={{ mb: 1 }}>
          <Typography color="text.secondary">Dashboard</Typography>
          <Typography color="text.primary">Budgets</Typography>
        </Breadcrumbs>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography variant="h4" component="h1">
              Budgets
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track category limits and utilization over time.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" component={NextLink} href="/transactions">
              View transactions
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} component={NextLink} href="/budgets/new">
              New budget
            </Button>
          </Stack>
        </Stack>
      </Box>

      {isLoading && (
        <Box sx={{ py: 4 }}>
          <LinearProgress />
        </Box>
      )}

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          Unable to load budgets.
        </Typography>
      )}

      {!isLoading && !error && (!budgets || budgets.length === 0) && (
        <Box
          sx={{
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
          }}
        >
          <Typography variant="h6" gutterBottom>
            No budgets found
          </Typography>
          <Typography color="text.secondary">
            Create budgets to track spending against limits by category.
          </Typography>
        </Box>
      )}

      {!isLoading && !error && budgets && budgets.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
          }}
        >
          {budgets.map((budget) => {
            const summary = summaries?.find((s) => s.budget.uuid === budget.uuid);
            const spent = summary
              ? Number(budget.limitAmount) - Number(summary.remaining)
              : undefined;
            const utilization = summary ? Math.min(Math.max(summary.utilization, 0), 1) : 0;
            const over = summary ? summary.remaining <= 0 : false;

            return (
              <Card key={budget.uuid} variant="outlined" sx={{ borderRadius: 2 }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">{budget.category.name}</Typography>
                    <Chip
                      size="small"
                      color={over ? 'error' : utilization >= 0.9 ? 'warning' : 'default'}
                      label={over ? 'Exceeded' : `${Math.round((utilization ?? 0) * 100)}% used`}
                      variant="outlined"
                    />
                  </Stack>

                  <Typography color="text.secondary" sx={{ mb: 1 }}>
                    {new Date(budget.periodStart).toLocaleDateString()} –{' '}
                    {new Date(budget.periodEnd).toLocaleDateString()}
                  </Typography>

                  <Box sx={{ mb: 1.5 }}>
                    <LinearProgress
                      variant="determinate"
                      value={Math.min((utilization ?? 0) * 100, 100)}
                      sx={{
                        height: 8,
                        borderRadius: 999,
                      }}
                    />
                  </Box>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography>
                      {spent !== undefined ? currency.format(spent) : '—'} spent
                    </Typography>
                    <Typography>
                      {currency.format(Number(budget.limitAmount))} limit
                    </Typography>
                  </Stack>
                  {summary && (
                    <Typography color={over ? 'error.main' : 'text.secondary'}>
                      {over
                        ? `${currency.format(Math.abs(Number(summary.remaining)))} over budget`
                        : `${currency.format(Number(summary.remaining))} remaining`}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}


