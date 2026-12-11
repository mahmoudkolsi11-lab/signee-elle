import { pgTable, serial, text, integer, boolean, timestamp, date } from 'drizzle-orm/pg-core';

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  ref: text('ref').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  governorate: text('governorate').notNull(),
  city: text('city').notNull(),
  address: text('address').notNull(),
  paymentMethod: text('payment_method').notNull(),
  note: text('note').notNull().default(''),
  subtotal: integer('subtotal').notNull(),
  shipping: integer('shipping').notNull(),
  total: integer('total').notNull(),
  status: text('status').notNull().default('nouvelle'),
  paid: boolean('paid').notNull().default(false),
  internalNotes: text('internal_notes').notNull().default(''),
  source: text('source').notNull().default('site'),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  detail: text('detail').notNull().default(''),
  unitPrice: integer('unit_price').notNull(),
  qty: integer('qty').notNull().default(1),
  lineTotal: integer('line_total').notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  price: integer('price').notNull(),
  cost: integer('cost').notNull().default(0),
  stock: integer('stock').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const budgetEntries = pgTable('budget_entries', {
  id: serial('id').primaryKey(),
  entryDate: date('entry_date').notNull().defaultNow(),
  kind: text('kind').notNull(), // 'revenu' | 'depense'
  category: text('category').notNull(),
  label: text('label').notNull(),
  amount: integer('amount').notNull(),
  note: text('note').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type OrderStatus = 'nouvelle' | 'confirmee' | 'preparation' | 'expediee' | 'livree' | 'retournee' | 'annulee';
export const ORDER_STATUSES: { id: OrderStatus; label: string }[] = [
  { id: 'nouvelle', label: 'Nouvelle' },
  { id: 'confirmee', label: 'Confirmée' },
  { id: 'preparation', label: 'En préparation' },
  { id: 'expediee', label: 'Expédiée' },
  { id: 'livree', label: 'Livrée' },
  { id: 'retournee', label: 'Retournée' },
  { id: 'annulee', label: 'Annulée' },
];
