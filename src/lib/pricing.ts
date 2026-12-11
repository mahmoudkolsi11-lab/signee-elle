import { BASE, byId, COMBOS, comboPrice, styleOf, lettersOf, total as totalOf, TUBE, DEFAULT_INITIALS } from './catalog';
import type { CartLineInput } from './validation';

export const ACCESSORY_IDS = ['tapis', 'serviette', 'gourde', 'airpods', 'lunettes'];

export type PricedLine = { name: string; detail: string; unitPrice: number; qty: number; lineTotal: number };

/**
 * Recomputes a cart line's price and description entirely from the trusted
 * catalogue — nothing from the client is trusted for the amount charged.
 */
export function priceLine(line: CartLineInput): PricedLine {
  if (line.kind === 'combo') {
    const combo = COMBOS.find((c) => c.id === line.comboId);
    if (!combo) throw new Error('Combo inconnu.');
    const price = comboPrice(combo);
    const items = combo.opts.map((id) => byId[id].name);
    return {
      name: 'Combo ' + combo.name,
      detail: items.join(' · ') || 'Le cabas seul',
      unitPrice: price,
      qty: line.qty,
      lineTotal: price * line.qty,
    };
  }
  if (line.kind === 'accessory') {
    if (!ACCESSORY_IDS.includes(line.itemId)) throw new Error('Accessoire inconnu.');
    const item = byId[line.itemId];
    if (!item) throw new Error('Accessoire inconnu.');
    return {
      name: item.name,
      detail: 'Accessoire vendu seul',
      unitPrice: item.price,
      qty: line.qty,
      lineTotal: item.price * line.qty,
    };
  }
  // custom-configured bag
  const sel = new Set(line.selected.filter((id) => id in byId));
  const ini = line.initials.text
    ? { text: line.initials.text, style: line.initials.style, font: line.initials.font, color: line.initials.color, mark: line.initials.mark }
    : DEFAULT_INITIALS;
  const price = totalOf(sel, ini, line.tube);
  const items = [...sel].map((id) => {
    const o = byId[id];
    return o.perso && ini.text ? o.name + ' marqué à vos initiales' : o.name;
  });
  if (sel.has('sangles') && !sel.has(line.carry)) {
    items.push('Sangles prévues pour ' + (line.carry === 'tapis' ? 'un tapis' : 'une serviette'));
  }
  if (ini.text) {
    items.push(`Initiales ${lettersOf(ini.text, 'classique', true)} · ${styleOf(ini.style).name}`);
  }
  if (line.tube) items.push(TUBE.name);
  const combo = COMBOS.find((c) => c.opts.length === sel.size && c.opts.every((id) => sel.has(id)));
  return {
    name: combo && combo.opts.length ? 'Combo ' + combo.name : items.length ? 'Cabas composé' : BASE.name,
    detail: items.join(' · ') || 'Le cabas seul',
    unitPrice: price,
    qty: line.qty,
    lineTotal: price * line.qty,
  };
}

export function priceOrder(lines: CartLineInput[]) {
  const priced = lines.map(priceLine);
  const subtotal = priced.reduce((a, l) => a + l.lineTotal, 0);
  return { priced, subtotal };
}
