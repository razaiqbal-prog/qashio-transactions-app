'use client';

import { Container, Box, Paper } from '@mui/material';
import NavBar from './NavBar';
import { ReactNode } from 'react';

interface PageLayoutProps {
  children: ReactNode;
}

export default function PageLayout({ children }: PageLayoutProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <NavBar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          py: 4,
          px: { xs: 2, md: 4 },
        }}
      >
        <Container maxWidth="lg">
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 4 },
              borderRadius: 3,
              border: '1px solid',
              borderColor: 'divider',
              minHeight: 'calc(100vh - 64px)',
              bgcolor: '#fff',
            }}
          >
            {children}
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}