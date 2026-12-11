// Single source of truth for every product, option, price and combo on the
// storefront. The admin dashboard imports this same file, so the catalogue
// can never drift between the shop and the back office again.

export type Item = {
  id: string;
  group?: string;
  name: string;
  desc: string;
  price: number;
  img: string;
  alone?: boolean;
  parent?: string;
  short?: string;
  perso?: string;
  service?: boolean;
};

export const BASE = { id: 'cabas', name: 'Le cabas', price: 106, img: '/img/v/00000.jpg' };

export const OPTS: Item[] = [
  { id: 'sangles', group: 'Porter', name: 'Sangles porte-tapis', desc: 'Deux sangles écrues à boucles argentées, pour votre tapis ou votre serviette.', price: 19, img: '/img/opt-tapis.jpg' },
  { id: 'telephone', group: 'Ranger', name: 'Poche téléphone', desc: 'Plaquée sur le devant, le téléphone toujours à portée.', price: 13, img: '/img/opt-telephone.jpg' },
  { id: 'poche', group: 'Ranger', name: 'Poche gourde en filet', desc: 'Sur le flanc droit, en filet écru, avec sa petite poche et son élastique.', price: 13, img: '/img/opt-gourde.jpg' },
  { id: 'ordi', group: 'Ranger', name: 'Poche ordinateur', desc: 'Au dos, sur toute la largeur, pour un ordinateur jusqu’à 14 pouces.', price: 22, img: '/img/opt-ordi.jpg' },
  { id: 'raquette', group: 'Ranger', name: 'Housse raquette perforée', desc: 'Au dos : une housse en toile écrue à la forme de la raquette, perforée et passepoilée ton sur ton.', price: 32, img: '/img/opt-raquette.jpg' },
  { id: 'pochette', group: 'Ranger', name: 'Pochette zippée', desc: '22 × 15 cm, dans la même toile. Elle accompagne le sac ou se range à l’intérieur.', price: 19, img: '/img/opt-pochette.jpg', alone: true },
  { id: 'airpods', group: 'Accrocher', name: 'Étui pour AirPods', desc: 'Coque crème sur mousqueton, accrochée à l’anse.', price: 17, img: '/img/opt-airpods.jpg', alone: true },
  { id: 'lunettes', group: 'Accrocher', name: 'Étui à lunettes souple', desc: 'Toile écrue ouverte en haut, boucle en cuir.', price: 19, img: '/img/opt-lunettes.jpg', alone: true },
];

// Bought with us and personalised: they ride in the straps or the bottle pocket.
export const SUBS: Item[] = [
  { id: 'tapis', parent: 'sangles', name: 'Tapis de yoga sauge', short: 'le tapis', perso: 'marqué à vos initiales', desc: 'Tapis roulé vert sauge, à glisser dans les sangles du cabas.', price: 45, img: '/img/opt-tapis.jpg' },
  { id: 'serviette', parent: 'sangles', name: 'Serviette brodée', short: 'la serviette', perso: '', desc: 'Éponge écrue, brodée de l’emblème yoga · padel · Pilates.', price: 30, img: '/img/opt-serviette.jpg' },
  { id: 'gourde', parent: 'poche', name: 'Gourde crème 750 ml', short: 'la gourde', perso: '', desc: 'Gourde isotherme crème, faite pour la poche en filet du cabas.', price: 25, img: '/img/opt-gourde.jpg' },
];

export const ITEMS: Item[] = [...OPTS, ...SUBS];
export const byId: Record<string, Item> = Object.fromEntries(ITEMS.map((o) => [o.id, o]));

export const STYLES = [
  { id: 'broderie', name: 'Broderie', price: 10 },
  { id: 'cuir', name: 'Étiquette cuir', price: 17 },
] as const;

export const FONTS = [
  { id: 'classique', name: 'Classique', ff: "'Cormorant Garamond',Georgia,serif", fw: 600, sz: 74, ls: 2 },
  { id: 'capitales', name: 'Capitales', ff: 'Cinzel,Georgia,serif', fw: 500, sz: 56, ls: 4 },
  { id: 'moderne', name: 'Moderne', ff: 'Jost,Arial,sans-serif', fw: 500, sz: 54, ls: 9 },
  { id: 'script', name: 'Calligraphie', ff: "'Pinyon Script',cursive", fw: 400, sz: 84, ls: 0 },
] as const;

export const THREADS: [string, string, string][] = [
  ['ecru', 'Écru', '#E6DBC6'], ['sable', 'Sable', '#C5AA80'], ['caramel', 'Caramel', '#A46A38'],
  ['terracotta', 'Terracotta', '#AE512D'], ['sauge', 'Sauge', '#74876A'], ['nuit', 'Bleu nuit', '#24324B'],
  ['noir', 'Noir', '#1F1D1B'], ['or', 'Fil doré', '#C39A46'],
];
export const LEATHERS: [string, string, string][] = [
  ['naturel', 'Cuir naturel', '#C69462'], ['cognac', 'Cognac', '#93532A'],
  ['chocolat', 'Chocolat', '#4A2E20'], ['noir', 'Cuir noir', '#221F1C'],
];
export const MARKS: [string, string][] = [['dore', 'Doré'], ['argent', 'Argenté'], ['froid', 'À froid']];

export const TUBE = { id: 'tube', name: 'Tube cadeau', desc: 'Le sac roulé, livré dans un tube sable.', price: 8, img: '/img/opt-tube.jpg' };

