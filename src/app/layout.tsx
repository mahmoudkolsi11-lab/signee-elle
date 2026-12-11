import type { Metadata } from 'next';
import './globals.css';
import { SITE_URL } from '@/lib/site';

// Loaded as a direct Google Fonts stylesheet, not next/font: the canvas
// engraving engine (src/lib/render-engine.ts) sets ctx.font to the exact
// literal family names below ("Jost", "Cormorant Garamond", "Cinzel",
// "Pinyon Script"), which only works once those names are registered on the
// page by a real @font-face — next/font renames the family internally.
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Cormorant+Garamond:wght@500;600;700&family=Cinzel:wght@500;600&family=Pinyon+Script&display=swap';

const DESCRIPTION =
  'Signée Elle : le cabas en toile écrue pour le Pilates, le yoga et le padel. Composez votre sac option par option, brodez vos initiales, commandez en Tunisie avec livraison partout.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Signée Elle · Sac de sport personnalisé en Tunisie · Pilates, yoga, padel',
    template: '%s · Signée Elle',
  },
  description: DESCRIPTION,
  applicationName: 'Signée Elle',
  keywords: [
    'Signée Elle',
    'Signee Elle',
    'sac Pilates Tunisie',
    'sac yoga',
    'sac padel',
    'cabas personnalisé',
    'sac brodé initiales',
    'sac de sport femme Tunisie',
  ],
  alternates: { canonical: '/' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
  openGraph: {
    type: 'website',
    url: '/',
    locale: 'fr_TN',
    siteName: 'Signée Elle',
    title: 'Signée Elle · Chaque sac a sa signature',
    description: 'Le cabas de sport en toile écrue, composé à votre façon et brodé à vos initiales.',
    images: [{ url: '/img/v/00000.jpg', alt: 'Cabas Signée Elle en toile écrue' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Signée Elle · Chaque sac a sa signature',
    description: 'Le cabas de sport en toile écrue, composé à votre façon et brodé à vos initiales.',
    images: ['/img/v/00000.jpg'],
  },
  icons: {
    icon: '/logo/logo-mark.svg',
    apple: '/logo/logo-mark-512.png',
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organisation`,
      name: 'Signée Elle',
      alternateName: ['Signee Elle', 'SIGNÉE ELLE'],
      url: SITE_URL,
      logo: `${SITE_URL}/logo/logo-mark-512.png`,
      slogan: 'Chaque sac a sa signature.',
      email: process.env.CONTACT_EMAIL || undefined,
      areaServed: { '@type': 'Country', name: 'Tunisie' },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#site`,
      url: SITE_URL,
      name: 'Signée Elle',
      alternateName: 'Signee Elle',
      inLanguage: 'fr-TN',
      publisher: { '@id': `${SITE_URL}/#organisation` },
    },
    {
      '@type': 'Product',
      name: 'Cabas Signée Elle',
      description: DESCRIPTION,
      image: `${SITE_URL}/img/v/00000.jpg`,
      brand: { '@type': 'Brand', name: 'Signée Elle' },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'TND',
        price: '106',
        availability: 'https://schema.org/InStock',
        url: SITE_URL,
        areaServed: 'TN',
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={FONTS_HREF} rel="stylesheet" />
        <link rel="preload" as="image" href="/img/v/00000.jpg" />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }}
        />
        {children}
      </body>
    </html>
  );
}
