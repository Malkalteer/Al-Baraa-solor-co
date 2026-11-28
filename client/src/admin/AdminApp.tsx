import React from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import AdminLayout, { RequireRole } from './AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Customers from './pages/Customers';
import Users from './pages/Users';
import Profile from './pages/Profile';
import SettingsPage from './pages/SettingsPage';
import CrudPage from './pages/CrudPage';
import { contentConfigs, warrantyConfig } from './pages/contentConfigs';

const ContentRoute: React.FC = () => {
  const { type = '' } = useParams();
  const config = contentConfigs[type];
  if (!config) return <Navigate to="/admin" replace />;
  return <CrudPage key={type} config={config} />;
};

const AdminApp: React.FC = () => (
  <AuthProvider>
    <Routes>
      <Route path="login" element={<Login />} />
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="customers" element={<RequireRole roles={['admin', 'sales']}><Customers /></RequireRole>} />
        <Route path="warranties" element={<RequireRole roles={['admin', 'sales']}><CrudPage config={warrantyConfig} /></RequireRole>} />
        <Route path="content/:type" element={<RequireRole roles={['admin']}><ContentRoute /></RequireRole>} />
        <Route path="settings" element={<RequireRole roles={['admin']}><SettingsPage /></RequireRole>} />
        <Route path="users" element={<RequireRole roles={['admin']}><Users /></RequireRole>} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  </AuthProvider>
);

export default AdminApp;
