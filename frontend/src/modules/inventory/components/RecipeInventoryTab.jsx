import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChefHat,
  CheckCircle2,
  Plus,
  RotateCcw,
  Utensils,
} from 'lucide-react';
import { StatusBadge } from '@/components/common';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import {
  convertUnitQty,
  getRackPhysicalKg,
  useSmartInventory,
} from '@/app/SmartInventoryContext';
import { formatINR } from '@/utils/formatters';

export function RecipeInventoryTab() {
  const {
    recipes,
    products,
    racks,
    completeRecipeOrder,
    addRecipe,
    resetDemoScenario,
    investigateVariance,
  } = useSmartInventory();

  const [plateCounts, setPlateCounts] = useState({});
  const [orderResult, setOrderResult] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newRecipe, setNewRecipe] = useState({
    dishName: '',
    category: 'Restaurant Main Course',
    servingSize: '1 Plate',
    sellingPrice: 220,
    ingredients: [
      { productId: 'PRD-109', qtyPerServing: 200, unit: 'gram' },
    ],
  });

  const enrichedRecipes = useMemo(
    () =>
      recipes.map((recipe) => {
        let costPerServing = 0;
        let maxPlates = Infinity;

        const ingredientDetails = recipe.ingredients.map((ing) => {
          const prod = products.find((p) => p.id === ing.productId);
          const qtyInProdUnit = convertUnitQty(ing.qtyPerServing, ing.unit, prod?.unit || 'kg');
          const available = Number(prod?.stock || 0);
          const possiblePlates = qtyInProdUnit > 0 ? Math.floor(available / qtyInProdUnit) : 0;
          if (possiblePlates < maxPlates) maxPlates = possiblePlates;
          const ingCost = qtyInProdUnit * Number(prod?.purchaseCost || 0);
          costPerServing += ingCost;

          const linkedRack = racks.find((r) => r.productId === ing.productId && r.isActive);
          const physicalStock = linkedRack ? getRackPhysicalKg(linkedRack) : null;
          const variance =
            physicalStock !== null ? Number((physicalStock - available).toFixed(2)) : null;

          return {
            ...ing,
            productName: prod?.name || ing.productName,
            productUnit: prod?.unit || 'kg',
            available,
            qtyInProdUnit,
            possiblePlates,
            ingCost,
            linkedRack,
            physicalStock,
            variance,
          };
        });

        return {
          ...recipe,
          costPerServing: Math.round(costPerServing),
          maxPlates: maxPlates === Infinity ? 0 : maxPlates,
          ingredientDetails,
        };
      }),
    [recipes, products, racks]
  );

  const handleCompleteOrder = (recipe) => {
    const plates = Number(plateCounts[recipe.id] || 5);
    const res = completeRecipeOrder({
      recipeId: recipe.id,
      plates,
      user: 'Chef / Kitchen KDS',
    });
    setOrderResult({
      dishName: recipe.dishName,
      plates,
      kotId: res.kotId,
      varianceAlerts: res.varianceAlerts || [],
    });
  };

  const handleCreateRecipe = (e) => {
    e.preventDefault();
    const mappedIngredients = newRecipe.ingredients.map((ing) => {
      const prod = products.find((p) => p.id === ing.productId);
      return {
        ...ing,
        productName: prod?.name || 'Ingredient',
        qtyPerServing: Number(ing.qtyPerServing),
      };
    });
    addRecipe({
      ...newRecipe,
      sellingPrice: Number(newRecipe.sellingPrice),
      ingredients: mappedIngredients,
    });
    setCreateOpen(false);
    setNewRecipe({
      dishName: '',
      category: 'Restaurant Main Course',
      servingSize: '1 Plate',
      sellingPrice: 220,
      ingredients: [{ productId: 'PRD-109', qtyPerServing: 200, unit: 'gram' }],
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-card">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <ChefHat className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-navy-900">
              Restaurant Recipe & Ingredient Consumption
            </p>
            <p className="text-xs text-slate-500">
              Ingredients deduct on completed kitchen orders (KOT), then cross-check against Smart Rack physical weights.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ReusableButton
            size="sm"
            variant="secondary"
            icon={RotateCcw}
            onClick={() => {
              resetDemoScenario('paneer-5kg');
              setOrderResult(null);
            }}
          >
            Reset Paneer 5 kg (Test 4)
          </ReusableButton>
          <ReusableButton size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
            Create Recipe
          </ReusableButton>
        </div>
      </div>

      {orderResult && (
        <div
          className={`rounded-xl border p-4 text-xs ${
            orderResult.varianceAlerts.length > 0
              ? 'border-warning-200 bg-warning-50 text-warning-900'
              : 'border-success-200 bg-success-50 text-success-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-semibold text-sm">
              {orderResult.varianceAlerts.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-warning-700" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-success-700" />
              )}
              Kitchen Order {orderResult.kotId} Completed: {orderResult.dishName} × {orderResult.plates} plates
            </p>
            <button type="button" onClick={() => setOrderResult(null)} className="underline">
              Dismiss
            </button>
          </div>
          {orderResult.varianceAlerts.length > 0 ? (
            <ul className="mt-2 list-disc pl-5 space-y-1">
              {orderResult.varianceAlerts.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1">All recipe ingredients deducted and verified.</p>
          )}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {enrichedRecipes.map((recipe) => {
          const platesVal = plateCounts[recipe.id] ?? 5;
          return (
            <ReusableCard
              key={recipe.id}
              title={recipe.dishName}
              subtitle={`${recipe.category} • ${recipe.servingSize} • Selling ${formatINR(recipe.sellingPrice)}`}
              actions={
                <StatusBadge tone="primary">
                  Capacity: {recipe.maxPlates} plates
                </StatusBadge>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div>
                    <p className="text-slate-500">Recipe Cost</p>
                    <p className="font-semibold text-navy-900">{formatINR(recipe.costPerServing)} / plate</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Completed Today</p>
                    <p className="font-semibold text-navy-900">{recipe.platesCompletedToday} plates</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Gross Margin</p>
                    <p className="font-semibold text-success-700">
                      {formatINR(Math.max(0, recipe.sellingPrice - recipe.costPerServing))}
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-xs">
                  {recipe.ingredientDetails.map((ing) => (
                    <div key={ing.productId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                      <div>
                        <p className="font-medium text-navy-900">{ing.productName}</p>
                        <p className="text-[11px] text-slate-500">
                          {ing.qtyPerServing} {ing.unit} / plate ({ing.qtyInProdUnit} {ing.productUnit})
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-navy-900">
                          Exp: {ing.available} {ing.productUnit}
                        </p>
                        {ing.physicalStock !== null && (
                          <div className="flex items-center justify-end gap-1.5">
                            <span className="text-[11px] text-slate-500">
                              Rack: {ing.physicalStock} {ing.productUnit}
                            </span>
                            {Math.abs(ing.variance) > 0.1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  investigateVariance({
                                    rackId: ing.linkedRack.id,
                                    reason: `Recipe variance investigated for ${recipe.dishName}`,
                                    reconcileToPhysical: true,
                                  })
                                }
                                className="text-[11px] font-medium text-warning-700 underline"
                              >
                                Reconcile ({ing.variance} {ing.productUnit})
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 text-xs">
                    <label className="font-medium text-slate-600">Plates Completed:</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={platesVal}
                      onChange={(e) =>
                        setPlateCounts((prev) => ({
                          ...prev,
                          [recipe.id]: Math.max(1, Number(e.target.value)),
                        }))
                      }
                      className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs"
                    />
                  </div>
                  <ReusableButton
                    size="sm"
                    icon={Utensils}
                    onClick={() => handleCompleteOrder(recipe)}
                  >
                    Complete Kitchen Order
                  </ReusableButton>
                </div>
              </div>
            </ReusableCard>
          );
        })}
      </div>

      {/* Create Recipe Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Restaurant Recipe"
        size="lg"
      >
        <form onSubmit={handleCreateRecipe} className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Dish Name</label>
              <input
                required
                value={newRecipe.dishName}
                onChange={(e) => setNewRecipe({ ...newRecipe, dishName: e.target.value })}
                placeholder="e.g. Shahi Paneer"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Selling Price (₹)</label>
              <input
                type="number"
                required
                value={newRecipe.sellingPrice}
                onChange={(e) => setNewRecipe({ ...newRecipe, sellingPrice: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Ingredients per Serving</label>
              <ReusableButton
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  setNewRecipe((prev) => ({
                    ...prev,
                    ingredients: [
                      ...prev.ingredients,
                      { productId: products[0]?.id || 'PRD-101', qtyPerServing: 50, unit: 'gram' },
                    ],
                  }))
                }
              >
                + Add Ingredient
              </ReusableButton>
            </div>
            {newRecipe.ingredients.map((ing, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <select
                  value={ing.productId}
                  onChange={(e) => {
                    const next = [...newRecipe.ingredients];
                    next[idx].productId = e.target.value;
                    setNewRecipe({ ...newRecipe, ingredients: next });
                  }}
                  className="col-span-6 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="1"
                  value={ing.qtyPerServing}
                  onChange={(e) => {
                    const next = [...newRecipe.ingredients];
                    next[idx].qtyPerServing = e.target.value;
                    setNewRecipe({ ...newRecipe, ingredients: next });
                  }}
                  className="col-span-3 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                />
                <select
                  value={ing.unit}
                  onChange={(e) => {
                    const next = [...newRecipe.ingredients];
                    next[idx].unit = e.target.value;
                    setNewRecipe({ ...newRecipe, ingredients: next });
                  }}
                  className="col-span-3 rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  <option value="gram">gram</option>
                  <option value="kg">kg</option>
                  <option value="ml">ml</option>
                  <option value="L">L</option>
                  <option value="piece">piece</option>
                </select>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <ReusableButton type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </ReusableButton>
            <ReusableButton type="submit">Save Recipe</ReusableButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