export type Combo = { id: string; name: string; desc: string; opts: string[]; img: string; carry?: 'tapis' | 'serviette' };
export const COMBOS: Combo[] = [
  { id: 'essentiel', name: 'L’Essentiel', desc: 'Le cabas nu, pour qui aime l’épure.', opts: [], img: '/img/v/00000.jpg' },
  { id: 'pilates', name: 'Studio Pilates', desc: 'Le tapis sanglé devant, la gourde sur le flanc.', carry: 'tapis', opts: ['sangles', 'tapis', 'poche', 'gourde'], img: '/img/v/10100.jpg' },
  { id: 'complet', name: 'Le Complet', desc: 'Yoga, padel et Pilates : tout part dans le même sac.', carry: 'serviette', opts: ['sangles', 'serviette', 'telephone', 'poche', 'gourde', 'ordi', 'raquette', 'airpods', 'lunettes'], img: '/img/v/21113.jpg' },
];

// Service lines (initials, shipping) shown in the admin catalogue/stats, not stock-tracked.
export const SERVICES = [
  { id: 'broderie', name: 'Initiales en broderie', price: 10 },
  { id: 'cuir', name: 'Initiales sur étiquette cuir', price: 17 },
  { id: 'tube', name: 'Tube cadeau', price: 8 },
  { id: 'livraison', name: 'Livraison en Tunisie', price: 7 },
];

// Every stock-trackable product, for the admin's Produits & stock page.
export const PRODUCTS = [BASE, ...OPTS, ...SUBS].map((p) => ({ id: p.id, name: p.name, price: p.price }));

export const SHIPPING_FEE = 7;
export const GOVERNORATES = [
  'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan', 'Kasserine', 'Kébili',
  'Le Kef', 'Mahdia', 'La Manouba', 'Médenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana',
  'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan',
];

export type Initials = { text: string; style: 'broderie' | 'cuir'; font: string; color: string; mark: string };
export const DEFAULT_INITIALS: Initials = { text: '', style: 'broderie', font: 'classique', color: 'caramel', mark: 'dore' };

export const styleOf = (id: string) => STYLES.find((s) => s.id === id)!;
export const fontOf = (id: string) => FONTS.find((f) => f.id === id)!;
export const paletteFor = (style: string) => (style === 'cuir' ? LEATHERS : THREADS);
export const colorEntry = (ini: Initials) => {
  const p = paletteFor(ini.style);
  return p.find((c) => c[0] === ini.color) ?? p[0];
};

/** Dotted or spaced rendering of the initials, e.g. "SE" -> "S.E." */
export function lettersOf(text: string, font: string, dots: boolean) {
  return dots && font !== 'script' ? text.split('').join('.') + '.' : text.split('').join(font === 'script' ? '' : ' ');
}

/** The 5-digit key selecting one of the 192 pre-rendered photographs. */
export function keyOf(sel: Set<string>, carry: 'tapis' | 'serviette' = 'tapis') {
  return [
    sel.has('sangles') ? (carry === 'serviette' ? 2 : 1) : 0,
    sel.has('telephone') ? 1 : 0,
    sel.has('poche') ? 1 : 0,
    sel.has('raquette') ? 1 : 0,
    (sel.has('airpods') ? 1 : 0) + (sel.has('lunettes') ? 2 : 0),
  ].join('');
}
export function dosKey(sel: Set<string>) {
  return 'dos-' + (sel.has('ordi') ? 'o' : '') + (sel.has('raquette') ? 'r' : '');
}
export function srcOf(key: string) {
  return key.startsWith('dos') ? `/img/${key}.jpg` : `/img/v/${key}.jpg`;
}

/** Toggling one option on/off, including its dependent sub-choice and carry logic. */
export function applyToggle(sel: Set<string>, id: string, onRemoveSub?: (name: string) => void) {
  const o = byId[id];
  if (sel.has(id)) {
    sel.delete(id);
    for (const x of SUBS) {
      if (x.parent === id && sel.has(x.id)) {
        sel.delete(x.id);
        onRemoveSub?.(x.name + ' retiré' + (x.id === 'serviette' || x.id === 'gourde' ? 'e' : '') + ' aussi.');
      }
    }
  } else {
    sel.add(id);
    if (o.parent && !sel.has(o.parent)) sel.add(o.parent);
  }
  return sel;
}

export function total(sel: Set<string>, ini: Initials, tube: boolean) {
  let n = BASE.price;
  for (const id of sel) n += byId[id].price;
  if (ini.text) n += styleOf(ini.style).price;
  if (tube) n += TUBE.price;
  return n;
}
export function comboPrice(c: Combo) {
  return BASE.price + c.opts.reduce((a, id) => a + byId[id].price, 0);
}
export function matchCombo(sel: Set<string>) {
  return COMBOS.find((c) => c.opts.length === sel.size && c.opts.every((id) => sel.has(id)));
}

// The raw selection behind a cart line, kept alongside its display strings so
// checkout can send the server everything it needs to recompute the price
// itself — the client's own price is shown, never trusted.
export type RawLine =
  | { kind: 'combo'; comboId: string }
  | { kind: 'accessory'; itemId: string }
  | { kind: 'custom'; selected: string[]; carry: 'tapis' | 'serviette'; tube: boolean; initials: Initials };

export type CartLine = { key: string; name: string; detail: string; price: number; img: string; qty: number; raw: RawLine };

export const fmt = (n: number) => `${n} DT`;
