import { db } from '@/lib/db/client';
import { products } from '@/lib/db/schema';
import ProductsTable from '@/components/admin/ProductsTable';

export default async function ProduitsPage() {
  const rows = await db.select().from(products).orderBy(products.name);

  return (
    <>
      <div className="adm-h">
        <h1>Produits & stock</h1>
      </div>
      <ProductsTable products={rows.map((p) => ({ id: p.id, name: p.name, price: p.price, cost: p.cost, stock: p.stock }))} />
    </>
  );
}
