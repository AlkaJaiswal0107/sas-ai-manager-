import { useEffect, useMemo, useState } from 'react';
import { Eye, Printer, RotateCcw } from 'lucide-react';
import { Modal, ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';
import { formatINR } from '@/utils/formatters';

const input='h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100';

export default function PurchaseReturnsWorkspace({ invoices, orders, returns, onConfirm, initialInvoiceId }) {
  const [selectedId,setSelectedId]=useState('');
  const [reason,setReason]=useState('Damaged product');
  const [notes,setNotes]=useState('');
  const [settlement,setSettlement]=useState('Supplier credit');
  const [quantities,setQuantities]=useState({});
  const [search,setSearch]=useState('');
  const [error,setError]=useState('');
  const [viewReturn,setViewReturn]=useState(null);
  useEffect(()=>{if(initialInvoiceId){setSelectedId(initialInvoiceId);setQuantities({});}},[initialInvoiceId]);
  const invoice=invoices.find((item)=>item.id===selectedId);
  const invoiceLines=useMemo(()=>{
    if(!invoice) return [];
    if(invoice.items?.length) return invoice.items.map((line)=>({productId:line.productId,name:line.name,qty:line.qty,price:line.price,taxRate:line.taxRate||0}));
    const order=orders.find((item)=>item.id===invoice.poId);
    return (order?.items||[]).map((line)=>({productId:line.productId,name:line.name,qty:line.orderedQty,price:line.rate,taxRate:0}));
  },[invoice,orders]);
  const lines=invoiceLines.map((line)=>{
    const returned=returns.filter((entry)=>{
      const sameInvoice = entry.invoiceId ? entry.invoiceId === invoice.id : entry.poId === invoice.poId;
      return sameInvoice && (entry.productId===line.productId || entry.productName===line.name);
    }).reduce((sum,entry)=>sum+Number(entry.qty||0),0);
    return {...line,returned,available:Math.max(0,line.qty-returned),returnQty:Math.min(Number(quantities[line.productId]||0),Math.max(0,line.qty-returned))};
  });
  const chosen=lines.filter((line)=>line.returnQty>0);
  const returnSubtotal=chosen.reduce((sum,line)=>sum+line.returnQty*line.price,0);
  const gstAdjustment=chosen.reduce((sum,line)=>sum+Math.round(line.returnQty*line.price*line.taxRate/100),0);
  const returnAmount=returnSubtotal+gstAdjustment;
  const visibleReturns=returns.filter((entry)=>`${entry.id} ${entry.poId} ${entry.supplierName} ${entry.productName}`.toLowerCase().includes(search.toLowerCase()));
  const confirm=()=>{
    if(!invoice){setError('Select the original supplier invoice first.');return;}
    if(error)return;
    if(!chosen.length){setError('Enter a return quantity for at least one item.');return;}
    if(chosen.some((line)=>line.returnQty>line.available)){setError('Return quantity cannot exceed the available purchased quantity.');return;}
    onConfirm({id:`PRET-${String(returns.length+1).padStart(2,'0')}`,poId:invoice.poId||invoice.id,invoiceId:invoice.id,supplierName:invoice.supplierName,date:new Date().toISOString().slice(0,10),reason,notes,settlement,amount:returnAmount,items:chosen.map((line)=>({...line,qty:line.returnQty})),qty:chosen.reduce((sum,line)=>sum+line.returnQty,0),productName:chosen.map((line)=>line.name).join(', '),creditNote:formatINR(returnAmount),status:'Recorded (demo)'});
    setSelectedId('');setQuantities({});setError('');setNotes('');
  };
  return <div className="space-y-4">
    <div><h2 className="text-xl font-bold text-slate-900">Purchase returns</h2><p className="text-sm text-slate-500">Start from the original purchase invoice. This demo does not adjust stock or supplier balances.</p></div>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]">
      <ReusableCard title="Start a return" subtitle="Select the source invoice, then choose only the items being returned" padding="md">
        <div className="space-y-4"><div><label className="mb-1 block text-xs font-semibold text-slate-600">Search / select original invoice</label><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search invoice or supplier" className={`${input} mb-2`}/><select value={selectedId} onChange={(e)=>{setSelectedId(e.target.value);setQuantities({});setError('');}} className={input}><option value="">Choose original invoice</option>{invoices.filter((inv)=>`${inv.id} ${inv.supplierName}`.toLowerCase().includes(search.toLowerCase())).map((inv)=><option key={inv.id} value={inv.id}>{inv.id} · {inv.supplierName} · {formatINR(inv.amount)}</option>)}</select></div>
          {invoice&&<><div className="grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-3"><div><span className="block text-xs text-slate-500">Original invoice</span><strong>{invoice.id}</strong></div><div><span className="block text-xs text-slate-500">Supplier</span><strong>{invoice.supplierName}</strong></div><div><span className="block text-xs text-slate-500">Purchase amount</span><strong>{formatINR(invoice.amount)}</strong></div></div>
          {lines.length?<div className="overflow-x-auto rounded-lg border"><table className="min-w-[700px] w-full text-sm"><thead className="bg-slate-50 text-left text-xs text-slate-500"><tr>{['Product','Purchased','Returned','Available','Return qty','Price','Amount incl. GST'].map((h)=><th key={h} className="px-3 py-2.5">{h}</th>)}</tr></thead><tbody className="divide-y">{lines.map((line)=><tr key={line.productId}><td className="px-3 py-2.5 font-medium">{line.name}</td><td className="px-3 py-2">{line.qty}</td><td className="px-3 py-2">{line.returned}</td><td className="px-3 py-2 font-semibold">{line.available}</td><td className="px-3 py-2"><input aria-label={`${line.name} return quantity`} disabled={!line.available} type="number" min="0" max={line.available} value={quantities[line.productId]||''} onChange={(e)=>{const qty=Math.max(0,Number(e.target.value)||0);setError(qty>line.available?`Maximum return quantity for ${line.name} is ${line.available}.`:'' );setQuantities((prev)=>({...prev,[line.productId]:Math.min(line.available,qty)}));}} className="h-9 w-20 rounded border px-2 disabled:bg-slate-100"/></td><td className="px-3 py-2">{formatINR(line.price)}</td><td className="px-3 py-2 font-semibold">{formatINR(line.returnQty*line.price+Math.round(line.returnQty*line.price*line.taxRate/100))}</td></tr>)}</tbody></table></div>:<p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">This legacy invoice has no item detail, so the demo cannot calculate eligible return quantities.</p>}
          <div className="grid gap-3 sm:grid-cols-2"><div><label className="mb-1 block text-xs font-semibold text-slate-600">Reason</label><select value={reason} onChange={(e)=>setReason(e.target.value)} className={input}>{['Damaged product','Expired product','Wrong product','Quality issue','Excess quantity','Other'].map((item)=><option key={item}>{item}</option>)}</select></div><div><label className="mb-1 block text-xs font-semibold text-slate-600">Settlement</label><select value={settlement} onChange={(e)=>setSettlement(e.target.value)} className={input}>{['Supplier credit','Refund received','Adjustment against outstanding'].map((item)=><option key={item}>{item}</option>)}</select></div></div><textarea rows="2" value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Notes (optional)" className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-600"/>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4"><div><p className="text-xs text-slate-600">Return total · {chosen.reduce((sum,line)=>sum+line.returnQty,0)} items</p><p className="text-2xl font-bold text-blue-900">{formatINR(returnAmount)}</p></div><ReusableButton variant="primary" icon={RotateCcw} disabled={!chosen.length||!lines.length||Boolean(error)} onClick={confirm}>Confirm purchase return</ReusableButton></div>{error&&<p role="alert" className="text-sm text-rose-700">{error}</p>}</>}
        </div>
      </ReusableCard>
      <ReusableCard title="Return summary" padding="md"><div className="space-y-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">Original invoice</span><strong>{invoice?.id||'—'}</strong></div><div className="flex justify-between"><span className="text-slate-500">Supplier</span><strong className="max-w-40 text-right">{invoice?.supplierName||'—'}</strong></div><div className="flex justify-between"><span className="text-slate-500">Products</span><strong>{chosen.length}</strong></div><div className="flex justify-between"><span className="text-slate-500">Quantity</span><strong>{chosen.reduce((sum,line)=>sum+line.returnQty,0)}</strong></div><div className="flex justify-between"><span className="text-slate-500">Returned subtotal</span><strong>{formatINR(returnSubtotal)}</strong></div><div className="flex justify-between"><span className="text-slate-500">GST adjustment</span><strong>{formatINR(gstAdjustment)}</strong></div><div className="flex justify-between border-t pt-3 text-base font-bold"><span>Return amount</span><span className="text-blue-800">{formatINR(returnAmount)}</span></div><p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">Settlement: {settlement}. Recorded returns are mock UI data only. No inventory, payments, or supplier account balance will change.</p></div></ReusableCard>
    </div>
    <ReusableCard title="Return history" subtitle="Purchase return notes recorded in this demo" padding="none" actions={<span className="text-xs text-slate-500">{visibleReturns.length} records</span>}><div className="overflow-x-auto"><table className="min-w-[850px] w-full text-sm"><thead className="bg-slate-50 text-left text-xs text-slate-500"><tr>{['Return #','Invoice ref','Supplier','Return date','Items / qty','Amount','Settlement','Status','Actions'].map((h)=><th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody className="divide-y">{visibleReturns.map((r)=><tr key={r.id}><td className="px-4 py-3 font-semibold">{r.id}</td><td className="px-4 py-3">{r.invoiceId||r.poId}</td><td className="px-4 py-3">{r.supplierName}</td><td className="px-4 py-3">{r.date}</td><td className="px-4 py-3">{r.productName} · {r.qty}</td><td className="px-4 py-3 font-semibold">{r.amount!=null?formatINR(r.amount):r.creditNote}</td><td className="px-4 py-3">{r.settlement||'Supplier credit'}</td><td className="px-4 py-3"><StatusBadge tone="info">{r.status||'Recorded'}</StatusBadge></td><td className="px-4 py-3"><div className="flex gap-1"><button aria-label={`View return ${r.id}`} onClick={()=>setViewReturn(r)} className="rounded p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"><Eye size={15}/></button><button aria-label={`Print return ${r.id}`} onClick={()=>window.print()} className="rounded p-2 text-slate-500 hover:bg-slate-100"><Printer size={15}/></button></div></td></tr>)}</tbody></table>{!visibleReturns.length&&<p className="p-7 text-center text-sm text-slate-500">No purchase returns yet.</p>}</div></ReusableCard>
    <Modal isOpen={Boolean(viewReturn)} onClose={()=>setViewReturn(null)} title={viewReturn?`Purchase return ${viewReturn.id}`:'Purchase return'} subtitle={viewReturn?`Original invoice ${viewReturn.invoiceId||viewReturn.poId}`:''} footer={<div className="flex justify-between"><ReusableButton variant="secondary" onClick={()=>window.print()} icon={Printer}>Print return note</ReusableButton><ReusableButton onClick={()=>setViewReturn(null)}>Close</ReusableButton></div>}>{viewReturn&&<div className="space-y-2 text-sm"><p><strong>Supplier:</strong> {viewReturn.supplierName}</p><p><strong>Return date:</strong> {viewReturn.date}</p><p><strong>Items:</strong> {viewReturn.productName} · {viewReturn.qty}</p><p><strong>Reason:</strong> {viewReturn.reason}</p><p><strong>Settlement:</strong> {viewReturn.settlement||'Supplier credit'}</p><p className="border-t pt-3 text-lg font-bold">Return amount: {viewReturn.amount!=null?formatINR(viewReturn.amount):viewReturn.creditNote}</p><p className="text-xs text-slate-500">Demo return note; no stock or financial records were modified.</p></div>}</Modal>
  </div>;
}
