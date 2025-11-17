'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

import { useAuthStore } from '@/app/store/authStore';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  useEffect(() => {
    const publicRoutes = ['/auth/login', '/auth/signup'];
    const isPublicRoute = publicRoutes.some((route) => pathname?.startsWith(route));

    if (!isAuthenticated && !isPublicRoute) {
      router.push('/auth/login');
    } else if (isAuthenticated && isPublicRoute) {
      router.push('/transactions');
    }
  }, [isAuthenticated, pathname, router]);

  // Don't render children if redirecting
  const publicRoutes = ['/auth/login', '/auth/signup'];
  const isPublicRoute = publicRoutes.some((route) => pathname?.startsWith(route));

  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  if (isAuthenticated && isPublicRoute) {
    return null;
  }

  return <>{children}</>;
}

