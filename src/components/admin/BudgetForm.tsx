'use client';

import { useActionState, useEffect, useRef } from 'react';
import { addBudgetEntryAction } from '@/app/admin/(dashboard)/budget/actions';

export default function BudgetForm() {
  const [state, formAction, pending] = useActionState(addBudgetEntryAction, undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state && !state.error) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="adm-form" style={{ background: 'var(--card)', border: '1px solid var(--line)', padding: 18, borderRadius: 4 }}>
      <h3 style={{ fontSize: 16, fontWeight: 400, margin: 0 }}>Ajouter une écriture</h3>
      <label>
        Date
        <input type="date" name="entryDate" defaultValue={new Date().toISOString().slice(0, 10)} required />
      </label>
      <label>
        Type
        <select name="kind" defaultValue="depense">
          <option value="revenu">Revenu</option>
          <option value="depense">Dépense</option>
        </select>
      </label>
      <label>
        Catégorie
        <input name="category" placeholder="Publicité, matières premières…" required />
      </label>
      <label>
        Libellé
        <input name="label" required />
      </label>
      <label>
        Montant (DT)
        <input type="number" name="amount" min={1} required />
      </label>
      <label>
        Note
        <input name="note" />
      </label>
      {state?.error && <p className="adm-err">{state.error}</p>}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? 'Ajout…' : 'Ajouter'}
      </button>
    </form>
  );
}
