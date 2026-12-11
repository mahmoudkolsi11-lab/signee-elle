'use client';

import { useState } from 'react';
import { useCart, SHIPPING_FEE, fmt } from '@/context/CartContext';
import { GOVERNORATES } from '@/lib/catalog';
import type { CartLineInput } from '@/lib/validation';

export default function CartDrawer() {
  const cart = useCart();
  const { lines, setQty, removeLine, subtotal, isOpen, view, close, goToCheckout, backToCart } = cart;

  return (
    <>
      <div className="toast" role="status" hidden={!cart.toast}>
        {cart.toast?.message}
      </div>
      <div className="scrim" hidden={!isOpen} onClick={close} />
      <aside className="cart" aria-label="Panier" hidden={!isOpen}>
        <header>
          <h2>{view === 'done' ? 'Commande prête' : view === 'form' ? 'Finaliser' : 'Votre panier'}</h2>
          <button className="x" type="button" aria-label="Fermer le panier" onClick={close}>
            ×
          </button>
        </header>

        {view === 'cart' && (
          <>
            <ul className="clines">
              {lines.length === 0 && <li className="empty">Votre panier est vide.</li>}
              {lines.map((l) => (
                <li className="cl" key={l.key}>
                  <img src={l.img} alt="" />
                  <div>
                    <b>{l.name}</b>
                    <small>{l.detail}</small>
                    <div className="qty">
                      <button type="button" aria-label="Retirer un exemplaire" onClick={() => setQty(l.key, -1)}>
                        −
                      </button>
                      <span>{l.qty}</span>
                      <button type="button" aria-label="Ajouter un exemplaire" onClick={() => setQty(l.key, 1)}>
                        +
                      </button>
                      <button type="button" className="rm" onClick={() => removeLine(l.key)}>
                        Supprimer
                      </button>
                    </div>
                  </div>
                  <span className="price">{fmt(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <footer>
              <div className="tot">
                <span>Sous-total</span>
                <strong className="price">{fmt(subtotal)}</strong>
              </div>
              <p className="ship">Livraison en Tunisie : {SHIPPING_FEE} DT, ajoutée à l&rsquo;étape suivante.</p>
              <button className="btn" type="button" disabled={!lines.length} onClick={goToCheckout}>
                Passer la commande
              </button>
            </footer>
          </>
        )}

        {view === 'form' && <CheckoutForm onBack={backToCart} />}
        {view === 'done' && <ConfirmationView />}
      </aside>
    </>
  );
}

function CheckoutForm({ onBack }: { onBack: () => void }) {
  const { lines, subtotal, submitOrder, submitting, submitError } = useCart();
  const [name, setName] = useState('');
  const [tel, setTel] = useState('');
  const [gov, setGov] = useState('');
  const [ville, setVille] = useState('');
  const [adr, setAdr] = useState('');
  const [pay, setPay] = useState<'Paiement à la livraison' | 'Virement / D17 / Flouci'>('Paiement à la livraison');
  const [note, setNote] = useState('');
  const [localErr, setLocalErr] = useState<string | null>(null);

  const total = subtotal + SHIPPING_FEE;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalErr(null);
    if (name.trim().length < 3) return setLocalErr('Indiquez votre nom et prénom.');
    const telDigits = tel.replace(/[\s.\-()]/g, '').replace(/^(\+|00)216/, '');
    if (!/^[2-9]\d{7}$/.test(telDigits)) return setLocalErr('Indiquez un numéro tunisien à 8 chiffres, par exemple 22 123 456.');
    if (!gov) return setLocalErr('Choisissez votre gouvernorat.');
    if (ville.trim().length < 2) return setLocalErr('Indiquez votre ville ou délégation.');
    if (adr.trim().length < 6) return setLocalErr('Indiquez votre adresse de livraison.');

    const rawLines: CartLineInput[] = lines.map((l) => ({ ...l.raw, qty: l.qty }) as CartLineInput);
    await submitOrder({
      rawLines,
      customer: { name: name.trim(), phone: telDigits, governorate: gov, city: ville.trim(), address: adr.trim() },
      payment: pay,
      note: note.trim(),
    });
  }

  return (
    <form className="co" onSubmit={onSubmit} noValidate>
      <div className="cob">
        <button className="back" type="button" onClick={onBack}>
          ← Retour au panier
        </button>
        <h3>Vos coordonnées</h3>
        <label>
          Nom et prénom
          <input autoComplete="name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Téléphone
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="22 123 456" required maxLength={20} value={tel} onChange={(e) => setTel(e.target.value)} />
        </label>
        <label>
          Gouvernorat
          <select required autoComplete="address-level1" value={gov} onChange={(e) => setGov(e.target.value)}>
            <option value="">Choisir…</option>
            {GOVERNORATES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
        <label>
          Ville ou délégation
          <input autoComplete="address-level2" required maxLength={60} value={ville} onChange={(e) => setVille(e.target.value)} />
        </label>
        <label>
          Adresse de livraison
          <textarea rows={2} required autoComplete="street-address" maxLength={200} placeholder="Rue, numéro, immeuble, repère" value={adr} onChange={(e) => setAdr(e.target.value)} />
        </label>
        <fieldset>
          <legend>Paiement</legend>
          <label className="pay">
            <input type="radio" name="pay" checked={pay === 'Paiement à la livraison'} onChange={() => setPay('Paiement à la livraison')} />
            <span>
              Paiement à la livraison
              <small>Vous réglez à la réception du colis.</small>
            </span>
          </label>
          <label className="pay">
            <input type="radio" name="pay" checked={pay === 'Virement / D17 / Flouci'} onChange={() => setPay('Virement / D17 / Flouci')} />
            <span>
              Virement, D17 ou Flouci
              <small>Nous vous envoyons les coordonnées sur WhatsApp.</small>
            </span>
          </label>
        </fieldset>
        <label>
          Un mot pour l&rsquo;atelier (facultatif)
          <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {(localErr || submitError) && (
          <p className="err" role="alert">
            {localErr || submitError}
          </p>
        )}
      </div>
      <div className="cof">
        <div className="l">
          <span>Sous-total</span>
          <span className="price">{fmt(subtotal)}</span>
        </div>
        <div className="l">
          <span>Livraison</span>
          <span className="price">{fmt(SHIPPING_FEE)}</span>
        </div>
        <div className="l t">
          <span>Total</span>
          <strong className="price">{fmt(total)}</strong>
        </div>
        <button className="btn" type="submit" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Envoi…' : 'Envoyer ma commande sur WhatsApp'}
        </button>
        <p className="note" style={{ marginTop: 10 }}>
          Aucun paiement maintenant : nous confirmons d&rsquo;abord votre commande avec vous.
        </p>
      </div>
    </form>
  );
}

function ConfirmationView() {
  const { confirmation, finishOrder } = useCart();
  if (!confirmation) return null;
  const o = confirmation;
  return (
    <div className="done">
      <div className="cob">
        <p className="ref">Commande {o.ref}</p>
        <h3>Merci {o.customerFirstName}, plus qu&rsquo;une étape.</h3>
        <p className="note" style={{ margin: '0 0 14px' }}>
          Envoyez le message WhatsApp qui vient de s&rsquo;ouvrir : c&rsquo;est lui qui nous transmet votre commande. Si WhatsApp ne s&rsquo;ouvre pas, utilisez l&rsquo;e-mail. Nous vous répondons pour la confirmer.
        </p>
        <a className="btn" href={o.whatsappUrl} target="_blank" rel="noopener">
          Envoyer sur WhatsApp
        </a>
        <a className="btn ghost" href={o.mailtoUrl}>
          Ou l&rsquo;envoyer par e-mail
        </a>
        <ul>
          {o.lines.map((l, i) => (
            <li key={i}>
              {l.qty}× {l.name} · {l.lineTotal} DT
            </li>
          ))}
        </ul>
        <div className="l">
          <span>Livraison</span>
          <span className="price">{fmt(o.shipping)}</span>
        </div>
        <div className="l t">
          <span>Total à régler</span>
          <strong className="price">{fmt(o.total)}</strong>
        </div>
        <p className="note">
          {o.payment} · {o.address}
        </p>
        <button className="btn ghost" type="button" style={{ marginTop: 12 }} onClick={finishOrder}>
          Terminer
        </button>
      </div>
    </div>
  );
}
