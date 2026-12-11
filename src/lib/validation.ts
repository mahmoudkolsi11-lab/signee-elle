import { z } from 'zod';
import { GOVERNORATES } from './catalog';

// Every price is recomputed server-side from these raw, trusted inputs —
// the client never gets to dictate what anything costs.
export const cartLineSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('combo'),
    comboId: z.string().min(1).max(40),
    qty: z.number().int().min(1).max(20),
  }),
  z.object({
    kind: z.literal('accessory'),
    itemId: z.string().min(1).max(40),
    qty: z.number().int().min(1).max(20),
  }),
  z.object({
    kind: z.literal('custom'),
    selected: z.array(z.string().min(1).max(40)).max(20),
    carry: z.enum(['tapis', 'serviette']),
    tube: z.boolean(),
    initials: z.object({
      text: z.string().max(3).regex(/^[A-ZÀ-ÖØ-Þ]*$/, 'Lettres uniquement').optional().default(''),
      style: z.enum(['broderie', 'cuir']),
      font: z.string().min(1).max(20),
      color: z.string().min(1).max(20),
      mark: z.string().min(1).max(20),
    }),
    qty: z.number().int().min(1).max(20),
  }),
]);

const tnPhone = z
  .string()
  .transform((s) => s.replace(/[\s.\-()]/g, '').replace(/^(\+|00)216/, ''))
  .refine((s) => /^[2-9]\d{7}$/.test(s), 'Numéro tunisien à 8 chiffres attendu, par exemple 22123456.');

export const orderInputSchema = z.object({
  lines: z.array(cartLineSchema).min(1, 'Le panier est vide.').max(40),
  customer: z.object({
    name: z.string().trim().min(3, 'Indiquez votre nom et prénom.').max(80),
    phone: tnPhone,
    governorate: z.enum(GOVERNORATES as [string, ...string[]], { message: 'Choisissez votre gouvernorat.' }),
    city: z.string().trim().min(2, 'Indiquez votre ville ou délégation.').max(60),
    address: z.string().trim().min(6, 'Indiquez votre adresse de livraison.').max(200),
  }),
  payment: z.enum(['Paiement à la livraison', 'Virement / D17 / Flouci']),
  note: z.string().trim().max(300).optional().default(''),
});

export type OrderInput = z.infer<typeof orderInputSchema>;
export type CartLineInput = z.infer<typeof cartLineSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(200),
});

export const orderStatusSchema = z.object({
  status: z.enum(['nouvelle', 'confirmee', 'preparation', 'expediee', 'livree', 'retournee', 'annulee']).optional(),
  paid: z.boolean().optional(),
  internalNotes: z.string().max(2000).optional(),
});

export const productUpdateSchema = z.object({
  cost: z.number().int().min(0).max(100000).optional(),
  stock: z.number().int().min(0).max(100000).optional(),
  price: z.number().int().min(0).max(100000).optional(),
});

export const budgetEntrySchema = z.object({
  entryDate: z.string().min(1),
  kind: z.enum(['revenu', 'depense']),
  category: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(200),
  amount: z.number().int().min(1).max(10_000_000),
  note: z.string().trim().max(300).optional().default(''),
});
