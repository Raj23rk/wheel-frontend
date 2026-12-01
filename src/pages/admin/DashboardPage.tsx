import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiTarget,
  FiGift,
  FiTag,
  FiCheckCircle,
  FiActivity,
  FiPlus,
  FiDisc,
  FiRefreshCw,
  FiEye,
  FiPhone,
  FiMail,
  FiArrowRight,
} from 'react-icons/fi';
import StatsCard from '../../components/StatsCard';
import DataTable from '../../components/DataTable';
import api, { extractList } from '../../api';
import type { AnalyticsData, Spin, CustomerRegistration } from '../../types';
import { formatDateTime } from '../../utils/helpers';
import { getLocalCustomers } from '../../utils/customerStorage';

const DashboardPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [recentSpins, setRecentSpins] = useState<Spin[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<CustomerRegistration[]>([]);
  const [totalCustomerCount, setTotalCustomerCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, spinsRes] = await Promise.all([
        api.get<AnalyticsData>('/admin/analytics').catch(() => ({ data: null })),
        api.get('/admin/spins').catch(() => ({ data: [] })),
      ]);

      if (analyticsRes.data) {
        setAnalytics(analyticsRes.data);
      }

      const spinsList = extractList<Spin>(spinsRes.data);
      setRecentSpins(spinsList.slice(0, 6));

      // Fetch customers from storage and API
      const localLeads = getLocalCustomers();
      let combinedLeads = [...localLeads];

      // Convert spins with customer data
      spinsList.forEach((s: any) => {
        if (s.customerPhone || s.customerEmail || s.customerName) {
          const already = combinedLeads.find(
            (c) => c.phone === s.customerPhone && c.couponCode === (s.couponId?.code || s.coupon?.code)
          );
          if (!already) {
            combinedLeads.push({
              _id: s._id,
              name: s.customerName || (s.couponId as any)?.customerName || 'Customer',
              phone: s.customerPhone || '',
              email: s.customerEmail || '',
              createdAt: s.createdAt,
              campaignName: (s.campaignId as any)?.name || 'Campaign',
              prizeWon: s.result || (s.offerId as any)?.name || 'Prize',
              couponCode: (s.couponId as any)?.code || (s.coupon as any)?.code || '',
              isRedeemed: !!((s.couponId as any)?.redeemed || (s.coupon as any)?.redeemed),
            });
          }
        }
      });

      // Sort newest first
      combinedLeads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setTotalCustomerCount(combinedLeads.length);
      setRecentCustomers(combinedLeads.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      const fallbackLeads = getLocalCustomers();
      setTotalCustomerCount(fallbackLeads.length);
      setRecentCustomers(fallbackLeads.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const customerColumns = [
    {
      key: 'name',
      header: 'Customer Name',
      render: (item: CustomerRegistration) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
            {(item.name || 'C').charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="font-semibold text-gray-900 text-sm block">
              {item.name || 'Customer'}
            </span>
            <span className="text-[11px] text-gray-400">
              {formatDateTime(item.createdAt)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone / WhatsApp',
      render: (item: CustomerRegistration) => (
        <div className="space-y-0.5">
          <span className="font-mono text-xs font-bold text-navy-900 block">
            {item.phone ? `+91 ${item.phone}` : '—'}
          </span>
          {item.phone && (
            <div className="flex items-center gap-1.5 text-[10px]">
              <a
                href={`tel:+91${item.phone.replace(/\D/g, '')}`}
                className="text-indigo-600 hover:underline font-medium"
              >
                Call
              </a>
              <span className="text-gray-300">•</span>
              <a
                href={`https://wa.me/91${item.phone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(item.name || 'Customer')},%20greetings%20from%20THE%20EYE%20LAND%20OPTICALS!`}
                target="_blank"
                rel="noreferrer"
                className="text-emerald-600 hover:underline font-medium"
              >
                WhatsApp
              </a>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email Address',
      render: (item: CustomerRegistration) => (
        <span className="font-mono text-xs text-gray-700">
          {item.email && !item.email.includes('@customer.eyeland') ? item.email : '—'}
        </span>
      ),
    },
    {
      key: 'prizeWon',
      header: 'Won Reward',
      render: (item: CustomerRegistration) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gold-100 text-gold-800">
          {item.prizeWon || 'Store Offer'}
        </span>
      ),
    },
    {
      key: 'couponCode',
      header: 'Coupon Code',
      render: (item: CustomerRegistration) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded border text-gray-800 font-bold">
            {item.couponCode || '—'}
          </span>
          {item.isRedeemed && (
            <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-medium">
              Redeemed
            </span>
          )}
        </div>
      ),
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
            Real-time analytics & registered customer leads for THE EYE LAND OPTICALS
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
            to="/admin/customers"
            className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <FiUsers className="w-4 h-4" /> View All Registered Customers
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Registered People"
          value={totalCustomerCount}
          icon={<FiUsers className="w-6 h-6" />}
          color="bg-indigo-600"
          subtitle="Total verified customer leads"
        />
        <StatsCard
          title="Lucky Spins Played"
          value={analytics?.totalSpins ?? totalCustomerCount}
          icon={<FiDisc className="w-6 h-6" />}
          color="bg-purple-600"
          subtitle="Wheel spin engagements"
        />
        <StatsCard
          title="Coupons Generated"
          value={analytics?.totalCoupons ?? totalCustomerCount}
          icon={<FiTag className="w-6 h-6" />}
          color="bg-gold-500"
          subtitle="Issued to customers"
        />
        <StatsCard
          title="Coupons Redeemed"
          value={analytics?.redeemedCoupons ?? 0}
          icon={<FiCheckCircle className="w-6 h-6" />}
          color="bg-emerald-600"
          subtitle="Claimed at store billing counter"
        />
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Most Popular Reward */}
        <div className="card bg-gradient-to-br from-navy-800 to-navy-900 text-white p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gold-400 uppercase tracking-wider">
                Most Popular Reward
              </span>
              <FiGift className="w-6 h-6 text-gold-400" />
            </div>
            <h3 className="text-xl font-bold mt-2 text-white">
              {analytics?.topOffer?.name || '30% Offer on Spectical'}
            </h3>
            <p className="text-xs text-white/70 mt-1">
              {analytics?.topOffer
                ? `Won ${analytics.topOffer.count} times by customers`
                : 'Top picked prize by store customers'}
            </p>
          </div>
          <div className="pt-3 mt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>Promotion Status: Active</span>
            <Link to="/admin/analytics" className="text-gold-400 hover:text-gold-300 font-medium">
              View Analytics →
            </Link>
          </div>
        </div>

        {/* Lead Capture Shortcut */}
        <Link
          to="/admin/customers"
          className="card p-5 rounded-2xl border-2 border-indigo-100 hover:border-indigo-400 hover:shadow-lg transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <FiUsers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Registered Customer Contacts</h3>
            <p className="text-xs text-gray-500 mt-1">
              View full phone numbers, emails, export CSV, and connect on WhatsApp
            </p>
          </div>
          <span className="text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 mt-3">
            Open Customer Contacts List <FiArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>

        {/* Store Cashier Redemption Shortcut */}
        <Link
          to="/admin/coupons"
          className="card p-5 rounded-2xl border-2 border-emerald-100 hover:border-emerald-400 hover:shadow-lg transition-all group flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <FiCheckCircle className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Cashier Billing Redeem</h3>
            <p className="text-xs text-gray-500 mt-1">
              Verify customer vouchers and mark coupons redeemed at store checkout
            </p>
          </div>
          <span className="text-xs font-semibold text-emerald-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 mt-3">
            Go to Coupon Cashier Desk <FiArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
      </div>

      {/* Recent Registered Customers Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <FiUsers className="w-5 h-5 text-indigo-600" />
              <span>Latest Customer Registrations & Contact Details</span>
            </h2>
            <p className="text-xs text-gray-500">
              Recent customers who completed the registration form and played the lucky wheel
            </p>
          </div>
          <Link
            to="/admin/customers"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            View All ({totalCustomerCount}) →
          </Link>
        </div>

        <DataTable
          columns={customerColumns}
          data={recentCustomers}
          loading={loading}
          emptyMessage="No customer registrations recorded yet. Share the landing page or QR code in-store to collect customer leads!"
          keyExtractor={(item) => item._id}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
