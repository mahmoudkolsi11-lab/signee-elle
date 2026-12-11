'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';

const LINKS = [
  { href: '#composer', label: 'Composer' },
  { href: '#situation', label: 'En situation' },
  { href: '#combos', label: 'Combos' },
  { href: '#accessoires', label: 'Accessoires' },
  { href: '#atelier', label: 'L’atelier' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count, open } = useCart();

  return (
    <header className="top">
      <div className="wrap">
        <div>
          <nav className="nav" aria-label="Sections">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <button className="mbtn" type="button" aria-label="Menu" aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen((v) => !v)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
              <path d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          </button>
        </div>
        <a className="logo" href="#accueil" aria-label="Signée Elle, accueil">
          <picture>
            <source srcSet="/logo/logo-mark-light.svg" media="(prefers-color-scheme: dark)" />
            <img src="/logo/logo-mark.svg" alt="" width={34} height={34} />
          </picture>
          <span>SIGNÉE ELLE</span>
        </a>
        <div className="tr">
          <button className="cartbtn" type="button" onClick={open}>
            Panier <b>({count})</b>
          </button>
        </div>
      </div>
      <nav className="menu" id="menu" aria-label="Menu" hidden={!menuOpen} onClick={() => setMenuOpen(false)}>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
