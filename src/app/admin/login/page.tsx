'use client';

import { useActionState } from 'react';
import { loginAction } from './actions';

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, undefined);

  return (
    <div className="adm-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100svh' }}>
      <form action={formAction} className="adm-form" style={{ width: 360, background: 'var(--card)', border: '1px solid var(--line)', padding: 32, borderRadius: 6 }}>
        <img src="/logo/logo-mark.svg" alt="" width={56} height={56} style={{ marginBottom: 10 }} />
        <h1 style={{ fontSize: 24, fontWeight: 300, marginBottom: 4 }}>Signée Elle</h1>
        <p style={{ color: 'var(--mute)', fontSize: 14, marginTop: 0, marginBottom: 18 }}>Espace gestion</p>
        <label>
          E-mail
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Mot de passe
          <input type="password" name="password" autoComplete="current-password" required />
        </label>
        {state?.error && <p className="adm-err">{state.error}</p>}
        <button className="btn" type="submit" disabled={pending} style={{ marginTop: 6 }}>
          {pending ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>
    </div>
  );
}
