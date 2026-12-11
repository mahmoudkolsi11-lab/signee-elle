'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/client';
import { products } from '@/lib/db/schema';
import { productUpdateSchema } from '@/lib/validation';
import { getSession } from '@/lib/auth';

export async function updateProductAction(id: string, patch: unknown) {
  const session = await getSession();
  if (!session) throw new Error('Non autorisé.');

  const parsed = productUpdateSchema.safeParse(patch);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? 'Données invalides.');

  await db.update(products).set({ ...parsed.data, updatedAt: new Date() }).where(eq(products.id, id));
  revalidatePath('/admin/produits');
  revalidatePath('/admin');
}
