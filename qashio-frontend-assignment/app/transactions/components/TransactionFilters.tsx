'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  MenuItem,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import SearchIcon from '@mui/icons-material/Search';

import { useCategoriesQuery } from '@/app/hooks/useCategoriesData';
import { useTransactionStore } from '@/app/hooks/useTransactionStore';
import { TransactionType } from '@/app/types';

const transactionTypeOptions: { value: TransactionType | ''; label: string }[] =
  [
    { value: '', label: 'All types' },
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expense' },
  ];

export function TransactionFilters() {
  const {
    filters,
    setSearchTerm,
    setTypeFilter,
    setCategoryFilter,
    setDateRange,
    resetFilters,
  } = useTransactionStore();
  const { data: categories } = useCategoriesQuery();
  const [localSearch, setLocalSearch] = useState(filters.searchTerm);
  const [activeDateShortcut, setActiveDateShortcut] = useState<
    'this-month' | 'last-30' | null
  >(null);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchTerm(localSearch);
    }, 300);
    return () => clearTimeout(timeout);
  }, [localSearch, setSearchTerm]);

  useEffect(() => {
    setLocalSearch(filters.searchTerm);
  }, [filters.searchTerm]);

  useEffect(() => {
    if (!filters.dateRange.startDate || !filters.dateRange.endDate) {
      setActiveDateShortcut(null);
    }
  }, [filters.dateRange.startDate, filters.dateRange.endDate]);

  const categoryOptions = useMemo(() => {
    if (!categories?.length) {
      return [];
    }
    return categories.map((category) => ({
      value: category.uuid,
      label: category.name,
    }));
  }, [categories]);

  const clearDateRange = () => {
    setDateRange(null, null);
    setActiveDateShortcut(null);
  };

  const applyDateShortcut = (shortcut: 'this-month' | 'last-30') => {
    // Toggle off if the same shortcut is clicked
    if (activeDateShortcut === shortcut) {
      clearDateRange();
      return;
    }

    const today = new Date();
    if (shortcut === 'this-month') {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0,
        23,
        59,
        59,
      );
      setDateRange(start, end);
    } else {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      setDateRange(start, end);
    }
    setActiveDateShortcut(shortcut);
  };

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        mb: 3,
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'grid', gap: 1.5, mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mr: 1 }}>
            Type:
          </Typography>
          {transactionTypeOptions.map((option) => (
            <Chip
              key={option.label}
              label={option.label}
              color={filters.type === option.value ? 'primary' : 'default'}
              variant={filters.type === option.value ? 'filled' : 'outlined'}
              onClick={() => setTypeFilter(option.value)}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mr: 1 }}>
            Time:
          </Typography>
          <Chip
            label="This month"
            color={activeDateShortcut === 'this-month' ? 'primary' : 'default'}
            variant={activeDateShortcut === 'this-month' ? 'filled' : 'outlined'}
            onClick={() => applyDateShortcut('this-month')}
          />
          <Chip
            label="Last 30 days"
            color={activeDateShortcut === 'last-30' ? 'primary' : 'default'}
            variant={activeDateShortcut === 'last-30' ? 'filled' : 'outlined'}
            onClick={() => applyDateShortcut('last-30')}
          />
          {activeDateShortcut && (
            <Button size="small" onClick={clearDateRange}>
              Clear
            </Button>
          )}
        </Box>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 2,
          alignItems: 'center',
        }}
      >
        <Box>
          <TextField
            fullWidth
            label="Search transactions"
            placeholder="Search by note or category"
            value={localSearch}
            onChange={(event) => setLocalSearch(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <Box>
          <TextField
            select
            fullWidth
            label="Category"
            value={filters.categoryId ?? ''}
            onChange={(event) =>
              setCategoryFilter(event.target.value || undefined)
            }
          >
            <MenuItem value="">All categories</MenuItem>
            {categoryOptions.map((category) => (
              <MenuItem key={category.value} value={category.value}>
                {category.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
        <Box>
          <DatePicker
            label="Start date"
            value={filters.dateRange.startDate}
            onChange={(date) => setDateRange(date, filters.dateRange.endDate)}
            slotProps={{ textField: { fullWidth: true } }}
          />
        </Box>
        <Box>
          <DatePicker
            label="End date"
            value={filters.dateRange.endDate}
            onChange={(date) => setDateRange(filters.dateRange.startDate, date)}
            slotProps={{ textField: { fullWidth: true } }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
            alignItems: 'center',
          }}
        >
          <Button onClick={resetFilters}>Reset filters</Button>
        </Box>
      </Box>
    </Box>
  );
}

