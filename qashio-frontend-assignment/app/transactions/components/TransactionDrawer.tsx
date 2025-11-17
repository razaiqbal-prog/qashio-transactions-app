'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import {
  useDeleteTransactionMutation,
  useTransactionQuery,
} from '@/app/hooks/useTransactionsData';

interface TransactionDrawerProps {
  transactionUuid?: string;
  open: boolean;
  onClose: () => void;
}

const amountFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const formatDateTime = (date?: string) =>
  date ? new Date(date).toLocaleString() : '—';

export function TransactionDrawer({
  transactionUuid,
  open,
  onClose,
}: TransactionDrawerProps) {
  const router = useRouter();
  const { data, isLoading, isError } = useTransactionQuery(transactionUuid);
  const deleteMutation = useDeleteTransactionMutation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  const handleEdit = () => {
    if (transactionUuid) {
      router.push(`/transactions/${transactionUuid}/edit`);
      onClose();
    }
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (transactionUuid && !deleteMutation.isPending) {
      try {
        await deleteMutation.mutateAsync(transactionUuid);
        setDeleteDialogOpen(false);
        // Set snackbar message before closing drawer
        setSnackbarMessage('Transaction deleted successfully');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        // Close drawer after a small delay to ensure snackbar is set
        setTimeout(() => {
          onClose();
        }, 100);
      } catch (error) {
        console.error('Failed to delete transaction:', error);
        setDeleteDialogOpen(false);
        setSnackbarMessage('Failed to delete transaction. Please try again.');
        setSnackbarSeverity('error');
        setSnackbarOpen(true);
      }
    }
  };

  const handleDeleteCancel = () => {
    if (!deleteMutation.isPending) {
      setDeleteDialogOpen(false);
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
    setSnackbarMessage('');
  };

  // Reset snackbar state when drawer closes (but only if it's not showing a message)
  useEffect(() => {
    if (!open && !snackbarOpen) {
      setSnackbarMessage('');
    }
  }, [open, snackbarOpen]);

  // Reset snackbar when transaction UUID changes (but preserve if showing a message)
  useEffect(() => {
    if (!snackbarOpen) {
      setSnackbarMessage('');
    }
  }, [transactionUuid, snackbarOpen]);

  return (
    <>
      <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: 400, p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Transaction details</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider sx={{ my: 2 }} />

        {isLoading && (
          <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
            <CircularProgress />
          </Stack>
        )}

        {isError && (
          <Typography color="error">
            Unable to load transaction details.
          </Typography>
        )}

        {data && (
          <Stack spacing={2}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Amount
              </Typography>
              <Typography variant="h5">
                {amountFormatter.format(Number(data.amount))}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Category
              </Typography>
              <Typography>{data.category?.name ?? '—'}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Type
              </Typography>
              <Typography textTransform="capitalize">{data.type}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Date
              </Typography>
              <Typography>{formatDateTime(data.date)}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Note
              </Typography>
              <Typography whiteSpace="pre-wrap">
                {data.note ?? 'No description provided.'}
              </Typography>
            </Box>

            <Divider />

            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Created at
              </Typography>
              <Typography>{formatDateTime(data.createdAt)}</Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                Last updated
              </Typography>
              <Typography>{formatDateTime(data.updatedAt)}</Typography>
            </Box>

            <Divider />

            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                startIcon={<EditIcon />}
                onClick={handleEdit}
                fullWidth
              >
                Edit
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleDeleteClick}
                disabled={deleteMutation.isPending}
                fullWidth
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </Stack>
          </Stack>
        )}
      </Box>

      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        disableEscapeKeyDown={deleteMutation.isPending}
        slotProps={{
          backdrop: {
            onClick: deleteMutation.isPending ? undefined : handleDeleteCancel,
          },
        }}
      >
        <DialogTitle>Delete Transaction</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this transaction? This action cannot
            be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={handleDeleteCancel}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            startIcon={deleteMutation.isPending ? <CircularProgress size={16} /> : null}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
      </Drawer>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}

