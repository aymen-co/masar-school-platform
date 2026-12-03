import { useRef, useState } from 'react';
import { FileText } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { Td, Th } from '../../components/Table.jsx';
import { FEE_LABEL } from '../../lib/format.js';

// Reads a two-column CSV (name,class) exported from a spreadsheet.
function parseCsv(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, '')))
    .map(([name, classCode]) => ({ name, classCode }))
    .filter((row) => row.name && row.classCode);
}

export default function StudentsPage({ students, actions, notify }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const importFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const rows = parseCsv(await file.text());
      if (!rows.length) {
        notify('الملف فاضي أو الصيغة غير صحيحة (اسم,فصل).');
        return;
      }
      const imported = await actions.importStudents(rows);
      notify(`تم استيراد ${imported} طالب بنجاح ✅`);
    } catch (error) {
      const details = error?.details ? Object.values(error.details)[0] : null;
      notify(details || 'تعذّر استيراد الملف.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="الطلاب"
        desc={`${students.length} طالب مسجل`}
        action={
          <>
            <input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={importFile} />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={busy}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-slate-50 disabled:opacity-60"
            >
              <FileText size={16} /> استيراد الطلاب من ملف
            </button>
          </>
        }
      />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <Th>الاسم</Th>
              <Th>الفصل</Th>
              <Th>الحضور</Th>
              <Th>المعدل</Th>
              <Th>المصروفات</Th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{student.name}</Td>
                <Td>{student.classCode}</Td>
                <Td>{student.attendance}%</Td>
                <Td>{student.average}%</Td>
                <Td>
                  <Badge tone={student.feesStatus === 'paid' ? 'green' : 'red'}>
                    {FEE_LABEL[student.feesStatus]}
                  </Badge>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
