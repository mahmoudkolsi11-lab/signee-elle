'use client';

import { useEffect, useRef } from 'react';
import { paintInitials } from '@/lib/render-engine';
import type { Initials } from '@/lib/catalog';

const HERO_SEL = new Set(['sangles', 'serviette', 'telephone', 'poche', 'ordi', 'raquette', 'airpods', 'lunettes']);
const HERO_INI: Initials = { text: 'SE', style: 'broderie', font: 'classique', color: 'caramel', mark: 'dore' };

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) paintInitials(canvasRef.current, HERO_INI, HERO_SEL, 'serviette');
  }, []);

  return (
    <section className="hero" id="accueil">
      <div className="in">
        <div className="copy">
          <p className="eyebrow">Signée Elle · Le cabas</p>
          <h1>Chaque sac a sa signature.</h1>
          <p>Pour le Pilates, le yoga et le padel. Une toile de coton épaisse, des anses en sangle tissée, et chaque option ajoutée seulement si vous la voulez.</p>
          <p className="from">
            À partir de <b className="price">106 DT</b>
          </p>
          <div className="acts">
            <a className="btn" href="#composer">
              Composer mon sac
            </a>
            <a className="btn ghost" href="#combos">
              Voir les combos
            </a>
          </div>
        </div>
        <figure>
          <div className="hv">
            <img
              src="/img/v/21113.jpg"
              alt="Le cabas Signée Elle complet, brodé à des initiales, photographié en studio : serviette, poche téléphone, étuis, gourde et raquette de padel"
              fetchPriority="high"
            />
            <canvas ref={canvasRef} width={1600} height={1600} aria-hidden="true" />
          </div>
          <figcaption className="hdos">
            <img src="/img/dos-or.jpg" alt="Le dos du même sac : poche ordinateur et housse raquette perforée" loading="lazy" />
            <span>Vue de dos</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
