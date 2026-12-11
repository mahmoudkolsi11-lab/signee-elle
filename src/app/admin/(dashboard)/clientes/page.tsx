import { db } from '@/lib/db/client';
import { orders } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';
import { fmt } from '@/lib/catalog';

export default async function ClientesPage() {
  const all = await db.select().from(orders).orderBy(desc(orders.createdAt));

  const byPhone = new Map<string, { name: string; phone: string; city: string; count: number; total: number; last: Date }>();
  for (const o of all) {
    const existing = byPhone.get(o.customerPhone);
    if (existing) {
      existing.count += 1;
      existing.total += o.total;
      if (o.createdAt > existing.last) {
        existing.last = o.createdAt;
        existing.name = o.customerName;
        existing.city = o.city;
      }
    } else {
      byPhone.set(o.customerPhone, { name: o.customerName, phone: o.customerPhone, city: o.city, count: 1, total: o.total, last: o.createdAt });
    }
  }
  const clients = [...byPhone.values()].sort((a, b) => b.total - a.total);

  return (
    <>
      <div className="adm-h">
        <h1>Clientes</h1>
      </div>
      <div className="twrap">
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Téléphone</th>
              <th>Ville</th>
              <th>Commandes</th>
              <th>Total dépensé</th>
              <th>Dernière commande</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.phone}>
                <td>{c.name}</td>
                <td>
                  <a href={`https://wa.me/216${c.phone}`} target="_blank" rel="noopener">
                    {c.phone}
                  </a>
                </td>
                <td>{c.city}</td>
                <td>{c.count}</td>
                <td>{fmt(c.total)}</td>
                <td>{c.last.toLocaleDateString('fr-FR')}</td>
              </tr>
            ))}
            {!clients.length && (
              <tr>
                <td colSpan={6}>Aucune cliente pour l&rsquo;instant.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
