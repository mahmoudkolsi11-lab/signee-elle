'use client';

import { useState, useTransition } from 'react';
import { fmt } from '@/lib/catalog';
import { updateProductAction } from '@/app/admin/(dashboard)/produits/actions';

type Product = { id: string; name: string; price: number; cost: number; stock: number };

export default function ProductsTable({ products }: { products: Product[] }) {
  return (
    <div className="twrap">
      <table>
        <thead>
          <tr>
            <th>Produit</th>
            <th>Prix de vente</th>
            <th>Coût de revient</th>
            <th>Marge</th>
            <th>Stock</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <ProductRow key={p.id} product={p} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProductRow({ product }: { product: Product }) {
  const [price, setPrice] = useState(product.price);
  const [cost, setCost] = useState(product.cost);
  const [stock, setStock] = useState(product.stock);
  const [pending, startTransition] = useTransition();

  const save = (patch: { price?: number; cost?: number; stock?: number }) => startTransition(() => updateProductAction(product.id, patch));

  return (
    <tr>
      <td>{product.name}</td>
      <td>
        <input
          type="number"
          min={0}
          value={price}
          disabled={pending}
          style={{ width: 90 }}
          onChange={(e) => setPrice(Number(e.target.value))}
          onBlur={() => save({ price })}
        />
      </td>
      <td>
        <input
          type="number"
          min={0}
          value={cost}
          disabled={pending}
          style={{ width: 90 }}
          onChange={(e) => setCost(Number(e.target.value))}
          onBlur={() => save({ cost })}
        />
      </td>
      <td>{fmt(price - cost)}</td>
      <td>
        <input
          type="number"
          min={0}
          value={stock}
          disabled={pending}
          style={{ width: 80 }}
          onChange={(e) => setStock(Number(e.target.value))}
          onBlur={() => save({ stock })}
        />
      </td>
    </tr>
  );
}
