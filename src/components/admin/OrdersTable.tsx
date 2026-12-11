'use client';

import { useState, useTransition } from 'react';
import { ORDER_STATUSES, type OrderStatus } from '@/lib/db/schema';
import { fmt } from '@/lib/catalog';
import { updateOrderAction } from '@/app/admin/(dashboard)/commandes/actions';

type Order = {
  id: number;
  ref: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  governorate: string;
  city: string;
  address: string;
  paymentMethod: string;
  note: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  paid: boolean;
  internalNotes: string;
  items: { name: string; detail: string; qty: number; lineTotal: number }[];
};

export default function OrdersTable({ orders }: { orders: Order[] }) {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <div className="twrap">
      <table>
        <thead>
          <tr>
            <th>Référence</th>
            <th>Date</th>
            <th>Cliente</th>
            <th>Téléphone</th>
            <th>Statut</th>
            <th>Payée</th>
            <th>Total</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} open={openId === o.id} onToggle={() => setOpenId(openId === o.id ? null : o.id)} />
          ))}
          {!orders.length && (
            <tr>
              <td colSpan={8}>Aucune commande pour l&rsquo;instant.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function OrderRow({ order, open, onToggle }: { order: Order; open: boolean; onToggle: () => void }) {
  const [pending, startTransition] = useTransition();
  const [notes, setNotes] = useState(order.internalNotes);
  const [status, setStatus] = useState(order.status);
  const [paid, setPaid] = useState(order.paid);

  function patch(p: { status?: string; paid?: boolean; internalNotes?: string }) {
    startTransition(() => updateOrderAction(order.id, p));
  }

  return (
    <>
      <tr id={`o${order.id}`}>
        <td>{order.ref}</td>
        <td>{new Date(order.createdAt).toLocaleString('fr-FR')}</td>
        <td>{order.customerName}</td>
        <td>{order.customerPhone}</td>
        <td>
          <select
            value={status}
            disabled={pending}
            onChange={(e) => {
              setStatus(e.target.value);
              patch({ status: e.target.value as OrderStatus });
            }}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </td>
        <td>
          <input
            type="checkbox"
            checked={paid}
            disabled={pending}
            onChange={(e) => {
              setPaid(e.target.checked);
              patch({ paid: e.target.checked });
            }}
          />
        </td>
        <td>{fmt(order.total)}</td>
        <td>
          <button type="button" onClick={onToggle} style={{ border: 0, background: 'none', textDecoration: 'underline' }}>
            {open ? 'Fermer' : 'Détail'}
          </button>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={8} style={{ background: 'var(--panel)' }}>
            <div style={{ display: 'grid', gap: 10, padding: '10px 4px', maxWidth: 640 }}>
              <div>
                <b>Adresse :</b> {order.address}, {order.city}, {order.governorate}
              </div>
              <div>
                <b>Paiement :</b> {order.paymentMethod}
              </div>
              {order.note && (
                <div>
                  <b>Mot de la cliente :</b> {order.note}
                </div>
              )}
              <table className="border">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Détail</th>
                    <th>Qté</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it, i) => (
                    <tr key={i}>
                      <td>{it.name}</td>
                      <td>{it.detail}</td>
                      <td>{it.qty}</td>
                      <td>{fmt(it.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <label>
                Notes internes
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => patch({ internalNotes: notes })} />
              </label>
              <a href={`https://wa.me/216${order.customerPhone.replace(/\s/g, '')}`} target="_blank" rel="noopener" style={{ fontSize: 14 }}>
                Écrire à la cliente sur WhatsApp
              </a>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
