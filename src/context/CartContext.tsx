'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartLine } from '@/lib/catalog';
import { SHIPPING_FEE, fmt } from '@/lib/catalog';
import type { CartLineInput } from '@/lib/validation';

const STORAGE_KEY = 'se-cart-v1';

export type CheckoutView = 'cart' | 'form' | 'done';
export type OrderConfirmation = {
  ref: string;
  subtotal: number;
  shipping: number;
  total: number;
  lines: { name: string; detail: string; unitPrice: number; qty: number; lineTotal: number }[];
  whatsappUrl: string;
  mailtoUrl: string;
  customerFirstName: string;
  payment: string;
  address: string;
};

type Toast = { id: number; message: string };

type CartContextValue = {
  lines: CartLine[];
  addLine: (l: Omit<CartLine, 'qty'>) => void;
  setQty: (key: string, delta: number) => void;
  removeLine: (key: string) => void;
  count: number;
  subtotal: number;
  isOpen: boolean;
  view: CheckoutView;
  open: () => void;
  close: () => void;
  goToCheckout: () => void;
  backToCart: () => void;
  confirmation: OrderConfirmation | null;
  submitting: boolean;
  submitError: string | null;
  submitOrder: (payload: {
    rawLines: CartLineInput[];
    customer: { name: string; phone: string; governorate: string; city: string; address: string };
    payment: string;
    note: string;
  }) => Promise<boolean>;
  finishOrder: () => void;
  toast: Toast | null;
  showToast: (message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<CheckoutView>('cart');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, hydrated]);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2600);
  }, []);

  const addLine = useCallback(
    (l: Omit<CartLine, 'qty'>) => {
      setLines((prev) => {
        const found = prev.find((x) => x.key === l.key);
        if (found) return prev.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x));
        return [...prev, { ...l, qty: 1 }];
      });
      showToast('Dans votre panier : ' + l.name + '.');
    },
    [showToast]
  );

  const setQty = useCallback((key: string, delta: number) => {
    setLines((prev) => {
      const next = prev.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l));
      return next.filter((l) => l.qty > 0);
    });
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);

  const open = useCallback(() => {
    setIsOpen(true);
    setView(confirmation ? 'done' : 'cart');
  }, [confirmation]);
  const close = useCallback(() => setIsOpen(false), []);
  const goToCheckout = useCallback(() => setView('form'), []);
  const backToCart = useCallback(() => setView('cart'), []);

  const submitOrder = useCallback(
    async (payload: {
      rawLines: CartLineInput[];
      customer: { name: string; phone: string; governorate: string; city: string; address: string };
      payment: string;
      note: string;
    }) => {
      setSubmitting(true);
      setSubmitError(null);
      try {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lines: payload.rawLines, customer: payload.customer, payment: payload.payment, note: payload.note }),
        });
        const data = await res.json();
        if (!res.ok) {
          setSubmitError(data.error ?? 'Une erreur est survenue.');
          setSubmitting(false);
          return false;
        }
        setConfirmation({
          ref: data.ref,
          subtotal: data.subtotal,
          shipping: data.shipping,
          total: data.total,
          lines: data.lines,
          whatsappUrl: data.whatsappUrl,
          mailtoUrl: data.mailtoUrl,
          customerFirstName: payload.customer.name.split(' ')[0],
          payment: payload.payment,
          address: `${payload.customer.address}, ${payload.customer.city}`,
        });
        setLines([]);
        setView('done');
        try {
          window.open(data.whatsappUrl, '_blank', 'noopener');
        } catch {
          /* popup blocked: the confirmation buttons still work */
        }
        setSubmitting(false);
        return true;
      } catch {
        setSubmitError('Impossible d’envoyer la commande. Vérifiez votre connexion et réessayez.');
        setSubmitting(false);
        return false;
      }
    },
    []
  );

  const finishOrder = useCallback(() => {
    setConfirmation(null);
    setView('cart');
    setIsOpen(false);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      addLine,
      setQty,
      removeLine,
      count,
      subtotal,
      isOpen,
      view,
      open,
      close,
      goToCheckout,
      backToCart,
      confirmation,
      submitting,
      submitError,
      submitOrder,
      finishOrder,
      toast,
      showToast,
    }),
    [lines, addLine, setQty, removeLine, count, subtotal, isOpen, view, open, close, goToCheckout, backToCart, confirmation, submitting, submitError, submitOrder, finishOrder, toast, showToast]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé à l’intérieur de <CartProvider>.');
  return ctx;
}

export { SHIPPING_FEE, fmt };
