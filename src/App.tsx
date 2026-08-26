import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';

// Customer Pages
import CustomerQrLandingPage from './pages/customer/CustomerQrLandingPage';
import CustomerSpinPage from './pages/customer/CustomerSpinPage';
import CustomerResultPage from './pages/customer/CustomerResultPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import CampaignsPage from './pages/admin/CampaignsPage';
import WheelsPage from './pages/admin/WheelsPage';
import OffersPage from './pages/admin/OffersPage';
import CouponsPage from './pages/admin/CouponsPage';
import SpinsPage from './pages/admin/SpinsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

function App() {
  return (
    <Routes>
      {/* Customer In-Store QR & Spin Routes */}
      <Route path="/" element={<CustomerQrLandingPage />} />
      <Route path="/qr" element={<CustomerQrLandingPage />} />
      <Route path="/qr/:campaignId" element={<CustomerQrLandingPage />} />
      <Route path="/spin" element={<CustomerSpinPage />} />
      <Route path="/spin/:campaignId" element={<CustomerSpinPage />} />
      <Route path="/campaign/:campaignId" element={<CustomerSpinPage />} />
      <Route path="/coupon/:code" element={<CustomerResultPage />} />
      <Route path="/result/:code" element={<CustomerResultPage />} />

      {/* Admin Auth Route */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin Protected Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="campaigns" element={<CampaignsPage />} />
        <Route path="wheels" element={<WheelsPage />} />
        <Route path="offers" element={<OffersPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="spins" element={<SpinsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
