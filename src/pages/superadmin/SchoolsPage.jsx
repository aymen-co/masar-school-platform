import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import Modal from '../../components/Modal.jsx';
import { Td, Th } from '../../components/Table.jsx';
import { PLAN_LABEL, SCHOOL_STATUS_LABEL } from '../../lib/format.js';

export default function SchoolsPage({ schools, actions, notify }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', studentsCount: '', plan: 'basic' });
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!form.name.trim()) return;
    setBusy(true);
    try {
      await actions.addSchool({
        name: form.name.trim(),
        studentsCount: Number(form.studentsCount) || 0,
        plan: form.plan,
      });
      setForm({ name: '', studentsCount: '', plan: 'basic' });
      setOpen(false);
      notify('تمت إضافة المدرسة بنجاح ✅');
    } catch {
      notify('تعذّر حفظ المدرسة، راجع البيانات.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="المدارس"
        desc={`${schools.length} مدرسة مشتركة`}
        action={
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-blue-800"
          >
            <PlusCircle size={16} /> إضافة مدرسة
          </button>
        }
      />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <Th>اسم المدرسة</Th>
              <Th>عدد الطلاب</Th>
              <Th>الباقة</Th>
              <Th>الحالة</Th>
              <Th>تاريخ الانتهاء</Th>
            </tr>
          </thead>
          <tbody>
            {schools.map((school) => (
              <tr key={school.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{school.name}</Td>
                <Td>{school.studentsCount}</Td>
                <Td>{PLAN_LABEL[school.plan]}</Td>
                <Td>
                  <Badge tone={school.status === 'active' ? 'green' : 'red'}>
                    {SCHOOL_STATUS_LABEL[school.status]}
                  </Badge>
                </Td>
                <Td className="text-slate-400">{school.expiresOn}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} title="إضافة مدرسة جديدة">
        <div className="space-y-3">
          <input
            placeholder="اسم المدرسة"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <input
            placeholder="عدد الطلاب المتوقع"
            type="number"
            min="0"
            value={form.studentsCount}
            onChange={(event) => setForm({ ...form, studentsCount: event.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />
          <select
            value={form.plan}
            onChange={(event) => setForm({ ...form, plan: event.target.value })}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="basic">الباقة الأساسية</option>
            <option value="pro">الباقة الاحترافية</option>
          </select>
          <button
            onClick={save}
            disabled={busy}
            className="w-full bg-blue-700 text-white font-medium py-2.5 rounded-xl hover:bg-blue-800 mt-2 disabled:opacity-60"
          >
            حفظ المدرسة
          </button>
        </div>
      </Modal>
    </div>
  );
}
