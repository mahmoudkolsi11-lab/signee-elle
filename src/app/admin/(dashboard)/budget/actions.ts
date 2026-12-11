'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db/client';
import { budgetEntries } from '@/lib/db/schema';
import { budgetEntrySchema } from '@/lib/validation';
import { getSession } from '@/lib/auth';
import { eq } from 'drizzle-orm';

export async function addBudgetEntryAction(_prevState: { error?: string } | undefined, formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Non autorisé.' };

  const parsed = budgetEntrySchema.safeParse({
    entryDate: formData.get('entryDate'),
    kind: formData.get('kind'),
    category: formData.get('category'),
    label: formData.get('label'),
    amount: Number(formData.get('amount')),
    note: formData.get('note') ?? '',
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Données invalides.' };

  await db.insert(budgetEntries).values(parsed.data);
  revalidatePath('/admin/budget');
  return { error: undefined };
}

export async function deleteBudgetEntryAction(id: number) {
  const session = await getSession();
  if (!session) throw new Error('Non autorisé.');
  await db.delete(budgetEntries).where(eq(budgetEntries.id, id));
  revalidatePath('/admin/budget');
}
