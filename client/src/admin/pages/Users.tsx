import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import { ROLE_LABELS } from '../../lib/constants';
import { fmtDate } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { Field, Modal, PageTitle, Spinner, Toggle, useToast } from '../components/ui';
import type { Role, User } from '../../types';

const empty = { name: '', email: '', phone: '', role: 'sales' as Role, active: true, password: '' };

const Users: React.FC = () => {
  const { user: me } = useAuth();
  const [list, setList] = useState<User[] | null>(null);
  const [edit, setEdit] = useState<(typeof empty & { _id?: string }) | null>(null);
  const [err, setErr] = useState('');
  const { toast, toastNode } = useToast();
  const load = () => api.get<User[]>('/api/admin/users').then(setList);
  useEffect(() => { load(); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!edit) return;
    setErr('');
    try {
      const { _id, password, ...rest } = edit;
      const body = password ? { ...rest, password } : rest;
      if (_id) await api.put(`/api/admin/users/${_id}`, body);
      else await api.post('/api/admin/users', body);
      setEdit(null);
      toast('تم الحفظ');
      load();
    } catch (e2) {
      setErr((e2 as Error).message);
    }
  };

  const remove = async (u: User) => {
    if (!confirm(`حذف المستخدم ${u.name}؟`)) return;
    try {
      await api.del(`/api/admin/users/${u._id}`);
      load();
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  return (
    <>
      <PageTitle title="المستخدمون" subtitle="حسابات فريق العمل وصلاحياتهم" actions={<button onClick={() => { setErr(''); setEdit({ ...empty }); }} className="btn-primary btn-sm"><Plus size={16} /> مستخدم جديد</button>} />
      <div className="card p-4 mb-5 text-sm text-gray-600 dark:text-gray-300 grid md:grid-cols-3 gap-3">
        <div><b>مدير:</b> كامل الصلاحيات (المحتوى، الإعدادات، المستخدمين).</div>
        <div><b>مبيعات:</b> الطلبات والزبائن والكفالات.</div>
        <div><b>فني:</b> يرى الطلبات المسندة إليه فقط ويحدّث حالتها.</div>
      </div>
      {!list ? <Spinner /> : (
        <div className="card divide-y divide-gray-100 dark:divide-gray-800">
          {list.map((u) => (
            <div key={u._id} className={`flex items-center gap-4 p-4 ${u.active ? '' : 'opacity-50'}`}>
              <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 flex items-center justify-center font-bold shrink-0">{u.name.charAt(0)}</div>
              <div className="flex-1 min-w-0">
                <div className="font-bold">{u.name} {u._id === me?._id && <span className="text-xs text-gray-400">(أنت)</span>}</div>
                <div className="text-xs text-gray-500 truncate" dir="ltr">{u.email}</div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800">{ROLE_LABELS[u.role]}</span>
              <span className="text-xs text-gray-400 hidden md:block">آخر دخول: {u.lastLoginAt ? fmtDate(u.lastLoginAt, true) : '—'}</span>
              <button onClick={() => { setErr(''); setEdit({ ...empty, ...u, phone: u.phone || '', password: '' }); }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="تعديل"><Pencil size={16} /></button>
              {u._id !== me?._id && <button onClick={() => remove(u)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" aria-label="حذف"><Trash2 size={16} /></button>}
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?._id ? 'تعديل مستخدم' : 'مستخدم جديد'}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            <Field label="الاسم"><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required /></Field>
            <Field label="البريد الإلكتروني (للدخول)"><input type="email" dir="ltr" className="input" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} required /></Field>
            <Field label="الهاتف"><input dir="ltr" className="input" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="الصلاحية">
              <select className="input" value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as Role })}>
                {(Object.keys(ROLE_LABELS) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </Field>
            <Field label={edit._id ? 'كلمة مرور جديدة (اتركها فارغة لعدم التغيير)' : 'كلمة المرور'} hint="8 أحرف على الأقل">
              <input type="password" dir="ltr" className="input" value={edit.password} onChange={(e) => setEdit({ ...edit, password: e.target.value })} required={!edit._id} minLength={8} autoComplete="new-password" />
            </Field>
            <Toggle checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} label="الحساب مفعل" />
            {err && <div className="text-sm text-red-600 font-bold">{err}</div>}
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setEdit(null)} className="btn-outline">إلغاء</button><button className="btn-primary">حفظ</button></div>
          </form>
        )}
      </Modal>
      {toastNode}
    </>
  );
};

export default Users;
