'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/lib/catalog';

export default function ProfitCalculator() {
  const [price, setPrice] = useState(150);
  const [cost, setCost] = useState(60);
  const [shippingCost, setShippingCost] = useState(7);
  const [shippingCharged, setShippingCharged] = useState(7);
  const [adSpend, setAdSpend] = useState(300);
  const [orders, setOrders] = useState(20);
  const [returnRate, setReturnRate] = useState(10);

  const r = useMemo(() => {
    const effectiveOrders = orders * (1 - returnRate / 100);
    const marginPerOrder = price + shippingCharged - cost - shippingCost;
    const revenue = effectiveOrders * (price + shippingCharged);
    const costOfGoods = effectiveOrders * (cost + shippingCost);
    const grossProfit = revenue - costOfGoods;
    const netProfit = grossProfit - adSpend;
    const breakEvenOrders = marginPerOrder > 0 ? Math.ceil(adSpend / marginPerOrder) : Infinity;
    const roas = adSpend > 0 ? revenue / adSpend : 0;
    const costPerOrder = orders > 0 ? adSpend / orders : 0;
    return { marginPerOrder, revenue, grossProfit, netProfit, breakEvenOrders, roas, costPerOrder, effectiveOrders };
  }, [price, cost, shippingCost, shippingCharged, adSpend, orders, returnRate]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,360px) minmax(0,1fr)', gap: 28, alignItems: 'start' }}>
      <div className="adm-form" style={{ background: 'var(--card)', border: '1px solid var(--line)', padding: 20, borderRadius: 4 }}>
        <label>
          Prix de vente (DT)
          <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        </label>
        <label>
          Coût de revient du produit (DT)
          <input type="number" value={cost} onChange={(e) => setCost(Number(e.target.value))} />
        </label>
        <label>
          Frais de livraison facturé à la cliente (DT)
          <input type="number" value={shippingCharged} onChange={(e) => setShippingCharged(Number(e.target.value))} />
        </label>
        <label>
          Coût réel de la livraison (DT)
          <input type="number" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value))} />
        </label>
        <label>
          Budget publicitaire (DT)
          <input type="number" value={adSpend} onChange={(e) => setAdSpend(Number(e.target.value))} />
        </label>
        <label>
          Nombre de commandes attendu
          <input type="number" value={orders} onChange={(e) => setOrders(Number(e.target.value))} />
        </label>
        <label>
          Taux de retour estimé (%)
          <input type="number" value={returnRate} onChange={(e) => setReturnRate(Number(e.target.value))} />
        </label>
      </div>

      <div className="adm-cards" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
        <div className="adm-card">
          <b>{fmt(Math.round(r.marginPerOrder))}</b>
          <span>Marge nette par commande livrée</span>
        </div>
        <div className="adm-card">
          <b>{isFinite(r.breakEvenOrders) ? r.breakEvenOrders : '—'}</b>
          <span>Commandes livrées pour couvrir la pub</span>
        </div>
        <div className="adm-card">
          <b>{fmt(Math.round(r.costPerOrder))}</b>
          <span>Coût publicitaire par commande</span>
        </div>
        <div className="adm-card">
          <b>{r.roas.toFixed(2)}×</b>
          <span>ROAS (chiffre d&rsquo;affaires / pub)</span>
        </div>
        <div className="adm-card">
          <b>{fmt(Math.round(r.grossProfit))}</b>
          <span>Marge brute (avant pub)</span>
        </div>
        <div className="adm-card">
          <b style={{ color: r.netProfit >= 0 ? 'inherit' : '#9B2C1F' }}>{fmt(Math.round(r.netProfit))}</b>
          <span>Profit net estimé (après pub)</span>
        </div>
      </div>
    </div>
  );
}
