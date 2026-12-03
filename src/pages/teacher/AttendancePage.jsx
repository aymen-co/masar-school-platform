import { useEffect, useState } from 'react';
import { Check, Clock, XCircle } from 'lucide-react';
import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { Td, Th } from '../../components/Table.jsx';
import { ATTENDANCE_LABEL } from '../../lib/format.js';

const TONES = { present: 'green', late: 'amber', absent: 'red' };

export default function AttendancePage({ classes, attendance, actions, notify }) {
  const [classCode, setClassCode] = useState(attendance?.classCode ?? classes[0] ?? '');
  const records = attendance?.records ?? [];

  useEffect(() => {
    if (classCode && attendance?.classCode !== classCode) {
      actions.loadAttendance(classCode).catch(() => notify('تعذّر تحميل كشف الحضور.'));
    }
  }, [classCode]);

  const mark = async (studentId, status) => {
    try {
      await actions.markAttendance(studentId, status);
    } catch {
      notify('تعذّر تسجيل الحضور.');
    }
  };

  return (
    <div>
      <PageHeader
        title="تسجيل الحضور"
        desc="اضغط لتغيير حالة الطالب"
        action={
          <select
            value={classCode}
            onChange={(event) => setClassCode(event.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
          >
            {classes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        }
      />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <Th>الطالب</Th>
              <Th>الحالة</Th>
              <Th>تغيير</Th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.studentId} className="border-b border-slate-50 last:border-0">
                <Td className="font-medium text-slate-900">{record.name}</Td>
                <Td>
                  <Badge tone={record.status ? TONES[record.status] : 'slate'}>
                    {record.status ? ATTENDANCE_LABEL[record.status] : 'لم يُسجل'}
                  </Badge>
                </Td>
                <Td>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => mark(record.studentId, 'present')}
                      className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => mark(record.studentId, 'late')}
                      className="p-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                    >
                      <Clock size={14} />
                    </button>
                    <button
                      onClick={() => mark(record.studentId, 'absent')}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <XCircle size={14} />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
