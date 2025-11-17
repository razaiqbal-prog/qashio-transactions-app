'use client';

import { Box, Breadcrumbs, Link, Typography } from '@mui/material';
import NextLink from 'next/link';
import { useParams } from 'next/navigation';

import { TransactionForm } from '../../components/TransactionForm';

export default function EditTransactionPage() {
  const params = useParams();
  const transactionUuid = params.uuid as string;

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={NextLink} href="/transactions" underline="hover">
          Transactions
        </Link>
        <Typography color="text.primary">Edit transaction</Typography>
      </Breadcrumbs>
      <Typography variant="h4" component="h1" gutterBottom>
        Edit transaction
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Update the transaction details below.
      </Typography>
      <TransactionForm transactionUuid={transactionUuid} />
    </Box>
  );
}

