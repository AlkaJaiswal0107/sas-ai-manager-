import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '@/mock-data/products';
import {
  INITIAL_BATCHES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_WASTAGE_RECORDS,
} from '@/mock-data/inventory';
import {
  INITIAL_GATEWAYS,
  INITIAL_IOT_THRESHOLDS,
  INITIAL_RECIPES,
  INITIAL_SMART_ALERTS,
  INITIAL_SMART_RACKS,
} from '@/mock-data/smartInventory';
import { INITIAL_PURCHASE_ORDERS } from '@/mock-data/purchases';

const SmartInventoryContext = createContext(null);

export function computeProductStatus(stock, minStock) {
  const s = Number(stock || 0);
  const m = Number(minStock || 0);
  if (s <= 0) return 'Out of Stock';
  if (s <= m) return 'Low Stock';
  return 'Active';
}

export function convertUnitQty(qty, fromUnit, toUnit) {
  const q = Number(qty || 0);
  const f = (fromUnit || '').toLowerCase();
  const t = (toUnit || '').toLowerCase();
  if (f === t) return q;
  if ((f === 'gram' || f === 'g') && t === 'kg') return q / 1000;
  if (f === 'kg' && (t === 'gram' || t === 'g')) return q * 1000;
  if (f === 'ml' && (t === 'l' || t === 'litre')) return q / 1000;
  if ((f === 'l' || f === 'litre') && t === 'ml') return q * 1000;
  return q;
}

export function getRackPhysicalKg(rack) {
  if (!rack) return null;
  return Number(Math.max(0, Number(rack.grossWeightKg || 0) - Number(rack.tareWeightKg || 0)).toFixed(2));
}

