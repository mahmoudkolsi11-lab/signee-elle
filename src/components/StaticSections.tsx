'use client';

import { useEffect, useRef, useState } from 'react';
import { COMBOS, comboPrice, byId, fmt } from '@/lib/catalog';
import { useCart } from '@/context/CartContext';
import { configuratorActions } from './BagConfigurator';

export function SituationSection() {
  return (
    <section className="situ" id="situation">
      <div className="wrap">
        <div className="head">
          <h2>En situation</h2>
          <p>Le même cabas, à la lumière du jour, tel qu&rsquo;il vit entre deux séances.</p>
        </div>
        <div className="sgrid">
          <figure>
            <img src="/img/combo-complet.jpg" alt="Le cabas complet, brodé S.E., posé dans un studio baigné de lumière" loading="lazy" />
            <figcaption>
              <b>Tout pour la semaine</b>Initiales brodées, serviette, téléphone, étuis, gourde et raquette au dos.
            </figcaption>
          </figure>
          <figure>
            <img src="/img/combo-pilates.jpg" alt="Le cabas avec le tapis vert sauge sanglé devant" loading="lazy" />
            <figcaption>
              <b>Le tapis sanglé</b>Deux sangles écrues tiennent le tapis, la gourde attend sur le flanc.
            </figcaption>
          </figure>
          <figure>
            <img src="/img/cabas.jpg" alt="Le cabas nu en toile écrue" loading="lazy" />
            <figcaption>
              <b>L&rsquo;Essentiel</b>La toile et les anses, rien d&rsquo;autre.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function CombosSection() {
  const { addLine } = useCart();
  return (
    <section className="combos" id="combos">
      <div className="wrap">
        <div className="head">
          <h2>Les combos signature</h2>
          <p>Trois compositions prêtes. Prenez-les telles quelles ou personnalisez-les à votre goût.</p>
        </div>
        <div className="cgrid">
          {COMBOS.map((c) => (
            <article className="combo" key={c.id}>
              <img src={c.img} alt={c.name} loading="lazy" />
              <h3>
                {c.name}
                <span className="price">{fmt(comboPrice(c))}</span>
              </h3>
              <p>{c.desc}</p>
              <div className="row">
                <button className="btn ghost" type="button" onClick={() => configuratorActions.applyCombo(c)}>
                  Personnaliser
                </button>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    const items = c.opts.map((id) => byId[id].name);
                    addLine({
                      key: 'combo-' + c.id,
                      name: 'Combo ' + c.name,
                      detail: items.join(' · ') || 'Le cabas seul',
                      price: comboPrice(c),
                      img: c.img,
                      raw: { kind: 'combo', comboId: c.id },
                    });
                  }}
                >
                  Ajouter au panier
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const ACC_IDS = ['tapis', 'serviette', 'gourde', 'airpods', 'lunettes'];

export function AccessoriesSection() {
  const { addLine } = useCart();
  return (
    <section className="acc" id="accessoires">
      <div className="wrap">
        <div className="head">
          <h2>Les accessoires, vendus seuls</h2>
          <p>Le tapis, la serviette et la gourde se vendent aussi à part, comme les étuis.</p>
        </div>
        <div className="agrid">
          {ACC_IDS.map((id) => {
            const o = byId[id];
            return (
              <article className="acard" key={id}>
                <img src={o.img} alt={o.name} loading="lazy" />
                <h3>
                  {o.name}
                  <span className="price">{fmt(o.price)}</span>
                </h3>
                <p>{o.desc}</p>
                <button
                  className="btn ghost"
                  type="button"
                  onClick={() => addLine({ key: 'acc-' + id, name: o.name, detail: 'Accessoire vendu seul', price: o.price, img: o.img, raw: { kind: 'accessory', itemId: id } })}
                >
                  Ajouter au panier
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function AtelierSection() {
  return (
    <section className="atelier" id="atelier">
      <div className="wrap grid">
        <img src="/img/detail-anse.jpg" alt="Gros plan sur l’anse en sangle tissée cousue en croix" loading="lazy" />
        <div>
          <h2>Simple à regarder, solide à porter</h2>
          <p>Chaque cabas est coupé dans une toile de coton épaisse qui garde sa forme sans armature. Les anses sont cousues en croix, là où le sac travaille le plus. Vide, il se roule sur lui-même.</p>
          <dl className="specs">
            <div>
              <dt>Toile</dt>
              <dd>Coton épais, 500 g/m²</dd>
            </div>
            <div>
              <dt>Dimensions</dt>
              <dd>52 × 38 × 18 cm</dd>
            </div>
            <div>
              <dt>Anses</dt>
              <dd>Sangle coton tissée, 22 cm de portée</dd>
            </div>
            <div>
              <dt>Housse raquette</dt>
              <dd>Toile perforée ton sur ton, raquettes jusqu&rsquo;à 45,5 × 26 cm</dd>
            </div>
            <div>
              <dt>Poche ordinateur</dt>
              <dd>Au dos, ordinateurs jusqu&rsquo;à 14 pouces</dd>
            </div>
            <div>
              <dt>Sangles porte-tapis</dt>
              <dd>Sangle écrue, boucles argentées</dd>
            </div>
            <div>
              <dt>Gourde</dt>
              <dd>Poche filet pour 750 ml</dd>
            </div>
            <div>
              <dt>Entretien</dt>
              <dd>Brosse douce, eau froide</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function InfoDialog() {
  const dlgRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('Informations');

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setTitle(detail);
      dlgRef.current?.showModal();
      if (dlgRef.current) dlgRef.current.scrollTop = 0;
    };
    window.addEventListener('se:open-info', handler as EventListener);
    return () => window.removeEventListener('se:open-info', handler as EventListener);
  }, []);

  return (
    <dialog className="info" ref={dlgRef} aria-labelledby="infoT">
      <h2 id="infoT">{title}</h2>
      <h3>Commander</h3>
      <p>Composez votre sac, remplissez le panier, puis envoyez votre commande : elle nous arrive par WhatsApp. Nous la confirmons avec vous avant toute préparation.</p>
      <h3>Livraison</h3>
      <p>Livraison dans toute la Tunisie : 7 DT. Le délai de préparation et de livraison vous est précisé à la confirmation de votre commande.</p>
      <h3>Paiement</h3>
      <p>Au choix : paiement à la livraison, ou virement, D17 ou Flouci (nous vous envoyons les coordonnées sur WhatsApp). Tous les prix sont en dinars tunisiens (DT).</p>
      <h3>Articles personnalisés</h3>
      <p>Un sac brodé ou marqué à vos initiales est confectionné pour vous : il ne peut être repris ni échangé, sauf défaut de fabrication. Dites-le-nous dans les jours qui suivent la réception.</p>
      <h3>Données personnelles</h3>
      <p>Votre nom, téléphone et adresse servent uniquement à préparer et livrer votre commande. Ils ne sont ni vendus ni transmis à des tiers.</p>
      <h3>Mentions légales</h3>
      <p>Site édité par Signée Elle, boutique de cabas de sport. Contact : +40 774 487 734 (WhatsApp) ou mahmoudkolsi11@gmail.com.</p>
      <form method="dialog">
        <button className="btn" style={{ marginTop: 14 }}>
          Fermer
        </button>
      </form>
    </dialog>
  );
}

function openInfo(title: string) {
  window.dispatchEvent(new CustomEvent('se:open-info', { detail: title }));
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <a className="logo" href="#accueil" aria-label="Signée Elle, accueil">
          <picture>
            <source srcSet="/logo/logo-mark-light.svg" media="(prefers-color-scheme: dark)" />
            <img src="/logo/logo-mark.svg" alt="" width={34} height={34} />
          </picture>
          <span>SIGNÉE ELLE</span>
        </a>
        <nav aria-label="Pied de page">
          <a href="#composer">Composer</a>
          <a href="#situation">En situation</a>
          <a href="#combos">Combos</a>
          <a href="#accessoires">Accessoires</a>
          <a href="#atelier">L&rsquo;atelier</a>
        </nav>
        <span>
          Chaque sac a sa signature.
          <small>© 2026 Signée Elle</small>
        </span>
        <div className="links" style={{ flexBasis: '100%' }}>
          <button type="button" onClick={() => openInfo('Livraison, paiement et retours')}>
            Livraison, paiement et retours
          </button>
          <button type="button" onClick={() => openInfo('Mentions légales')}>
            Mentions légales
          </button>
          <a href="https://wa.me/40774487734" target="_blank" rel="noopener">
            Nous écrire sur WhatsApp
          </a>
          <a href="mailto:mahmoudkolsi11@gmail.com">mahmoudkolsi11@gmail.com</a>
        </div>
      </div>
    </footer>
  );
}

export function MobileBar() {
  const { subtotal, lines, open } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = document.getElementById('composer');
    if (!el) return;
    const io = new IntersectionObserver((es) => setVisible(es[0]?.isIntersecting ?? false), { rootMargin: '-120px 0px -30% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!visible || !lines.length) return null;

  return (
    <div className="mbar on">
      <div className="t">
        Votre sac
        <strong className="price">{fmt(subtotal)}</strong>
      </div>
      <button className="btn" type="button" onClick={open}>
        Voir le panier
      </button>
    </div>
  );
}
