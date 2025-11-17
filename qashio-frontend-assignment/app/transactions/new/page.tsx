'use client';

import { Box, Breadcrumbs, Link, Typography } from '@mui/material';
import NextLink from 'next/link';

import { TransactionForm } from '../components/TransactionForm';

export default function NewTransactionPage() {
  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={NextLink} href="/transactions" underline="hover">
          Transactions
        </Link>
        <Typography color="text.primary">New transaction</Typography>
      </Breadcrumbs>
      <Typography variant="h4" component="h1" gutterBottom>
        New transaction
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Provide the transaction details below. You can edit entries later from
        the list page.
      </Typography>
      <TransactionForm />
    </Box>
  );
}