function nowTimestamp() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export function SmartInventoryProvider({ children }) {
  const [products, setProducts] = useState(() =>
    INITIAL_PRODUCTS.map((p) => ({
      ...p,
      isActive: p.isActive !== false,
      openingStock: p.openingStock ?? p.stock,
      maxStock: p.maxStock ?? Math.max(20, (p.minStock || 5) * 4),
      trackingMethod: p.trackingMethod || 'POS-based inventory',
      storageLocation: p.storageLocation || 'Main Shelf',
      supplier: p.supplier || 'Default Supplier',
    }))
  );
  const [movements, setMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [racks, setRacks] = useState(INITIAL_SMART_RACKS);
  const [recipes, setRecipes] = useState(INITIAL_RECIPES);
  const [gateways, setGateways] = useState(INITIAL_GATEWAYS);
  const [thresholds, setThresholds] = useState(INITIAL_IOT_THRESHOLDS);
  const [alerts, setAlerts] = useState(INITIAL_SMART_ALERTS);
  const [batches] = useState(INITIAL_BATCHES);
  const [wastage, setWastage] = useState(INITIAL_WASTAGE_RECORDS);
  const [purchaseOrders, setPurchaseOrders] = useState(INITIAL_PURCHASE_ORDERS);
  const [processedTxIds, setProcessedTxIds] = useState(() => ['INV-001', 'KOT-402']);

  const createPurchaseOrder = useCallback((poData) => {
    const newId = `PO-${104 + Math.floor(Math.random() * 800)}`;
    const newPo = {
      id: newId,
      date: new Date().toISOString().slice(0, 10),
      dueDate: '2026-12-30',
      approvalState: 'Approved',
      receiptStatus: 'Pending',
      ...poData,
    };
    setPurchaseOrders((prev) => [newPo, ...prev]);
    return newPo;
  }, []);

  const pushAlert = useCallback((alert) => {
    setAlerts((prev) => [
      {
        id: `ALT-${Date.now()}-${Math.floor(Math.random() * 100)}`,
        time: 'Just now',
        status: 'Open',
        path: '/inventory',
        allowedRoles: ['owner', 'manager', 'staff'],
        branchId: 'br-main',
        ...alert,
      },
      ...prev,
    ]);
  }, []);

  const resolveAlert = useCallback((alertId) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'Resolved' } : a))
    );
  }, []);

  const addOrUpdateProduct = useCallback((data, editId = null) => {
    if (editId) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editId
            ? {
                ...p,
                ...data,
                status: computeProductStatus(data.stock, data.minStock),
              }
            : p
        )
      );
      return;
    }
    setProducts((prev) => {
      const newProd = {
        id: `PRD-${101 + prev.length}`,
        velocity: 'Fast',
        ...data,
        openingStock: data.openingStock ?? data.stock ?? 0,
        status: computeProductStatus(data.stock, data.minStock),
      };
      return [newProd, ...prev];
    });
  }, []);

  const recordManualMovement = useCallback(
    ({
      productId,
      type,
      delta,
      branch = 'Main Branch (Ambala)',
      source = 'Manual Entry',
      reference = 'ADJ-MANUAL',
      user = 'Owner',
      reason = 'Manual adjustment',
    }) => {
      const prod = products.find((p) => p.id === productId);
      if (!prod) return;
      const prevStock = Number(prod.stock || 0);
      const nextStock = Number(Math.max(0, prevStock + Number(delta)).toFixed(2));
      const linkedRack = racks.find((r) => r.productId === productId && r.isActive);
      const physicalStock = linkedRack ? getRackPhysicalKg(linkedRack) : null;

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stock: nextStock,
                status: computeProductStatus(nextStock, p.minStock),
              }
            : p
        )
      );

      setMovements((prev) => [
        {
          id: `MOV-${prev.length + 1}`,
          date: nowTimestamp(),
          productId: prod.id,
          productName: prod.name,
          type,
          branch,
          change: Number(delta),
          unit: prod.unit,
          previousStock: prevStock,
          balanceAfter: nextStock,
          physicalStock,
          source,
          reference,
          user,
          reason,
        },
        ...prev,
      ]);

      if (nextStock <= Number(prod.minStock || 0)) {
        pushAlert({
          type: nextStock <= 0 ? 'Out of Stock' : 'Low Stock',
          severity: 'danger',
          title: `${prod.name} — ${nextStock <= 0 ? 'Out of Stock' : 'Low Stock'}`,
          detail: `Expected stock ${nextStock} ${prod.unit} is at or below minimum (${prod.minStock} ${prod.unit}).`,
        });
      }
    },
    [products, racks, pushAlert]
  );

  /**
   * Idempotent POS sale deduction: deducts inventory ONLY ONCE per transactionId.
   * Compares expected stock against Smart Rack physical stock without creating duplicate deductions.
   */
  const recordPosSale = useCallback(
    ({
      transactionId,
      items = [],
      paymentLabel = 'Cash',
      branchName = 'Main Branch (Ambala)',
      user = 'Cashier',
    }) => {
      if (!transactionId) return { duplicate: false, verifications: [] };
      if (processedTxIds.includes(transactionId)) {
        return { duplicate: true, verifications: [] };
      }

      setProcessedTxIds((prev) => [...prev, transactionId]);
      const verifications = [];
      const newMovements = [];
      const updatedMap = new Map();

      items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return;
        const prevStock = Number(prod.stock || 0);
        const qtySold = Number(item.qty || 0);
        const nextExpected = Number(Math.max(0, prevStock - qtySold).toFixed(2));
        updatedMap.set(prod.id, nextExpected);

        const linkedRack = racks.find((r) => r.productId === prod.id && r.isActive);
        const physicalKg = linkedRack ? getRackPhysicalKg(linkedRack) : null;

        newMovements.push({
          id: `MOV-${Date.now()}-${prod.id}`,
          date: nowTimestamp(),
          productId: prod.id,
          productName: prod.name,
          type: 'POS Sale',
          branch: branchName,
          change: -qtySold,
          unit: prod.unit,
          previousStock: prevStock,
          balanceAfter: nextExpected,
          physicalStock: physicalKg,
          source: `POS Terminal (${paymentLabel})`,
          reference: transactionId,
          user,
          reason: `POS Bill ${transactionId} (${paymentLabel})`,
        });

        if (nextExpected <= Number(prod.minStock || 0)) {
          pushAlert({
            type: nextExpected <= 0 ? 'Out of Stock' : 'Low Stock',
            severity: 'danger',
            title: `${prod.name} — ${nextExpected <= 0 ? 'Out of Stock' : 'Low Stock'}`,
            detail: `After POS sale ${transactionId}, expected stock is ${nextExpected} ${prod.unit} (Min: ${prod.minStock} ${prod.unit}).`,
          });
        }

        if (linkedRack) {
          if (linkedRack.status === 'Offline') {
            verifications.push({
              productName: prod.name,
              rackName: linkedRack.rackName,
              expected: nextExpected,
              physical: physicalKg,
              unit: prod.unit,
              status: 'Device Offline',
              variance: null,
            });
          } else {
            const variance = Number((physicalKg - nextExpected).toFixed(2));
            const isVerified = Math.abs(variance) <= Number(thresholds.varianceToleranceKg || 0.2);
            verifications.push({
              productName: prod.name,
              rackName: linkedRack.rackName,
              expected: nextExpected,
              physical: physicalKg,
              unit: prod.unit,
              status: isVerified ? 'Stock Verified' : 'Stock Variance',
              variance,
            });
            if (!isVerified) {
              pushAlert({
                type: 'Stock Variance',
                severity: 'warning',
                title: `${prod.name} — ${Math.abs(variance)} ${prod.unit} Stock Variance`,
                detail: `POS bill ${transactionId}: Expected ${nextExpected} ${prod.unit}, Smart Rack reads ${physicalKg} ${prod.unit}.`,
              });
            }
          }
        }
      });

      if (updatedMap.size > 0) {
        setProducts((prev) =>
          prev.map((p) => {
            if (!updatedMap.has(p.id)) return p;
            const nextStock = updatedMap.get(p.id);
            return {
              ...p,
              stock: nextStock,
              status: computeProductStatus(nextStock, p.minStock),
            };
          })
        );
      }

      if (newMovements.length > 0) {
        setMovements((prev) => [...newMovements, ...prev]);
      }

      return { duplicate: false, verifications };
    },
    [processedTxIds, products, racks, thresholds.varianceToleranceKg, pushAlert]
  );

  const recordPosReturn = useCallback(
    ({ transactionId, items = [], branchName = 'Main Branch (Ambala)', user = 'Cashier', reason = 'Customer Return' }) => {
      items.forEach((item) => {
        recordManualMovement({
          productId: item.productId,
          type: 'Customer Return',
          delta: Number(item.qty || 0),
          branch: branchName,
          source: 'POS Return',
          reference: transactionId,
          user,
          reason,
        });
      });
    },
    [recordManualMovement]
  );

  const simulateRackWeight = useCallback(
    ({ rackId, newPhysicalKg, newGrossKg }) => {
      setRacks((prev) =>
        prev.map((r) => {
          if (r.id !== rackId) return r;
          const tare = Number(r.tareWeightKg || 0);
          const gross =
            newGrossKg !== undefined
              ? Number(newGrossKg)
              : Number((Number(newPhysicalKg) + tare).toFixed(2));
          const net = Number(Math.max(0, gross - tare).toFixed(2));
          const prod = products.find((p) => p.id === r.productId);
          const expected = r.expectedOverrideKg ?? Number(prod?.stock || 0);
          const timeLabel = new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          });

          const variance = Number((net - expected).toFixed(2));
          if (Math.abs(variance) > Number(thresholds.varianceToleranceKg || 0.2)) {
            pushAlert({
              type: 'Stock Variance',
              severity: 'warning',
              title: `${r.rackName} — ${Math.abs(variance)} ${r.unit} Variance`,
              detail: `Expected ${expected} ${r.unit} vs Physical ${net} ${r.unit} (${variance > 0 ? '+' : ''}${variance} ${r.unit}).`,
              branchId: r.branchId,
            });
          }

          return {
            ...r,
            grossWeightKg: gross,
            status: r.batteryPct <= thresholds.lowBatteryPct ? 'Low Battery' : 'Online',
            lastCommunication: 'Just now (Demo)',
            history: [
              ...(r.history || []).slice(-7),
              { time: timeLabel, expectedKg: expected, physicalKg: net },
            ],
          };
        })
      );
    },
    [products, thresholds.lowBatteryPct, thresholds.varianceToleranceKg, pushAlert]
  );

  const setRackOffline = useCallback(
    (rackId, offline = true) => {
      setRacks((prev) =>
        prev.map((r) => {
          if (r.id !== rackId) return r;
          if (offline) {
            pushAlert({
              type: 'Device Offline',
              severity: 'danger',
              title: `${r.rackName} (${r.deviceId}) Offline`,
              detail: `Device stopped reporting. Showing last known reading (${getRackPhysicalKg(r)} ${r.unit}).`,
              branchId: r.branchId,
            });
          }
          return {
            ...r,
            status: offline ? 'Offline' : 'Online',
            lastCommunication: offline ? 'Offline (Last Known)' : 'Just now (Demo)',
          };
        })
      );
    },
    [pushAlert]
  );

  const addSmartRack = useCallback((rackData) => {
    setRacks((prev) => [
      {
        id: `RACK-${String(prev.length + 1).padStart(3, '0')}`,
        status: 'Online',
        batteryPct: 98,
        lastCommunication: 'Just now (Demo)',
        isActive: true,
        history: [
          {
            time: 'Now',
            expectedKg: Number(rackData.grossWeightKg || 0) - Number(rackData.tareWeightKg || 0),
            physicalKg: Number(rackData.grossWeightKg || 0) - Number(rackData.tareWeightKg || 0),
          },
        ],
        ...rackData,
      },
      ...prev,
    ]);
  }, []);

  const updateRack = useCallback((rackId, patch) => {
    setRacks((prev) => prev.map((r) => (r.id === rackId ? { ...r, ...patch } : r)));
  }, []);

  const calibrateRack = useCallback((rackId) => {
    setRacks((prev) =>
      prev.map((r) =>
        r.id === rackId
          ? {
              ...r,
              status: 'Online',
              lastCommunication: 'Calibrated just now (Demo)',
            }
          : r
      )
    );
  }, []);

  const completeRecipeOrder = useCallback(
    ({ recipeId, plates = 1, branchName = 'Main Branch (Ambala)', user = 'Chef / Manager' }) => {
      const recipe = recipes.find((r) => r.id === recipeId);
      if (!recipe || plates <= 0) return { varianceAlerts: [] };

      const kotId = `KOT-${Math.floor(400 + Math.random() * 599)}`;
      const varianceAlerts = [];
      const newMovements = [];
      const updatedMap = new Map();

      recipe.ingredients.forEach((ing) => {
        const prod = products.find((p) => p.id === ing.productId);
        if (!prod) return;
        const consumedInProdUnit = convertUnitQty(
          Number(ing.qtyPerServing) * Number(plates),
          ing.unit,
          prod.unit
        );
        const prevStock = Number(prod.stock || 0);
        const nextExpected = Number(Math.max(0, prevStock - consumedInProdUnit).toFixed(2));
        updatedMap.set(prod.id, nextExpected);

        const linkedRack = racks.find((r) => r.productId === prod.id && r.isActive);
        const physicalKg = linkedRack ? getRackPhysicalKg(linkedRack) : null;

        newMovements.push({
          id: `MOV-${Date.now()}-${prod.id}`,
          date: nowTimestamp(),
          productId: prod.id,
          productName: prod.name,
          type: 'Recipe Consumption',
          branch: branchName,
          change: -Number(consumedInProdUnit.toFixed(3)),
          unit: prod.unit,
          previousStock: prevStock,
          balanceAfter: nextExpected,
          physicalStock: physicalKg,
          source: `Kitchen Order (${recipe.dishName} × ${plates})`,
          reference: kotId,
          user,
          reason: `${plates} completed serving(s)`,
        });

        if (linkedRack && linkedRack.status !== 'Offline') {
          const variance = Number((physicalKg - nextExpected).toFixed(2));
          if (Math.abs(variance) > Number(thresholds.varianceToleranceKg || 0.2)) {
            const msg = `${prod.name}: Expected ${nextExpected} ${prod.unit}, Smart Rack reads ${physicalKg} ${prod.unit} (${variance > 0 ? '+' : ''}${variance} ${prod.unit}).`;
            varianceAlerts.push(msg);
            pushAlert({
              type: 'Stock Variance',
              severity: 'warning',
              title: `Recipe Variance — ${prod.name}`,
              detail: msg,
            });
          }
        }
      });

      if (updatedMap.size > 0) {
        setProducts((prev) =>
          prev.map((p) => {
            if (!updatedMap.has(p.id)) return p;
            const nextStock = updatedMap.get(p.id);
            return {
              ...p,
              stock: nextStock,
              status: computeProductStatus(nextStock, p.minStock),
            };
          })
        );
      }

      if (newMovements.length > 0) {
        setMovements((prev) => [...newMovements, ...prev]);
      }

      setRecipes((prev) =>
        prev.map((r) =>
          r.id === recipeId
            ? { ...r, platesCompletedToday: (r.platesCompletedToday || 0) + Number(plates) }
            : r
        )
      );

      return { kotId, varianceAlerts };
    },
    [recipes, products, racks, thresholds.varianceToleranceKg, pushAlert]
  );

  const addRecipe = useCallback((recipeData) => {
    setRecipes((prev) => [
      {
        id: `RCP-${String(prev.length + 1).padStart(2, '0')}`,
        platesCompletedToday: 0,
        ...recipeData,
      },
      ...prev,
    ]);
  }, []);

  const recordWastage = useCallback(
    ({ productId, qty, reason }) => {
      const prod = products.find((p) => p.id === productId);
      if (!prod || !qty) return;
      recordManualMovement({
        productId,
        type: 'Waste',
        delta: -Number(qty),
        source: 'Wastage Log',
        reference: `WST-${wastage.length + 1}`,
        reason,
      });
      setWastage((prev) => [
        {
          id: `WST-${prev.length + 1}`,
          date: new Date().toISOString().slice(0, 10),
          productName: prod.name,
          qty: Number(qty),
          reason,
          costImpact: Number(qty) * Number(prod.purchaseCost || 0),
        },
        ...prev,
      ]);
    },
    [products, wastage.length, recordManualMovement]
  );

  const investigateVariance = useCallback(
    ({ rackId, reason, reconcileToPhysical = false, user = 'Manager' }) => {
      const rack = racks.find((r) => r.id === rackId);
      if (!rack) return;
      const prod = products.find((p) => p.id === rack.productId);
      if (!prod) return;
      const physicalKg = getRackPhysicalKg(rack);
      const expectedKg = rack.expectedOverrideKg ?? Number(prod.stock || 0);
      const delta = Number((physicalKg - expectedKg).toFixed(2));

      if (reconcileToPhysical && delta !== 0) {
        recordManualMovement({
          productId: prod.id,
          type: 'Physical Reconciliation',
          delta,
          branch: rack.branchName,
          source: `Smart Rack (${rack.rackName})`,
          reference: `REC-${Date.now().toString().slice(-4)}`,
          user,
          reason: reason || 'Physical rack reconciliation',
        });
        setRacks((prev) =>
          prev.map((r) => (r.id === rackId ? { ...r, expectedOverrideKg: undefined } : r))
        );
      }
    },
    [racks, products, recordManualMovement]
  );

  const resetDemoScenario = useCallback((scenario) => {
    if (scenario === 'sugar-20kg') {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === 'PRD-101'
            ? { ...p, openingStock: 20, stock: 20, minStock: 10, status: 'Active' }
            : p
        )
      );
      setRacks((prev) =>
        prev.map((r) =>
          r.id === 'RACK-001'
            ? { ...r, grossWeightKg: 22.0, tareWeightKg: 2.0, status: 'Online', expectedOverrideKg: undefined }
            : r
        )
      );
    } else if (scenario === 'paneer-5kg') {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === 'PRD-109'
            ? { ...p, openingStock: 5, stock: 5, minStock: 2, status: 'Active' }
            : p
        )
      );
      setRacks((prev) =>
        prev.map((r) =>
          r.id === 'RACK-003'
            ? { ...r, grossWeightKg: 4.7, tareWeightKg: 1.2, status: 'Online', expectedOverrideKg: undefined }
            : r
        )
      );
    }
  }, []);

  const addGateway = useCallback((gw) => {
    setGateways((prev) => [
      { id: `GW-${prev.length + 1}`, status: 'Online', connectedDevices: 0, ...gw },
      ...prev,
    ]);
  }, []);

  const updateThresholds = useCallback((patch) => {
    setThresholds((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo(
    () => ({
      products,
      setProducts,
      movements,
      setMovements,
      racks,
      recipes,
      gateways,
      thresholds,
      alerts,
      batches,
      wastage,
      purchaseOrders,
      setPurchaseOrders,
      createPurchaseOrder,
      processedTxIds,
      addOrUpdateProduct,
      recordManualMovement,
      recordPosSale,
      recordPosReturn,
      simulateRackWeight,
      setRackOffline,
      addSmartRack,
      updateRack,
      calibrateRack,
      completeRecipeOrder,
      addRecipe,
      recordWastage,
      investigateVariance,
      resolveAlert,
      addGateway,
      updateThresholds,
      resetDemoScenario,
    }),
    [
      products,
      movements,
      racks,
      recipes,
      gateways,
      thresholds,
      alerts,
      batches,
      wastage,
      purchaseOrders,
      setPurchaseOrders,
      createPurchaseOrder,
      processedTxIds,
      addOrUpdateProduct,
      recordManualMovement,
      recordPosSale,
      recordPosReturn,
      simulateRackWeight,
      setRackOffline,
      addSmartRack,
      updateRack,
      calibrateRack,
      completeRecipeOrder,
      addRecipe,
      recordWastage,
      investigateVariance,
      resolveAlert,
      addGateway,
      updateThresholds,
      resetDemoScenario,
    ]
  );

  return (
    <SmartInventoryContext.Provider value={value}>
      {children}
    </SmartInventoryContext.Provider>
  );
}

export function useSmartInventory() {
  const ctx = useContext(SmartInventoryContext);
  if (!ctx) {
    throw new Error('useSmartInventory must be used inside SmartInventoryProvider');
  }
  return ctx;
}
