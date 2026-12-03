import { useState } from 'react';
import { Send } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';

export default function ChatPage({ messages, actions, notify }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setBusy(true);
    try {
      await actions.sendSchoolMessage(text);
      setInput('');
    } catch {
      notify('تعذّر إرسال الرسالة.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="التواصل مع المدرسة" desc="إدارة مدرسة النور الدولية" />
      <Card padded={false} className="flex flex-col h-[480px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.sender === 'parent' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                  message.sender === 'parent' ? 'bg-slate-100 text-slate-800' : 'bg-blue-700 text-white'
                }`}
              >
                {message.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 p-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && send()}
            placeholder="اكتب رسالتك..."
            className="flex-1 bg-slate-50 rounded-xl px-3 py-2.5 text-sm outline-none"
          />
          <button
            onClick={send}
            disabled={busy}
            className="bg-blue-700 text-white p-2.5 rounded-xl hover:bg-blue-800 disabled:opacity-60"
          >
            <Send size={16} />
          </button>
        </div>
      </Card>
    </div>
  );
}
