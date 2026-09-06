import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiTarget,
  FiGift,
  FiTag,
  FiCheckCircle,
  FiActivity,
  FiPlus,
  FiDisc,
  FiRefreshCw,
  FiEye,
  FiClock,
} from 'react-icons/fi';
import StatsCard from '../../components/StatsCard';
import DataTable from '../../components/DataTable';
import api, { extractList } from '../../api';
import type { AnalyticsData, Spin } from '../../types';
import { formatDateTime } from '../../utils/helpers';

const DashboardPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentSpins, setRecentSpins] = useState<Spin[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, spinsRes] = await Promise.all([
        api.get<AnalyticsData>('/admin/analytics'),
        api.get('/admin/spins'),
      ]);
      setAnalytics(analyticsRes.data);
      setRecentSpins(extractList<Spin>(spinsRes.data).slice(0, 8)); // Top 8 recent spins
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const spinColumns = [
    {
      key: 'createdAt',
      header: 'Time',
      render: (item: Spin) => (
        <span className="text-xs text-gray-500">{formatDateTime(item.createdAt)}</span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (item: Spin) => (
        <span className="font-mono font-medium text-navy-800 text-xs">
          {item.customerEmail || (item.customerPhone ? `+91 ${item.customerPhone}` : '—')}
        </span>
      ),
    },
    {
      key: 'campaign',
      header: 'Campaign',
      render: (item: Spin) => (
        <span className="text-sm text-gray-700 font-medium">
          {(item.campaignId as any)?.name || (item.campaign as any)?.name || 'Campaign'}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Won Reward',
      render: (item: Spin) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gold-100 text-gold-800">
          {item.result || (item.offerId as any)?.name || 'Offer'}
        </span>
      ),
    },
    {
      key: 'coupon',
      header: 'Coupon Code',
      render: (item: Spin) => {
        const code = (item.couponId as any)?.code || (item.coupon as any)?.code;
        return code ? (
          <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-700 border">
            {code}
          </span>
        ) : (
          <span className="text-gray-400 text-xs">—</span>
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
            Store Performance Dashboard
          </h1>
          <p className="text-gray-500 text-sm">
            Real-time analytics for THE EYE LAND OPTICALS promotional campaigns
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchData}
            className="p-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600 transition-colors"
            title="Refresh Data"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/admin/campaigns"
            className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <FiPlus className="w-4 h-4" /> New Campaign
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Lucky Spins"
          value={analytics?.totalSpins ?? 0}
          icon={<FiDisc className="w-6 h-6" />}
          color="bg-indigo-600"
          subtitle="Total customer wheel engagements"
        />
        <StatsCard
          title="Coupons Generated"
          value={analytics?.totalCoupons ?? 0}
          icon={<FiTag className="w-6 h-6" />}
          color="bg-gold-500"
          subtitle="Issued to verified customers"
        />
        <StatsCard
          title="Coupons Redeemed"
          value={analytics?.redeemedCoupons ?? 0}
          icon={<FiCheckCircle className="w-6 h-6" />}
          color="bg-emerald-600"
          subtitle="Claimed at store billing counter"
        />
        <StatsCard
          title="Redemption Rate"
          value={analytics?.redemptionRate ? `${analytics.redemptionRate}` : '0%'}
          icon={<FiActivity className="w-6 h-6" />}
          color="bg-amber-600"
          subtitle="Conversion rate from spin to sale"
        />
      </div>

      {/* Middle section: Top performing offer & Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Offer Highlight */}
        <div className="card bg-gradient-to-br from-navy-800 to-navy-900 text-white p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gold-400 uppercase tracking-wider">
                Most Popular Reward
              </span>
              <FiGift className="w-6 h-6 text-gold-400" />
            </div>
            <h3 className="text-xl font-bold mt-3 text-white">
              {analytics?.topOffer?.name || 'No spin data yet'}
            </h3>
            <p className="text-sm text-white/70 mt-1">
              {analytics?.topOffer
                ? `Won ${analytics.topOffer.count} times by customers`
                : 'Customer rewards will appear here once spins begin.'}
            </p>
          </div>

          <div className="pt-4 mt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>Campaign Activity: Active</span>
            <Link to="/admin/analytics" className="text-gold-400 hover:text-gold-300 font-medium">
              View Detailed Breakdown →
            </Link>
          </div>
        </div>

        {/* Quick Management Shortcuts */}
        <div className="card lg:col-span-2 p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-1">Quick Actions</h3>
            <p className="text-xs text-gray-500 mb-4">Manage wheels, campaigns, and store checkout redemptions</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/admin/campaigns"
                className="p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group bg-gray-50/50"
              >
                <FiTarget className="w-5 h-5 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="font-semibold text-sm text-gray-900">Campaigns</h4>
                <p className="text-xs text-gray-500 mt-0.5">Manage store promotions & QR codes</p>
              </Link>

              <Link
                to="/admin/wheels"
                className="p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group bg-gray-50/50"
              >
                <FiDisc className="w-5 h-5 text-gold-600 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="font-semibold text-sm text-gray-900">Wheel Builder</h4>
                <p className="text-xs text-gray-500 mt-0.5">Design segments & probabilities</p>
              </Link>

              <Link
                to="/admin/coupons"
                className="p-4 rounded-xl border border-gray-200 hover:border-gold-500 hover:shadow-md transition-all group bg-gray-50/50"
              >
                <FiTag className="w-5 h-5 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="font-semibold text-sm text-gray-900">Cashier Redeem</h4>
                <p className="text-xs text-gray-500 mt-0.5">Verify & redeem customer coupons</p>
              </Link>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Customer Spin Page:</span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
            >
              <FiEye className="w-3.5 h-3.5" /> Preview Live Customer Spin Page
            </a>
          </div>
        </div>
      </div>

      {/* Recent Spins Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Live Customer Activity</h2>
            <p className="text-xs text-gray-500">Latest spin logs & awarded coupon codes</p>
          </div>
          <Link
            to="/admin/spins"
            className="text-xs font-semibold text-gold-600 hover:text-gold-700"
          >
            View All Spins →
          </Link>
        </div>

        <DataTable
          columns={spinColumns}
          data={recentSpins}
          loading={loading}
          emptyMessage="No customer spins recorded yet. Share campaign QR codes in-store to get started!"
          keyExtractor={(item) => item._id}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
