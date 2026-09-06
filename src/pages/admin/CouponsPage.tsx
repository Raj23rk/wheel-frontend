import React, { useState, useEffect } from 'react';
import {
  FiSearch,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiCheck,
  FiUser,
  FiExternalLink,
  FiRefreshCw,
} from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import api, { extractList } from '../../api';
import type { Coupon } from '../../types';
import { formatDate, formatDateTime, getDiscountLabel } from '../../utils/helpers';

const CouponsPage: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'redeemed' | 'expired'>('all');

  // Redeem modal state
  const [isRedeemModalOpen, setIsRedeemModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [cashierName, setCashierName] = useState('Store Cashier');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState('');

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/coupons');
      setCoupons(extractList<Coupon>(res.data));
    } catch (err) {
      console.error('Failed to load coupons', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const openRedeemModal = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setCashierName('Store Cashier');
    setRedeemError('');
    setIsRedeemModalOpen(true);
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoupon) return;

    setRedeeming(true);
    setRedeemError('');
    try {
      await api.post(`/admin/coupons/${selectedCoupon.code}/redeem`, {
        redeemedBy: cashierName,
      });
      setIsRedeemModalOpen(false);
      fetchCoupons();
    } catch (err: any) {
      setRedeemError(err.response?.data?.message || 'Failed to redeem coupon');
    } finally {
      setRedeeming(false);
    }
  };

  // Filter coupons based on search and status
  const filteredCoupons = coupons.filter((c) => {
    const codeMatch = c.code.toLowerCase().includes(searchTerm.toLowerCase());
    const contactMatch = (c.customerEmail || c.customerPhone || '').toLowerCase().includes(searchTerm.toLowerCase());
    const offerName = ((c.offerId as any)?.name || (c.offer as any)?.name || '').toLowerCase();
    const matchesSearch = codeMatch || contactMatch || offerName.includes(searchTerm.toLowerCase());

    const isExpired = new Date(c.expiresAt) < new Date();
    const isRedeemed = c.redeemed || c.status === 'redeemed';
    const isValid = !isRedeemed && !isExpired;

    if (!matchesSearch) return false;

    if (statusFilter === 'valid') return isValid;
    if (statusFilter === 'redeemed') return isRedeemed;
    if (statusFilter === 'expired') return isExpired && !isRedeemed;

    return true;
  });

  const columns = [
    {
      key: 'code',
      header: 'Coupon Code',
      render: (c: Coupon) => (
        <div>
          <span className="font-mono font-bold text-sm text-navy-900 bg-gray-100 px-2 py-1 rounded border">
            {c.code}
          </span>
          <div className="text-[11px] text-gray-400 mt-1">
            Issued: {formatDate(c.createdAt || '')}
          </div>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (c: Coupon) => (
        <span className="font-mono font-medium text-navy-800 text-xs">
          {c.customerEmail || (c.customerPhone ? `+91 ${c.customerPhone}` : '—')}
        </span>
      ),
    },
    {
      key: 'offer',
      header: 'Assigned Reward',
      render: (c: Coupon) => {
        const off = (c.offerId as any) || (c.offer as any);
        return (
          <div>
            <div className="font-semibold text-gray-900 text-sm">{off?.name || 'Discount Offer'}</div>
            {off?.discountType && (
              <span className="inline-block mt-0.5 text-[11px] font-bold text-gold-700 bg-gold-50 px-1.5 py-0.5 rounded border border-gold-200">
                {getDiscountLabel(off.discountType, off.discountValue)}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (c: Coupon) => {
        const isExpired = new Date(c.expiresAt) < new Date();
        const isRedeemed = c.redeemed || c.status === 'redeemed';

        if (isRedeemed) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              <FiCheckCircle className="w-3.5 h-3.5" /> Redeemed
            </span>
          );
        }
        if (isExpired) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
              <FiXCircle className="w-3.5 h-3.5" /> Expired
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            <FiCheck className="w-3.5 h-3.5" /> Valid
          </span>
        );
      },
    },
    {
      key: 'redemptionInfo',
      header: 'Redeemed Details',
      render: (c: Coupon) => {
        if (!c.redeemed && c.status !== 'redeemed') {
          return <span className="text-xs text-gray-400">Expires {formatDate(c.expiresAt)}</span>;
        }
        return (
          <div className="text-xs text-gray-600">
            <div>At: {c.redeemedAt ? formatDateTime(c.redeemedAt) : 'In-store'}</div>
            <div className="text-[11px] text-gray-400">By: {c.redeemedBy || 'Staff'}</div>
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Action',
      render: (c: Coupon) => {
        const isExpired = new Date(c.expiresAt) < new Date();
        const isRedeemed = c.redeemed || c.status === 'redeemed';

        if (isRedeemed) {
          return <span className="text-xs text-gray-400 font-medium">Claimed</span>;
        }
        if (isExpired) {
          return <span className="text-xs text-red-400">Expired</span>;
        }

        return (
          <button
            onClick={() => openRedeemModal(c)}
            className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1 shadow-sm"
          >
            <FiCheck className="w-3.5 h-3.5" /> Redeem Now
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-gray-900">
            Coupons & In-Store Redemption
          </h1>
          <p className="text-gray-500 text-sm">
            Cashier verification, search customer vouchers, and mark store redemptions
          </p>
        </div>
        <button
          onClick={fetchCoupons}
          className="p-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600 self-start sm:self-auto transition-colors"
          title="Refresh"
        >
          <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Coupon Code, Email or Phone..."
            className="input-field text-sm pl-10 py-2 bg-gray-50/50"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['all', 'valid', 'redeemed', 'expired'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st} ({st === 'all' ? coupons.length : coupons.filter((c) => {
                const isExp = new Date(c.expiresAt) < new Date();
                const isRed = c.redeemed || c.status === 'redeemed';
                if (st === 'valid') return !isRed && !isExp;
                if (st === 'redeemed') return isRed;
                if (st === 'expired') return isExp && !isRed;
                return false;
              }).length})
            </button>
          ))}
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={filteredCoupons}
        loading={loading}
        emptyMessage="No matching coupons found."
        keyExtractor={(item) => item._id}
      />

      {/* Instant Redeem Modal */}
      {selectedCoupon && (
        <Modal
          isOpen={isRedeemModalOpen}
          onClose={() => setIsRedeemModalOpen(false)}
          title={`Redeem Coupon: ${selectedCoupon.code}`}
          size="md"
        >
          <form onSubmit={handleRedeem} className="space-y-4">
            {redeemError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{redeemError}</div>
            )}

            {/* Reward Summary */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Customer:</span>
                <span className="font-mono font-bold text-navy-800">
                  {selectedCoupon.customerEmail || (selectedCoupon.customerPhone ? `+91 ${selectedCoupon.customerPhone}` : '—')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Reward:</span>
                <span className="font-bold text-gray-900">
                  {(selectedCoupon.offerId as any)?.name || (selectedCoupon.offer as any)?.name || 'Reward'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>Coupon Expiry:</span>
                <span>{formatDate(selectedCoupon.expiresAt)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Cashier / Staff Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={cashierName}
                  onChange={(e) => setCashierName(e.target.value)}
                  placeholder="e.g. Rajkumar / Store Desk 1"
                  className="input-field text-sm pl-9"
                  required
                />
              </div>
            </div>

            <p className="text-xs text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              ⚠️ Once redeemed, this coupon code cannot be used again by the customer.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsRedeemModalOpen(false)}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={redeeming}
                className="btn-primary text-sm py-2 px-6"
              >
                {redeeming ? 'Redeeming...' : 'Confirm Store Redemption'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default CouponsPage;
