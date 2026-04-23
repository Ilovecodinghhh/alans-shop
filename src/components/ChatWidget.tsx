import { useState } from 'react';
import { api } from '../lib/api';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const data = await api<{ reply: string }>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: input }),
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, the AI assistant is temporarily unavailable.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary-500 text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-primary-600 z-50 transition">
        {open ? '✕' : '💬'}
      </button>
      {open && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-pastel-green/30 overflow-hidden">
          <div className="bg-primary-500 text-white p-4 font-semibold">🌿 AI Assistant</div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-gray-400 text-sm text-center mt-8">Hi! Ask me anything about our products.</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
                <span className={`inline-block p-3 rounded-2xl max-w-[80%] text-sm ${
                  m.role === 'user' ? 'bg-primary-100 text-primary-900' : 'bg-gray-100 text-gray-800'
                }`}>{m.content}</span>
              </div>
            ))}
            {loading && <div className="text-gray-400 text-sm">Thinking...</div>}
          </div>
          <div className="p-3 border-t border-pastel-green/20 flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask me anything..."
              className="flex-1 p-2 border border-gray-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-primary-300 pl-4" />
            <button onClick={send} className="bg-primary-500 text-white px-4 rounded-full text-sm hover:bg-primary-600 transition">Send</button>
          </div>
        </div>
      )}
    </>
  );
}
