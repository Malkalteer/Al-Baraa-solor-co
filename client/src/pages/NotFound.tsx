import React from 'react';
import { Link } from 'react-router-dom';
import { SunDim } from 'lucide-react';

const NotFound: React.FC = () => (
  <div className="pt-40 pb-24 text-center container-x">
    <SunDim size={72} className="mx-auto text-yellow-400 mb-4" />
    <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-3">الصفحة غير موجودة</h1>
    <p className="text-gray-500 mb-8">ربما تم نقل الصفحة أو أن الرابط غير صحيح.</p>
    <Link to="/" className="btn-primary">العودة للرئيسية</Link>
  </div>
);

export default NotFound;
