import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { SiteProvider } from './context/SiteContext';
import PublicLayout from './components/PublicLayout';
import Home from './pages/Home';

const Projects = lazy(() => import('./pages/Projects'));
const Products = lazy(() => import('./pages/Products'));
const OrderPage = lazy(() => import('./pages/OrderPage'));
const TrackPage = lazy(() => import('./pages/TrackPage'));
const MaintenancePage = lazy(() => import('./pages/MaintenancePage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

const Fallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center"><Loader2 className="animate-spin text-primary-500" size={36} /></div>
);

const App: React.FC = () => (
  <ThemeProvider>
    <SiteProvider>
      <BrowserRouter>
        <Suspense fallback={<Fallback />}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/products" element={<Products />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="/track" element={<TrackPage />} />
              <Route path="/maintenance" element={<MaintenancePage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SiteProvider>
  </ThemeProvider>
);

export default App;
