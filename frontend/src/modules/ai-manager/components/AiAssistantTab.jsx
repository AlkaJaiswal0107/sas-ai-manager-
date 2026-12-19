import { useState } from 'react';
import { MessageSquarePlus, Send, Sparkles, Trash2 } from 'lucide-react';
import {
  MOCK_CHAT_RESPONSES,
  SUGGESTED_CHAT_QUESTIONS,
} from '@/mock-data/aiManager';
import {
  convertUnitQty,
  getRackPhysicalKg,
  useSmartInventory,
} from '@/app/SmartInventoryContext';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';

const INVENTORY_PROMPTS = [
  'Which products are running low?',
  'Which ingredients need replenishment?',
  'How much stock is available?',
  "What is today's ingredient consumption?",
  'Which products have unexplained stock differences?',
  'How much should I purchase?',
  'Which ingredients are being wasted?',
  'How many plates can be prepared with current ingredients?',
];

const WELCOME_MSG = {
  id: 'msg-welcome',
  role: 'assistant',
  text: 'Namaste! I am the AI Manager Demo Assistant. Ask a question below or pick a suggested prompt to inspect your sample business records.',
  time: 'Demo Session',
};

/**
 * Interactive Demo AI Business Chat Assistant using predefined mock responses.
 */
export function AiAssistantTab({ onLogActivity }) {
  const { products, racks, recipes, movements, wastage, thresholds } = useSmartInventory();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const answerInventoryQuery = (q) => {
    const lower = q.toLowerCase();
    const lowProducts = products.filter((p) => Number(p.stock) <= Number(p.minStock));
    if (lower.includes('running low') || lower.includes('low stock')) {
      return lowProducts.length
        ? `Low-stock products (${lowProducts.length}): ${lowProducts
            .map((p) => `${p.name} (${p.stock}/${p.minStock} ${p.unit})`)
            .join(', ')}. Owner approval is required before creating a Purchase Order.`
        : 'All products are currently above their minimum stock levels.';
    }
    if (lower.includes('replenishment')) {
      const lowIng = products.filter(
        (p) =>
          (p.category === 'Kitchen Ingredients' || p.category === 'Dairy') &&
          Number(p.stock) <= Number(p.minStock) * 1.5
      );
      return lowIng.length
        ? `Ingredients needing replenishment attention: ${lowIng
            .map((p) => `${p.name} (${p.stock} ${p.unit} left, min ${p.minStock} ${p.unit})`)
            .join('; ')}.`
        : 'All kitchen ingredients have healthy buffer stock.';
    }
    if (lower.includes('how much stock is available')) {
      return `Available stock summary (${products.length} SKUs): ${products
        .slice(0, 6)
        .map((p) => `${p.name}: ${p.stock} ${p.unit}`)
        .join(' | ')}...`;
    }
    if (lower.includes('ingredient consumption')) {
      const recipeMoves = movements.filter((m) => m.type === 'Recipe Consumption');
      return recipeMoves.length
        ? `Today's recipe ingredient consumption: ${recipeMoves
            .map((m) => `${m.productName} (${Math.abs(m.change)} ${m.unit || ''} via ${m.reference})`)
            .join('; ')}.`
        : 'No recipe consumption recorded today.';
    }
    if (lower.includes('unexplained') || lower.includes('differences') || lower.includes('variance')) {
      const diffs = racks
        .filter((r) => r.isActive && r.status !== 'Offline')
        .map((r) => {
          const prod = products.find((p) => p.id === r.productId);
          const exp = r.expectedOverrideKg ?? Number(prod?.stock || 0);
          const phys = getRackPhysicalKg(r);
          const diff = Number((phys - exp).toFixed(2));
          return { rackName: r.rackName, productName: r.productName, exp, phys, diff, unit: r.unit };
        })
        .filter((d) => Math.abs(d.diff) > Number(thresholds.varianceToleranceKg || 0.2));
      return diffs.length
        ? `Unexplained stock differences detected on Smart Racks: ${diffs
            .map((d) => `${d.productName} (${d.rackName}): Expected ${d.exp} ${d.unit}, Physical ${d.phys} ${d.unit} [Variance ${d.diff} ${d.unit}]`)
            .join('; ')}.`
        : 'All online Smart Racks match expected stock within tolerance.';
    }
    if (lower.includes('how much should i purchase')) {
      const suggestions = lowProducts.map(
        (p) => `${p.name}: suggest +${Math.max(5, (p.maxStock || 20) - p.stock)} ${p.unit}`
      );
      return suggestions.length
        ? `Suggested purchase quantities (requires Owner Approval): ${suggestions.join('; ')}.`
        : 'No urgent purchases needed right now.';
    }
    if (lower.includes('wasted')) {
      return wastage.length
        ? `Recent wastage records: ${wastage
            .map((w) => `${w.productName} (${w.qty} units — ${w.reason}, ₹${w.costImpact})`)
            .join('; ')}.`
        : 'No wastage recorded.';
    }
    if (lower.includes('how many plates')) {
      const summaries = recipes.map((r) => {
        let minP = Infinity;
        r.ingredients.forEach((ing) => {
          const prod = products.find((p) => p.id === ing.productId);
          const req = convertUnitQty(ing.qtyPerServing, ing.unit, prod?.unit || 'kg');
          const avail = Number(prod?.stock || 0);
          if (req > 0) minP = Math.min(minP, Math.floor(avail / req));
        });
        return `${r.dishName}: ${minP === Infinity ? 0 : minP} plates`;
      });
      return `Theoretical production capacity with current stock: ${summaries.join('; ')}.`;
    }
    return null;
  };

  const sendQuestion = (questionText) => {
    const q = questionText.trim();
    if (!q || isTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: q,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const matched =
        answerInventoryQuery(q) ||
        MOCK_CHAT_RESPONSES[q] ||
        `Demo Response for "${q}": Based on live frontend store state, ${products.length} SKUs are tracked across ${racks.length} Smart Racks, with ${products.filter((p) => Number(p.stock) <= Number(p.minStock)).length} low-stock item(s).`;

      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: matched,
        time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
      onLogActivity?.({
        type: 'Assistant Query',
        summary: `Asked: "${q}" (Demo)`,
        module: 'AI Assistant',
        status: 'Completed',
      });
    }, 450);
  };

  const handleReset = () => {
    setMessages([WELCOME_MSG]);
    setInput('');
    setIsTyping(false);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Suggested Questions */}
      <div className="lg:col-span-4">
        <ReusableCard
          title="Suggested Questions"
          subtitle="Click any prompt to query demo business data"
          actions={<StatusBadge tone="info">Demo Only</StatusBadge>}
        >
          <div className="space-y-2">
            {[...INVENTORY_PROMPTS, ...SUGGESTED_CHAT_QUESTIONS].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-medium text-navy-900 hover:border-teal-400 hover:bg-teal-50/50 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </ReusableCard>
      </div>

      {/* Chat Conversation Panel */}
      <div className="lg:col-span-8">
        <ReusableCard
          title="AI Business Assistant (Demo Experience)"
          subtitle="Predefined mock responses from sample store data — no real AI API called"
          actions={
            <div className="flex items-center gap-2">
              <ReusableButton size="sm" variant="ghost" icon={Trash2} onClick={handleReset}>
                Clear
              </ReusableButton>
              <ReusableButton size="sm" variant="secondary" icon={MessageSquarePlus} onClick={handleReset}>
                New Chat
              </ReusableButton>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="h-80 space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-navy-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-800 shadow-sm'
                    }`}
                  >
                    {m.role === 'assistant' && (
                      <span className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700">
                        <Sparkles className="h-3 w-3" />
                        AI Demo
                      </span>
                    )}
                    <p>{m.text}</p>
                  </div>
                  <span className="mt-1 text-[10px] text-slate-400">{m.time}</span>
                </div>
              ))}
              {isTyping && (
                <div className="text-xs italic text-slate-500">
                  AI Demo Assistant is preparing summary...
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question about sales, stock, dues, or branches..."
                className="h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
              <ReusableButton type="submit" variant="primary" icon={Send} disabled={isTyping}>
                Send
              </ReusableButton>
            </form>
          </div>
        </ReusableCard>
      </div>
    </div>
  );
}
