import type { Metadata } from 'next';
import './globals.css';

// Loaded as a direct Google Fonts stylesheet, not next/font: the canvas
// engraving engine (src/lib/render-engine.ts) sets ctx.font to the exact
// literal family names below ("Jost", "Cormorant Garamond", "Cinzel",
// "Pinyon Script"), which only works once those names are registered on the
// page by a real @font-face — next/font renames the family internally.
const FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&family=Cormorant+Garamond:wght@500;600;700&family=Cinzel:wght@500;600&family=Pinyon+Script&display=swap';

export const metadata: Metadata = {
  title: 'Signée Elle · Composez votre sac',
  description:
    'Signée Elle : le cabas en toile écrue pour le Pilates, le yoga et le padel. Composez votre sac option par option, brodez vos initiales, commandez en Tunisie avec livraison partout.',
  openGraph: {
    type: 'website',
    locale: 'fr_TN',
    siteName: 'Signée Elle',
    title: 'Signée Elle · Chaque sac a sa signature',
    description: 'Le cabas de sport en toile écrue, composé à votre façon et brodé à vos initiales.',
    images: ['/img/v/00000.jpg'],
  },
  icons: {
    icon:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%231C1915'/%3E%3Ctext x='32' y='43' font-family='Georgia,serif' font-size='30' text-anchor='middle' fill='%23FAF8F4'%3ESE%3C/text%3E%3C/svg%3E",
  },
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
      <body>{children}</body>
    </html>
  );
}
