import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';

// Customer Pages
import CustomerLandingPage from './pages/customer/CustomerLandingPage';
import CustomerQrLandingPage from './pages/customer/CustomerQrLandingPage';
import CustomerResultPage from './pages/customer/CustomerResultPage';

// Admin Pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import DashboardPage from './pages/admin/DashboardPage';
import CustomersPage from './pages/admin/CustomersPage';
import GalleryPage from './pages/admin/GalleryPage';
import CampaignsPage from './pages/admin/CampaignsPage';
import WheelsPage from './pages/admin/WheelsPage';
import OffersPage from './pages/admin/OffersPage';
import CouponsPage from './pages/admin/CouponsPage';
import SpinsPage from './pages/admin/SpinsPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

function App() {
  return (
    <Routes>
      {/* Customer In-Store Landing & Spin Routes */}
      <Route path="/" element={<CustomerLandingPage />} />
      <Route path="/spin" element={<CustomerLandingPage />} />
      <Route path="/spin/:campaignId" element={<CustomerLandingPage />} />
      <Route path="/campaign/:campaignId" element={<CustomerLandingPage />} />

      {/* Counter Kiosk Display Standee */}
      <Route path="/qr" element={<CustomerQrLandingPage />} />
      <Route path="/qr/:campaignId" element={<CustomerQrLandingPage />} />

      {/* Prize / Coupon Direct Link */}
      <Route path="/coupon/:code" element={<CustomerResultPage />} />
      <Route path="/result/:code" element={<CustomerResultPage />} />

      {/* Admin Auth Route */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin Protected Routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="gallery" element={<GalleryPage />} />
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
