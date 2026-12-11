import { db } from '@/lib/db/client';
import { orders, products } from '@/lib/db/schema';
import { and, desc, gte, ne, sql } from 'drizzle-orm';
import { fmt } from '@/lib/catalog';
import Link from 'next/link';

export default async function DashboardPage() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [[todayRow], [monthRow], [pendingRow], recentOrders, lowStock] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int`, total: sql<number>`coalesce(sum(${orders.total}),0)::int` }).from(orders).where(gte(orders.createdAt, startOfDay)),
    db.select({ total: sql<number>`coalesce(sum(${orders.total}),0)::int` }).from(orders).where(and(gte(orders.createdAt, startOfMonth), ne(orders.status, 'annulee'))),
    db.select({ n: sql<number>`count(*)::int` }).from(orders).where(sql`${orders.status} in ('nouvelle','confirmee','preparation')`),
    db.select().from(orders).orderBy(desc(orders.createdAt)).limit(8),
    db.select().from(products).where(sql`${products.stock} <= 3`),
  ]);

  return (
    <>
      <div className="adm-h">
        <h1>Tableau de bord</h1>
      </div>
      <div className="adm-cards">
        <div className="adm-card">
          <b>{todayRow?.n ?? 0}</b>
          <span>Commandes aujourd&rsquo;hui ({fmt(todayRow?.total ?? 0)})</span>
        </div>
        <div className="adm-card">
          <b>{pendingRow?.n ?? 0}</b>
          <span>À traiter (nouvelle, confirmée, préparation)</span>
        </div>
        <div className="adm-card">
          <b>{fmt(monthRow?.total ?? 0)}</b>
          <span>Chiffre d&rsquo;affaires du mois</span>
        </div>
        <div className="adm-card">
          <b>{lowStock.length}</b>
          <span>Produits en stock faible (≤ 3)</span>
        </div>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 400, marginBottom: 10 }}>Dernières commandes</h2>
      <div className="twrap">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Cliente</th>
              <th>Statut</th>
              <th>Total</th>
              <th>Reçue</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/admin/commandes#o${o.id}`}>{o.ref}</Link>
                </td>
                <td>{o.customerName}</td>
                <td>
                  <span className="badge">{o.status}</span>
                </td>
                <td>{fmt(o.total)}</td>
                <td>{new Date(o.createdAt).toLocaleString('fr-FR')}</td>
              </tr>
            ))}
            {!recentOrders.length && (
              <tr>
                <td colSpan={5}>Aucune commande pour l&rsquo;instant.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {lowStock.length > 0 && (
        <>
          <h2 style={{ fontSize: 18, fontWeight: 400, margin: '24px 0 10px' }}>Stock faible</h2>
          <div className="twrap">
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
