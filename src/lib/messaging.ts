import { fmt } from './catalog';
import type { PricedLine } from './pricing';

export type OrderForMessage = {
  ref: string;
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: string;
  note?: string;
  customer: { name: string; phone: string; address: string; city: string; governorate: string };
};

/** Plain-text WhatsApp/e-mail body — no HTML, so no escaping is needed here. */
export function orderMessageText(o: OrderForMessage) {
  const L = o.lines
    .map((l) => `${l.qty}× ${l.name}${l.detail && l.detail !== 'Accessoire vendu seul' ? ' (' + l.detail + ')' : ''} : ${l.lineTotal} DT`)
    .join('\n');
  return `Bonjour Signée Elle, voici ma commande ${o.ref}.

${L}

Sous-total : ${fmt(o.subtotal)}
Livraison : ${fmt(o.shipping)}
Total : ${fmt(o.total)}
Paiement : ${o.payment}

Nom : ${o.customer.name}
Téléphone : ${o.customer.phone}
Adresse : ${o.customer.address}, ${o.customer.city}, ${o.customer.governorate}${o.note ? '\nNote : ' + o.note : ''}

Référence : ${o.ref}`;
}

export function whatsappUrl(number: string, text: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
export function mailtoUrl(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
