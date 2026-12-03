import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import { dueLabel, homeworkStatus } from '../../lib/format.js';

export default function HomeworkPage({ homework, classes, actions, notify }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: '', subject: 'رياضيات', classCode: classes[0] ?? '', dueIn: 'today' });

  const publish = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await actions.createHomework({ ...form, title: form.title.trim() });
      setForm({ title: '', subject: 'رياضيات', classCode: classes[0] ?? '', dueIn: 'today' });
      setOpen(false);
      notify('تم نشر الواجب بنجاح ✅');
    } catch (error) {
      const details = error?.details ? Object.values(error.details)[0] : null;
      notify(details || 'تعذّر نشر الواجب.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="الواجبات"
        desc={`${homework.length} واجب منشور`}
        action={
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800"
          >
            <PlusCircle size={16} /> إنشاء واجب
          </button>
        }
      />
      <div className="space-y-3">
        {homework.map((item) => (
          <Card key={item.id} className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-400 mt-1">
                {item.subject} · فصل {item.classCode} · موعد التسليم: {dueLabel(item.dueOn)}
              </p>
            </div>
            <Badge tone={homeworkStatus(item.dueOn) === 'due' ? 'amber' : 'blue'}>
              {homeworkStatus(item.dueOn) === 'due' ? 'مستحق' : 'قادم'}
            </Badge>
          </Card>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="إنشاء واجب جديد">
        <div className="space-y-3">
          <input
            placeholder="عنوان الواجب"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.classCode}
              onChange={(event) => setForm({ ...form, classCode: event.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              {classes.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <select
              value={form.dueIn}
              onChange={(event) => setForm({ ...form, dueIn: event.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="today">اليوم</option>
              <option value="tomorrow">غدًا</option>
              <option value="next-week">الأسبوع القادم</option>
            </select>
          </div>
          <div className="border border-dashed border-slate-300 rounded-xl p-4 text-center text-xs text-slate-400">
            📎 إرفاق ملف PDF أو رابط يوتيوب غير مفعّل في هذا الإصدار
          </div>
          <button
            onClick={publish}
            disabled={busy}
            className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2 disabled:opacity-60"
          >
            نشر الواجب
          </button>
        </div>
      </Modal>
    </div>
  );
}
