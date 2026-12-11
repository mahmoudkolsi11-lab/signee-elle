'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '@/app/admin/logout-action';

const LINKS = [
  { href: '/admin', label: 'Tableau de bord' },
  { href: '/admin/commandes', label: 'Commandes' },
  { href: '/admin/produits', label: 'Produits & stock' },
  { href: '/admin/clientes', label: 'Clientes' },
  { href: '/admin/statistiques', label: 'Statistiques' },
  { href: '/admin/budget', label: 'Gestionnaire' },
  { href: '/admin/calculateur', label: 'Calculateur' },
];

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  return (
    <nav className="adm-nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={pathname === l.href ? 'active' : ''}>
          {l.label}
        </Link>
      ))}
      <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'var(--mute)', whiteSpace: 'nowrap' }}>
        {email}
        <form action={logoutAction}>
          <button type="submit" style={{ border: 0, background: 'none', color: 'var(--ink)', textDecoration: 'underline', padding: 0 }}>
            Se déconnecter
          </button>
        </form>
      </span>
    </nav>
  );
}
