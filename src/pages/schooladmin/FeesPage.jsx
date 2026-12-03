import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { Td, Th } from '../../components/Table.jsx';
import { FEE_LABEL } from '../../lib/format.js';

export default function FeesPage({ students }) {
  return (
    <div>
      <PageHeader title="المصروفات والفواتير" desc="متابعة الأقساط والمدفوعات" />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <Th>الطالب</Th>
              <Th>الفصل</Th>
              <Th>حالة السداد</Th>
              <Th>المستحق</Th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{student.name}</Td>
                <Td>{student.classCode}</Td>
                <Td>
                  <Badge tone={student.feesStatus === 'paid' ? 'green' : 'red'}>
                    {FEE_LABEL[student.feesStatus]}
                  </Badge>
                </Td>
                <Td className="text-slate-500">{student.feesDue} ج.م</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
