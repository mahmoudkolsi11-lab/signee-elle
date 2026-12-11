import { NextResponse } from 'next/server';
import { db } from '@/lib/db/client';
import { orders, orderItems } from '@/lib/db/schema';
import { orderInputSchema } from '@/lib/validation';
import { priceOrder } from '@/lib/pricing';
import { SHIPPING_FEE } from '@/lib/catalog';
import { orderMessageText, whatsappUrl, mailtoUrl } from '@/lib/messaging';

function makeRef() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return 'SE-' + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + (1000 + Math.floor(Math.random() * 9000));
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalide.' }, { status: 400 });
  }

  const parsed = orderInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Données invalides.' }, { status: 400 });
  }
  const input = parsed.data;

  let priced;
  try {
    priced = priceOrder(input.lines);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Composition invalide.' }, { status: 400 });
  }

  const subtotal = priced.subtotal;
  const shipping = SHIPPING_FEE;
  const total = subtotal + shipping;
  const ref = makeRef();

  const [order] = await db
    .insert(orders)
    .values({
      ref,
      customerName: input.customer.name,
      customerPhone: input.customer.phone,
      governorate: input.customer.governorate,
      city: input.customer.city,
      address: input.customer.address,
      paymentMethod: input.payment,
      note: input.note ?? '',
      subtotal,
      shipping,
      total,
      source: 'site',
    })
    .returning();

  if (priced.priced.length) {
    await db.insert(orderItems).values(
      priced.priced.map((l) => ({
        orderId: order.id,
        name: l.name,
        detail: l.detail,
        unitPrice: l.unitPrice,
        qty: l.qty,
        lineTotal: l.lineTotal,
      }))
    );
  }

  const text = orderMessageText({
    ref,
    lines: priced.priced,
    subtotal,
    shipping,
    total,
    payment: input.payment,
    note: input.note,
    customer: {
      name: input.customer.name,
      phone: input.customer.phone.replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3'),
      address: input.customer.address,
      city: input.customer.city,
      governorate: input.customer.governorate,
    },
  });

  const waNumber = process.env.WHATSAPP_NUMBER ?? '';
  const email = process.env.CONTACT_EMAIL ?? '';

  return NextResponse.json({
    ref,
    subtotal,
    shipping,
    total,
    lines: priced.priced,
    whatsappUrl: whatsappUrl(waNumber, text),
    mailtoUrl: mailtoUrl(email, `Commande ${ref} · Signée Elle`, text),
  });
}
