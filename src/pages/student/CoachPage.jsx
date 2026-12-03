import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';

const QUICK = [
  { label: 'ساعدني في الواجب', text: 'ساعدني في الواجب' },
  { label: 'اعمل لي خطة مراجعة', text: 'اعمل لي خطة مراجعة' },
  { label: 'نتيجة الامتحان', text: 'عايز أعرف نتيجة الامتحان' },
];

export default function CoachPage({ coach, actions, notify }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [coach.length]);

  const send = async (text) => {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    try {
      await actions.sendCoachMessage(value);
      setInput('');
    } catch {
      notify('تعذّر إرسال الرسالة.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title="المدرّب الذكي" desc="مساعد مذاكرة بردود جاهزة حسب الكلمات المفتاحية" />
      <Card padded={false} className="flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {coach.map((message) => (
            <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                  message.sender === 'user' ? 'bg-slate-100 text-slate-800' : 'bg-blue-700 text-white'
                }`}
              >
                {message.text}
              </div>
            </div>
          ))}
          {coach.length <= 2 && (
            <div className="flex justify-end gap-2 flex-wrap">
              {QUICK.map((item) => (
                <button
                  key={item.label}
                  onClick={() => send(item.text)}
                  className="bg-blue-50 text-blue-700 text-xs font-medium px-3 py-2 rounded-xl hover:bg-blue-100"
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div className="flex items-center gap-2 border-t border-slate-100 p-3">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && send(input)}
            placeholder="اكتب رسالتك..."
            className="flex-1 bg-slate-50 rounded-xl px-3 py-2.5 text-sm outline-none"
          />
          <button
            onClick={() => send(input)}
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
