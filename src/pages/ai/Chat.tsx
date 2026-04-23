import { useState } from 'react';
import { api } from '../../lib/api';

export default function Chat() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    setInput('');
    setLoading(true);
    try {
      const data = await api<{ reply: string }>('/api/ai/chat', { method: 'POST', body: JSON.stringify({ message: input }) });
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, AI is temporarily unavailable.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">AI Assistant</h1>
      <p className="text-gray-500 mb-8">Ask me about products, orders, or anything else!</p>
      <div className="bg-white rounded-2xl border border-pastel-green/20 shadow-sm overflow-hidden">
        <div className="h-[400px] overflow-y-auto p-6 space-y-4">
          {messages.length === 0 && <p className="text-gray-400 text-center mt-16">Start a conversation...</p>}
          {messages.map((m, i) => (
            <div key={i} className={m.role === 'user' ? 'text-right' : ''}>
              <span className={`inline-block p-3 rounded-2xl max-w-[80%] text-sm ${
                m.role === 'user' ? 'bg-primary-100 text-primary-900' : 'bg-gray-100 text-gray-800'
              }`}>{m.content}</span>
            </div>
          ))}
          {loading && <div className="text-gray-400 text-sm">Thinking...</div>}
        </div>
        <div className="p-4 border-t border-pastel-green/20 flex gap-3">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask me anything..." className="flex-1 p-3 border border-gray-200 rounded-full text-sm outline-none focus:ring-2 focus:ring-primary-300 pl-5" />
          <button onClick={send} className="bg-primary-500 text-white px-6 rounded-full text-sm font-medium hover:bg-primary-600 transition">Send</button>
        </div>
      </div>
    </div>
  );
}
