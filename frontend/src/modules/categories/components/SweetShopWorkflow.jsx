import { useState } from 'react';
import { Factory, Plus } from 'lucide-react';
import {
  INITIAL_SWEET_INGREDIENTS,
  INITIAL_SWEET_RECIPES,
} from '@/mock-data/categories';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { ReusableTable } from '@/components/tables/ReusableTable';
import { formatINR } from '@/utils/formatters';

export function SweetShopWorkflow({ onAudit }) {
  const [ingredients, setIngredients] = useState(INITIAL_SWEET_INGREDIENTS);
  const [recipes, setRecipes] = useState(INITIAL_SWEET_RECIPES);
  const [batches, setBatches] = useState([]);

  const [selectedRecipeId, setSelectedRecipeId] = useState(INITIAL_SWEET_RECIPES[0].id);
  const [actualYieldKg, setActualYieldKg] = useState(9.5);
  const [wastageKg, setWastageKg] = useState(0.5);

  const selectedRecipe = recipes.find((r) => r.id === selectedRecipeId) || recipes[0];

  const handleConfirmBatch = (e) => {
    e.preventDefault();
    if (!selectedRecipe) return;
    const produced = Math.max(0, Number(actualYieldKg || 0));
    const waste = Math.max(0, Number(wastageKg || 0));

    // Deduct ingredients ONCE
    setIngredients((prev) =>
      prev.map((ing) => {
        const req = selectedRecipe.ingredients.find((x) => x.ingredientId === ing.id);
        if (!req) return ing;
        return { ...ing, stock: Math.max(0, Number((ing.stock - req.qtyPerBatch).toFixed(2))) };
      })
    );

    // Add produced quantity to finished goods
    setRecipes((prev) =>
      prev.map((r) =>
        r.id === selectedRecipe.id
          ? { ...r, finishedStockKg: Number((r.finishedStockKg + produced).toFixed(2)) }
          : r
      )
    );

    const newBatch = {
      id: `SWB-${101 + batches.length}`,
      date: new Date().toISOString().slice(0, 10),
      sweetName: selectedRecipe.sweetName,
      expectedKg: selectedRecipe.expectedYieldKg,
      actualKg: produced,
      wastageKg: waste,
      shelfLife: `${selectedRecipe.shelfLifeDays} days`,
    };
    setBatches((prev) => [newBatch, ...prev]);

    onAudit?.(
      'Sweet Shop',
      `Production batch ${newBatch.id} (${selectedRecipe.sweetName}): deducted ingredients once, added +${produced} kg finished stock.`
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ReusableCard title="Create Production Batch" subtitle="Deducts ingredients once & updates finished goods">
            <form onSubmit={handleConfirmBatch} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700">Select Sweet Recipe</label>
                <select
                  value={selectedRecipeId}
                  onChange={(e) => {
                    const r = recipes.find((x) => x.id === e.target.value);
                    setSelectedRecipeId(e.target.value);
                    if (r) setActualYieldKg(r.expectedYieldKg);
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3"
                >
                  {recipes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.sweetName} (Expected: {r.expectedYieldKg} kg • Shelf life: {r.shelfLifeDays}d)
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                <p className="font-semibold text-navy-900">Recipe Ingredients Required (1 Batch):</p>
                {selectedRecipe.ingredients.map((ing) => (
                  <div key={ing.ingredientId} className="flex justify-between">
                    <span>{ing.name}</span>
                    <span>{ing.qtyPerBatch} kg ({formatINR(ing.qtyPerBatch * ing.unitCost)})</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-navy-950">
                  <span>Total Recipe Cost</span>
                  <span>
                    {formatINR(
                      selectedRecipe.ingredients.reduce((s, i) => s + i.qtyPerBatch * i.unitCost, 0)
                    )}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Actual Yield (kg)</label>
                  <input type="number" step="0.5" min={0} value={actualYieldKg} onChange={(e) => setActualYieldKg(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Wastage (kg)</label>
                  <input type="number" step="0.1" min={0} value={wastageKg} onChange={(e) => setWastageKg(e.target.value)} className="mt-1 h-9 w-full rounded-lg border border-slate-300 px-3" />
                </div>
              </div>

              <ReusableButton type="submit" variant="accent" icon={Factory} className="w-full">
                Confirm Production Batch
              </ReusableButton>
            </form>
          </ReusableCard>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <ReusableCard title="Finished Goods & Festival Demand" padding="none">
            <div className="p-4">
              <ReusableTable
                data={recipes}
                columns={[
                  { key: 'sweetName', header: 'Sweet' },
                  { key: 'finishedStockKg', header: 'Stock (kg)', align: 'right', render: (r) => <span className="font-bold text-teal-700">{r.finishedStockKg} kg</span> },
                  { key: 'festivalDemandKg', header: 'Festival Demand', align: 'right', render: (r) => `${r.festivalDemandKg} kg` },
                  { key: 'suggestedDailyKg', header: 'Suggested Daily', align: 'right', render: (r) => `${r.suggestedDailyKg} kg` },
                ]}
              />
            </div>
          </ReusableCard>

          <ReusableCard title="Ingredient Stock" padding="none">
            <div className="p-4">
              <ReusableTable
                data={ingredients}
                columns={[
                  { key: 'name', header: 'Ingredient' },
                  { key: 'stock', header: 'Available', align: 'right', render: (r) => <span className="font-semibold">{r.stock} {r.unit}</span> },
                  { key: 'unitCost', header: 'Unit Cost', align: 'right', render: (r) => formatINR(r.unitCost) },
                ]}
              />
            </div>
          </ReusableCard>
        </div>
      </div>

      <ReusableCard title="Production Batch Yield & Wastage Log" padding="none">
        <div className="p-4">
          <ReusableTable
            data={batches}
            emptyTitle="No production batches created in this session"
            emptyDescription="Create a production batch above to verify single ingredient deduction."
            columns={[
              { key: 'id', header: 'Batch #' },
              { key: 'date', header: 'Date' },
              { key: 'sweetName', header: 'Sweet' },
              { key: 'expectedKg', header: 'Expected (kg)', align: 'right' },
              { key: 'actualKg', header: 'Actual (kg)', align: 'right' },
              { key: 'wastageKg', header: 'Wastage (kg)', align: 'right' },
              { key: 'shelfLife', header: 'Shelf Life', render: (r) => <StatusBadge tone="info">{r.shelfLife}</StatusBadge> },
            ]}
          />
        </div>
      </ReusableCard>
    </div>
  );
}
