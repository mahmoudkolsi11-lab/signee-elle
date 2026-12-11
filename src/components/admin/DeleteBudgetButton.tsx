'use client';

import { useTransition } from 'react';
import { deleteBudgetEntryAction } from '@/app/admin/(dashboard)/budget/actions';

export default function DeleteBudgetButton({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm('Supprimer cette écriture ?')) startTransition(() => deleteBudgetEntryAction(id));
      }}
      style={{ border: 0, background: 'none', color: 'var(--mute)', textDecoration: 'underline' }}
    >
      Supprimer
    </button>
  );
}
