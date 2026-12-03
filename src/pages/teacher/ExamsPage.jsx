import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import { scheduleLabel } from '../../lib/format.js';

function defaultSlot() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setHours(10, 0, 0, 0);
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function TeacherExamsPage({ exams, classes, actions, notify }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subject: 'علوم',
    classCode: classes[0] ?? '',
    durationMinutes: 15,
    scheduledAt: defaultSlot(),
  });

  const save = async () => {
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await actions.createExam({
        ...form,
        title: form.title.trim(),
        durationMinutes: Number(form.durationMinutes),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
      });
      setOpen(false);
      notify('تم إنشاء الامتحان بنجاح ✅');
    } catch (error) {
      const details = error?.details ? Object.values(error.details)[0] : null;
      notify(details || 'تعذّر إنشاء الامتحان.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="الامتحانات"
        desc={`${exams.length} امتحان`}
        action={
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800"
          >
            <PlusCircle size={16} /> إنشاء امتحان
          </button>
        }
      />
      <div className="space-y-3">
        {exams.map((exam) => (
          <Card key={exam.id}>
            <div className="flex items-center justify-between mb-2">
              <p className="font-medium text-slate-900">{exam.title}</p>
              <Badge tone="blue">{exam.questionCount} سؤال</Badge>
            </div>
            <p className="text-xs text-slate-400">
              {exam.subject} · فصل {exam.classCode} · المدة {exam.durationMinutes} دقيقة · {scheduleLabel(exam.scheduledAt)}
            </p>
          </Card>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="إنشاء امتحان جديد" wide>
        <div className="space-y-3">
          <input
            placeholder="عنوان الامتحان"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              min="1"
              placeholder="المدة (دقيقة)"
              value={form.durationMinutes}
              onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
            <input
              type="datetime-local"
              value={form.scheduledAt}
              onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })}
              className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500">
            الامتحان يُنشأ بدون أسئلة. أضف الأسئلة عبر <code dir="ltr">POST /api/exams</code> مع الحقل
            <code dir="ltr"> questions</code> قبل أن يبدأ الطلاب.
          </div>
          <button
            onClick={save}
            disabled={busy}
            className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2 disabled:opacity-60"
          >
            حفظ الامتحان
          </button>
        </div>
      </Modal>
    </div>
  );
}
