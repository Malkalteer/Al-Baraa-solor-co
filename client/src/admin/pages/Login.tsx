import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, LogIn, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Login: React.FC = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from || '/admin';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-700 to-primary-900 p-4">
      <form onSubmit={submit} className="bg-white dark:bg-dark-card rounded-3xl shadow-2xl p-8 w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-3"><Sun className="text-white" size={30} /></div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">لوحة التحكم</h1>
          <p className="text-sm text-gray-500">البراء للطاقة الشمسية</p>
        </div>
        <label className="label" htmlFor="email">البريد الإلكتروني</label>
        <input id="email" type="email" dir="ltr" className="input mb-4" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
        <label className="label" htmlFor="password">كلمة المرور</label>
        <input id="password" type="password" dir="ltr" className="input mb-5" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        {error && <div className="mb-4 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-xl p-3 text-sm font-bold">{error}</div>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />} دخول</button>
      </form>
    </div>
  );
};

export default Login;
