import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Search, Phone } from 'lucide-react';
import { api, qs } from '../../lib/api';
import { fmtDate, fmtPhone } from '../../lib/format';
import { waLink } from '../../lib/whatsapp';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Empty, PageTitle, Spinner } from '../components/ui';

interface Customer { _id: string; name: string; governorate: string; city: string; orders: number; completed: number; lastOrderAt: string; lastOrderNumber: string; lastOrderId: string }

const Customers: React.FC = () => {
  const [list, setList] = useState<Customer[] | null>(null);
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    setList(null);
    api.get<Customer[]>(`/api/admin/customers${qs({ q: query })}`).then(setList).catch(() => setList([]));
  }, [query]);

  return (
    <>
      <PageTitle title="الزبائن" subtitle={list ? `${list.length} زبون (مجمعين حسب رقم الهاتف)` : undefined} actions={<a href={`/api/admin/customers/export.csv${qs({ q: query })}`} className="btn-outline btn-sm"><Download size={16} /> تصدير Excel</a>} />
      <form onSubmit={(e) => { e.preventDefault(); setQuery(q.trim()); }} className="relative mb-4 max-w-md">
        <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input py-2 pr-10" placeholder="بحث بالاسم أو الهاتف أو المحافظة..." value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      {!list ? <Spinner /> : list.length === 0 ? <Empty text="لا يوجد زبائن بعد" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-gray-500 bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="text-right p-3">الاسم</th><th className="text-right p-3">الهاتف</th><th className="text-right p-3 hidden md:table-cell">المنطقة</th>
                <th className="p-3">الطلبات</th><th className="p-3 hidden sm:table-cell">مكتملة</th><th className="text-right p-3 hidden lg:table-cell">آخر طلب</th><th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {list.map((c) => (
                <tr key={c._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="p-3 font-bold">{c.name}</td>
                  <td className="p-3 text-gray-600 dark:text-gray-300 whitespace-nowrap" dir="ltr">{fmtPhone(c._id)}</td>
                  <td className="p-3 hidden md:table-cell text-gray-600 dark:text-gray-300">{[c.governorate, c.city].filter(Boolean).join(' - ') || '-'}</td>
                  <td className="p-3 text-center font-bold">{c.orders}</td>
                  <td className="p-3 text-center hidden sm:table-cell">{c.completed}</td>
                  <td className="p-3 hidden lg:table-cell"><Link to={`/admin/orders/${c.lastOrderId}`} className="text-primary-600 font-bold" dir="ltr">{c.lastOrderNumber}</Link> <span className="text-xs text-gray-400">{fmtDate(c.lastOrderAt)}</span></td>
                  <td className="p-3">
                    <div className="flex gap-1 justify-end">
                      <a href={waLink(c._id, `مرحباً ${c.name}`)} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-[#25D366] hover:bg-green-50 dark:hover:bg-green-900/20" aria-label="واتساب"><WhatsAppIcon size={18} /></a>
                      <a href={`tel:+${c._id}`} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="اتصال"><Phone size={18} /></a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default Customers;
