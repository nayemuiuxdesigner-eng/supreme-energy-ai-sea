import { createContext, useContext } from 'react';

export type ToastInput = { tone: 'success' | 'info' | 'warning'; title: string; text?: string };

export const ToastCtx = createContext<(t: ToastInput) => void>(() => {});

export const useToast = () => useContext(ToastCtx);
