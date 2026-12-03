import Card from '../../components/Card.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Badge from '../../components/Badge.jsx';
import { Td, Th } from '../../components/Table.jsx';
import { DELIVERY_LABEL } from '../../lib/format.js';

export default function TeachersPage({ teachers }) {
  return (
    <div>
      <PageHeader title="المدرسون" desc={`${teachers.length} معلم`} />
      <Card padded={false}>
        <table className="w-full">
          <thead className="border-b border-slate-100">
            <tr>
              <Th>الاسم</Th>
              <Th>المادة</Th>
              <Th>الحالة</Th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((teacher) => (
              <tr key={teacher.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <Td className="font-medium text-slate-900">{teacher.name}</Td>
                <Td>{teacher.subject}</Td>
                <Td>
                  <Badge tone={teacher.deliveryStatus === 'on_time' ? 'green' : 'amber'}>
                    {DELIVERY_LABEL[teacher.deliveryStatus]}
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
