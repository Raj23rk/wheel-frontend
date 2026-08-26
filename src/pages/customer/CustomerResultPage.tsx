import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiEye, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import CouponCard from '../../components/CouponCard';
import api from '../../api';
import type { Coupon } from '../../types';

const CustomerResultPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCoupon = async () => {
      if (!code) return;
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/admin/coupons/${code}`);
        setCoupon(res.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Coupon not found or invalid.');
      } finally {
        setLoading(false);
      }
    };

    fetchCoupon();
  }, [code]);

  return (
    <div className="min-h-screen bg-app-gradient flex flex-col justify-between py-8 px-4">
      {/* Brand Header */}
      <header className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full border border-white/20 backdrop-blur-sm">
          <FiEye className="w-5 h-5 text-gold-400" />
          <span className="font-display font-bold tracking-widest text-sm text-white">
            THE EYE LAND
          </span>
        </div>
        <h1 className="text-3xl font-display font-extrabold text-white">
          Coupon Details
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center my-6 max-w-md mx-auto w-full">
        {loading ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-gold-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-white font-medium">Looking up coupon...</p>
          </div>
        ) : error || !coupon ? (
          <div className="glass-card text-center space-y-4 w-full">
            <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto" />
            <h2 className="text-xl font-bold text-white">Coupon Not Found</h2>
            <p className="text-white/70 text-sm">{error || 'Please verify your coupon code.'}</p>
            <Link to="/" className="btn-primary inline-flex items-center gap-2 text-sm">
              <FiArrowLeft className="w-4 h-4" /> Go to Spin & Win
            </Link>
          </div>
        ) : (
          <div className="w-full space-y-4 animate-fade-in">
            <CouponCard
              coupon={{
                code: coupon.code,
                expiresAt: coupon.expiresAt,
              }}
              offer={{
                name: (coupon.offerId as any)?.name || (coupon.offer as any)?.name || 'Store Voucher',
                description: (coupon.offerId as any)?.description || '',
                discountType: (coupon.offerId as any)?.discountType || 'percentage',
                discountValue: (coupon.offerId as any)?.discountValue || 0,
                terms: (coupon.offerId as any)?.terms || '',
              }}
            />

            <div className="text-center">
              <Link to="/" className="text-white/60 hover:text-white text-xs underline">
                Return to Spin & Win
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center text-white/40 text-xs pt-4 border-t border-white/10">
        <p>© 2026 THE EYE LAND Optical & Vision Center</p>
      </footer>
    </div>
  );
};

export default CustomerResultPage;
