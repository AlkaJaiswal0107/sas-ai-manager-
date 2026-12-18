import { useState } from 'react';
import { MessageSquarePlus, Send, Sparkles, Trash2 } from 'lucide-react';
import {
  MOCK_CHAT_RESPONSES,
  SUGGESTED_CHAT_QUESTIONS,
} from '@/mock-data/aiManager';
import { ReusableButton, ReusableCard } from '@/components/ui';
import { StatusBadge } from '@/components/common';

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
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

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
        MOCK_CHAT_RESPONSES[q] ||
        `Demo Response for "${q}": Based on sample store records, Main Branch sales are ₹15,000 (50 orders) and Branch B sales are ₹10,000 (35 orders), with 3 low-stock alerts and ₹3,400 in customer dues.`;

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
            {SUGGESTED_CHAT_QUESTIONS.map((q) => (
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
