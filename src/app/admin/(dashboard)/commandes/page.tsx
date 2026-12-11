import { db } from '@/lib/db/client';
import { orders, orderItems } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';
import OrdersTable from '@/components/admin/OrdersTable';

export default async function CommandesPage() {
  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const allItems = await db.select().from(orderItems);
  const itemsByOrder = new Map<number, typeof allItems>();
  for (const it of allItems) {
    const arr = itemsByOrder.get(it.orderId) ?? [];
    arr.push(it);
    itemsByOrder.set(it.orderId, arr);
  }

  return (
    <>
      <div className="adm-h">
        <h1>Commandes</h1>
      </div>
      <OrdersTable
        orders={allOrders.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
          items: (itemsByOrder.get(o.id) ?? []).map((it) => ({ name: it.name, detail: it.detail, qty: it.qty, lineTotal: it.lineTotal })),
        }))}
      />
    </>
  );
}
