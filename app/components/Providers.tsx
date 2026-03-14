'use client';

import React from 'react';
import { ToastProvider } from '@/app/hooks/useToast';
import ToastContainer from '@/app/components/ToastContainer';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ToastContainer />
    </ToastProvider>
  );
}
