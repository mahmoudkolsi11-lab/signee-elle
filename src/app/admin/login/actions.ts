'use server';

import { redirect } from 'next/navigation';
import { loginSchema } from '@/lib/validation';
import { verifyAdminCredentials, setSessionCookie } from '@/lib/auth';

export async function loginAction(_prevState: { error?: string } | undefined, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Identifiants invalides.' };
  }
  const user = await verifyAdminCredentials(parsed.data.email, parsed.data.password);
  if (!user) {
    return { error: 'E-mail ou mot de passe incorrect.' };
  }
  await setSessionCookie({ sub: user.id, email: user.email });
  redirect('/admin');
}
