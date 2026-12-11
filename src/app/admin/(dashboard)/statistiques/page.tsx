import { db } from '@/lib/db/client';
import { orders, orderItems } from '@/lib/db/schema';
import { sql } from 'drizzle-orm';
import { fmt } from '@/lib/catalog';
import { ORDER_STATUSES } from '@/lib/db/schema';

export default async function StatistiquesPage() {
  const [byStatus, byItem, byPayment, totals] = await Promise.all([
    db.select({ status: orders.status, n: sql<number>`count(*)::int` }).from(orders).groupBy(orders.status),
    db
      .select({ name: orderItems.name, qty: sql<number>`sum(${orderItems.qty})::int`, revenue: sql<number>`sum(${orderItems.lineTotal})::int` })
      .from(orderItems)
      .groupBy(orderItems.name)
      .orderBy(sql`sum(${orderItems.qty}) desc`)
      .limit(12),
    db.select({ method: orders.paymentMethod, n: sql<number>`count(*)::int`, total: sql<number>`sum(${orders.total})::int` }).from(orders).groupBy(orders.paymentMethod),
    db.select({ n: sql<number>`count(*)::int`, revenue: sql<number>`coalesce(sum(${orders.total}),0)::int` }).from(orders),
  ]);

  const statusMap = Object.fromEntries(byStatus.map((r) => [r.status, r.n]));
  const delivered = statusMap['livree'] ?? 0;
  const returned = statusMap['retournee'] ?? 0;
  const shipped = delivered + returned + (statusMap['expediee'] ?? 0);
  const deliveryRate = shipped ? Math.round((delivered / shipped) * 100) : 0;

  return (
    <>
      <div className="adm-h">
        <h1>Statistiques</h1>
      </div>

      <div className="adm-cards">
        <div className="adm-card">
          <b>{totals[0]?.n ?? 0}</b>
          <span>Commandes au total</span>
        </div>
        <div className="adm-card">
          <b>{fmt(totals[0]?.revenue ?? 0)}</b>
          <span>Chiffre d&rsquo;affaires total</span>
        </div>
        <div className="adm-card">
          <b>{deliveryRate}%</b>
          <span>Taux de livraison réussie</span>
        </div>
        <div className="adm-card">
          <b>{returned}</b>
          <span>Commandes retournées</span>
        </div>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 400, margin: '24px 0 10px' }}>Commandes par statut</h2>
      <div className="twrap">
        <table>
          <thead>
            <tr>
              <th>Statut</th>
              <th>Commandes</th>
            </tr>
          </thead>
          <tbody>
            {ORDER_STATUSES.map((s) => (
              <tr key={s.id}>
                <td>{s.label}</td>
                <td>{statusMap[s.id] ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 400, margin: '24px 0 10px' }}>Produits les plus vendus</h2>
      <div className="twrap">
        <table>
          <thead>
            <tr>
              <th>Article</th>
              <th>Quantité vendue</th>
              <th>Chiffre d&rsquo;affaires</th>
            </tr>
          </thead>
          <tbody>
            {byItem.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>{r.qty}</td>
                <td>{fmt(r.revenue)}</td>
              </tr>
            ))}
            {!byItem.length && (
              <tr>
                <td colSpan={3}>Pas encore de données.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 18, fontWeight: 400, margin: '24px 0 10px' }}>Par mode de paiement</h2>
      <div className="twrap">
        <table>
          <thead>
            <tr>
              <th>Paiement</th>
              <th>Commandes</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {byPayment.map((r) => (
              <tr key={r.method}>
                <td>{r.method}</td>
                <td>{r.n}</td>
                <td>{fmt(r.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
