import React, { useState } from 'react';
import { api } from '../../lib/api';
import { Field, PageTitle, useToast } from '../components/ui';

const Profile: React.FC = () => {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [err, setErr] = useState('');
  const { toast, toastNode } = useToast();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (f.newPassword !== f.confirm) return setErr('كلمتا المرور غير متطابقتين');
    try {
      await api.post('/api/auth/password', { currentPassword: f.currentPassword, newPassword: f.newPassword });
      setF({ currentPassword: '', newPassword: '', confirm: '' });
      toast('تم تغيير كلمة المرور');
    } catch (e2) {
      setErr((e2 as Error).message);
    }
  };
  return (
    <>
      <PageTitle title="تغيير كلمة المرور" />
      <form onSubmit={submit} className="card p-6 max-w-md space-y-4">
        <Field label="كلمة المرور الحالية"><input type="password" dir="ltr" className="input" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} required autoComplete="current-password" /></Field>
        <Field label="كلمة المرور الجديدة" hint="8 أحرف على الأقل"><input type="password" dir="ltr" className="input" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} required minLength={8} autoComplete="new-password" /></Field>
        <Field label="تأكيد كلمة المرور"><input type="password" dir="ltr" className="input" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} required autoComplete="new-password" /></Field>
        {err && <div className="text-sm text-red-600 font-bold">{err}</div>}
        <button className="btn-primary">حفظ</button>
      </form>
      {toastNode}
    </>
  );
};

export default Profile;
