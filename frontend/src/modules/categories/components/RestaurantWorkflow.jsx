import { useState } from 'react';
import { CheckCircle2, Plus, RotateCw } from 'lucide-react';
import {
  INITIAL_KITCHEN_ORDERS,
  INITIAL_RESTAURANT_MENU,
} from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function RestaurantWorkflow({ onAudit }) {
  const [orders, setOrders] = useState(INITIAL_KITCHEN_ORDERS);
  const [ingredientStock, setIngredientStock] = useState({
    'Paneer (g)': 2000,
    'Butter & Cream (g)': 1000,
    'Tomato Gravy (g)': 3000,
    'Yellow Lentils (g)': 2500,
    'Ghee & Spices (g)': 800,
  });
  const [notice, setNotice] = useState('');

  const handleDeductAndDispatch = (kot) => {
    if (kot.ingredientsDeducted) {
      setNotice(`Duplicate deduction prevented for ${kot.id} — ingredients already deducted once.`);
      setTimeout(() => setNotice(''), 3000);
      return;
    }

    const menu = INITIAL_RESTAURANT_MENU.find((m) => m.id === kot.itemId);
    if (menu) {
      setIngredientStock((prev) => {
        const next = { ...prev };
        menu.ingredients.forEach((ing) => {
          next[ing.name] = Math.max(0, (next[ing.name] || 0) - ing.qty * kot.qty);
        });
        return next;
      });
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === kot.id
          ? { ...o, status: 'Dispatched', ingredientsDeducted: true }
          : o
      )
    );
    onAudit?.('Restaurant', `Dispatched ${kot.id} and deducted ingredients once.`);
  };

  const handleCreateKot = () => {
    const newKot = {
      id: `KOT-${201 + orders.length}`,
      tableOrType: `Table ${orders.length + 3}`,
      itemsSummary: 'Paneer Butter Masala (1)',
      itemId: 'MNU-01',
      qty: 1,
      status: 'Preparing',
      ingredientsDeducted: false,
      substitutionNote: '',
    };
    setOrders((prev) => [newKot, ...prev]);
    onAudit?.('Restaurant', `Created kitchen order ${newKot.id}.`);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ReusableCard title="Menu & Cost per Serving" padding="none">
            <div className="p-4">
              <ReusableTable
                data={INITIAL_RESTAURANT_MENU}
                columns={[
                  { key: 'name', header: 'Dish' },
                  { key: 'price', header: 'Menu Price', align: 'right', render: (r) => formatINR(r.price) },
                  {
                    key: 'cost',
                    header: 'Serving Cost',
                    align: 'right',
                    render: (r) => {
                      const cost = r.ingredients.reduce((s, i) => s + i.qty * i.unitCost, 0);
                      return formatINR(Math.round(cost));
                    },
                  },
                  {
                    key: 'margin',
                    header: 'Est. Margin',
                    align: 'right',
                    render: (r) => {
                      const cost = r.ingredients.reduce((s, i) => s + i.qty * i.unitCost, 0);
                      return <span className="font-semibold text-teal-700">{formatINR(Math.round(r.price - cost))}</span>;
                    },
                  },
                ]}
              />
            </div>
          </ReusableCard>
        </div>

        <div className="lg:col-span-5">
          <ReusableCard title="Kitchen Ingredient Stock" subtitle="Updates exactly once per KOT">
            <ul className="space-y-2 text-xs">
              {Object.entries(ingredientStock).map(([name, qty]) => (
                <li key={name} className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="font-medium text-navy-900">{name}</span>
                  <span className="font-semibold text-teal-700">{qty} g</span>
                </li>
              ))}
            </ul>
          </ReusableCard>
        </div>
      </div>

      <ReusableCard
        title="Kitchen Order Tickets (KOT) & Single-Deduction Guard"
        padding="none"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {notice && <StatusBadge tone="warning">{notice}</StatusBadge>}
            <ReusableButton size="sm" variant="primary" icon={Plus} onClick={handleCreateKot}>
              New KOT
            </ReusableButton>
          </div>
        }
      >
        <div className="p-4">
          <ReusableTable
            data={orders}
            columns={[
              { key: 'id', header: 'KOT #' },
              { key: 'tableOrType', header: 'Table / Type' },
              { key: 'itemsSummary', header: 'Items' },
              {
                key: 'ingredientsDeducted',
                header: 'Ingredient Deduction',
                render: (r) => (
                  <StatusBadge tone={r.ingredientsDeducted ? 'success' : 'neutral'}>
                    {r.ingredientsDeducted ? 'Deducted Once' : 'Not Deducted'}
                  </StatusBadge>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <StatusBadge tone={r.status === 'Completed' ? 'success' : r.status === 'Dispatched' ? 'info' : 'warning'} dot>
                    {r.status}
                  </StatusBadge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div className="inline-flex items-center gap-1">
                    {!r.ingredientsDeducted ? (
                      <ReusableButton size="sm" variant="accent" onClick={() => handleDeductAndDispatch(r)}>
                        Deduct & Dispatch
                      </ReusableButton>
                    ) : (
                      <ReusableButton
                        size="sm"
                        variant="ghost"
                        icon={RotateCw}
                        onClick={() => handleDeductAndDispatch(r)}
                      >
                        Retry Guard
                      </ReusableButton>
                    )}
                    {r.status === 'Dispatched' && (
                      <ReusableButton
                        size="sm"
                        variant="secondary"
                        icon={CheckCircle2}
                        onClick={() =>
                          setOrders((prev) =>
                            prev.map((o) => (o.id === r.id ? { ...o, status: 'Completed' } : o))
                          )
                        }
                      >
                        Complete
                      </ReusableButton>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
