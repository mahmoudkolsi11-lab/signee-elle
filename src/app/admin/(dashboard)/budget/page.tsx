import { db } from '@/lib/db/client';
import { budgetEntries, orders } from '@/lib/db/schema';
import { desc, eq, sql } from 'drizzle-orm';
import { fmt } from '@/lib/catalog';
import BudgetForm from '@/components/admin/BudgetForm';
import DeleteBudgetButton from '@/components/admin/DeleteBudgetButton';

export default async function BudgetPage() {
  const [entries, [paidOrders]] = await Promise.all([
    db.select().from(budgetEntries).orderBy(desc(budgetEntries.entryDate), desc(budgetEntries.id)),
    db.select({ total: sql<number>`coalesce(sum(${orders.total}),0)::int` }).from(orders).where(eq(orders.paid, true)),
  ]);

  const manualRevenue = entries.filter((e) => e.kind === 'revenu').reduce((a, e) => a + e.amount, 0);
  const manualExpense = entries.filter((e) => e.kind === 'depense').reduce((a, e) => a + e.amount, 0);
  const orderRevenue = paidOrders?.total ?? 0;
  const balance = orderRevenue + manualRevenue - manualExpense;

  let running = 0;
  const withBalance = [...entries].reverse().map((e) => {
    running += e.kind === 'revenu' ? e.amount : -e.amount;
    return { ...e, running: running + orderRevenue };
  });
  withBalance.reverse();

  return (
    <>
      <div className="adm-h">
        <h1>Gestionnaire / budget</h1>
      </div>
      <div className="adm-cards">
        <div className="adm-card">
          <b>{fmt(orderRevenue)}</b>
          <span>Encaissé (commandes marquées payées)</span>
        </div>
        <div className="adm-card">
          <b>{fmt(manualExpense)}</b>
          <span>Dépenses enregistrées</span>
        </div>
        <div className="adm-card">
          <b>{fmt(balance)}</b>
          <span>Solde</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 320px', gap: 24, alignItems: 'start' }}>
        <div className="twrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Catégorie</th>
                <th>Libellé</th>
                <th>Montant</th>
                <th>Solde</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {withBalance.map((e) => (
                <tr key={e.id}>
                  <td>{e.entryDate}</td>
                  <td>{e.kind === 'revenu' ? 'Revenu' : 'Dépense'}</td>
                  <td>{e.category}</td>
                  <td>{e.label}</td>
                  <td>{e.kind === 'revenu' ? '+' : '-'}{fmt(e.amount)}</td>
                  <td>{fmt(e.running)}</td>
                  <td>
                    <DeleteBudgetButton id={e.id} />
                  </td>
                </tr>
              ))}
              {!entries.length && (
                <tr>
                  <td colSpan={7}>Aucune écriture pour l&rsquo;instant.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <BudgetForm />
      </div>
    </>
  );
}
