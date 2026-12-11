'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';
import { orderStatusSchema } from '@/lib/validation';
import { getSession } from '@/lib/auth';

export async function updateOrderAction(orderId: number, patch: unknown) {
  const session = await getSession();
  if (!session) throw new Error('Non autorisé.');

  const parsed = orderStatusSchema.safeParse(patch);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? 'Données invalides.');

  const values: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.status !== undefined) values.status = parsed.data.status;
  if (parsed.data.paid !== undefined) values.paid = parsed.data.paid;
  if (parsed.data.internalNotes !== undefined) values.internalNotes = parsed.data.internalNotes;

  await db.update(orders).set(values).where(eq(orders.id, orderId));
  revalidatePath('/admin/commandes');
  revalidatePath('/admin');
}
