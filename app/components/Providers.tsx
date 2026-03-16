'use client';

import React from 'react';
import { ThemeProvider } from '@/app/hooks/useTheme';
import { ToastProvider } from '@/app/hooks/useToast';
import ToastContainer from '@/app/components/ToastContainer';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        {children}
        <ToastContainer />
      </ToastProvider>
    </ThemeProvider>
  );
}
