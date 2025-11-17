'use client';

import { alpha } from '@mui/material/styles';
import {
  Box,
  Button,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import LogoutIcon from '@mui/icons-material/Logout';

import { useAuthStore } from '@/app/store/authStore';

const NAV_ITEMS = [
  { label: 'Transactions', href: '/transactions' },
  { label: 'Categories', href: '/categories' },
  { label: 'Budgets', href: '/budgets' },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const handleLogout = () => {
    clearAuth();
    router.push('/auth/login');
  };

  return (
    <Box
      component="nav"
      sx={{
        width: 260,
        height: '100vh',
        bgcolor: '#ffffff',
        color: 'text.primary',
        display: 'flex',
        flexDirection: 'column',
        py: 4,
        px: 3,
        borderRight: '1px solid',
        borderColor: 'divider',
        position: 'sticky',
        top: 0,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 4 }}>
        <Image src="/logo.svg" alt="Qashio" width={120} height={32} priority />
      </Box>
      <Divider
        sx={{
          borderColor: 'divider',
          mb: 3,
        }}
      />
      <List sx={{ flexGrow: 1, overflow: 'auto' }}>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          return (
            <ListItem key={item.href} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                component={Link}
                href={item.href}
                sx={({ palette }) => ({
                  borderRadius: 2,
                  color: isActive ? palette.primary.main : palette.text.secondary,
                  fontWeight: isActive ? 600 : 500,
                  bgcolor: isActive
                    ? alpha(palette.primary.main, 0.15)
                    : 'transparent',
                  '&:hover': {
                    bgcolor: alpha(palette.primary.main, 0.15),
                  },
                })}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ mt: 'auto', pt: 2, flexShrink: 0 }}>
        <Divider sx={{ mb: 2 }} />
        {user && (
          <Box sx={{ mb: 2, px: 2 }}>
            <Typography variant="body2" fontWeight={600}>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user.email}
            </Typography>
          </Box>
        )}
        <Button
          fullWidth
          variant="outlined"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{ borderRadius: 2 }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );
}