import React, { useState, useEffect } from 'react';
import {
  FiUsers,
  FiSearch,
  FiDownload,
  FiRefreshCw,
  FiPhone,
  FiMail,
  FiMessageCircle,
  FiCopy,
  FiCheckCircle,
  FiClock,
  FiTag,
  FiGift,
  FiCalendar,
} from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import StatsCard from '../../components/StatsCard';
import api, { extractList } from '../../api';
import type { CustomerRegistration, Spin } from '../../types';
import { formatDateTime, formatDate, copyToClipboard } from '../../utils/helpers';
import { getLocalCustomers } from '../../utils/customerStorage';

const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'redeemed' | 'pending'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week'>('all');
  const [copiedNotice, setCopiedNotice] = useState('');

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      // 1. Try to fetch from backend customer endpoint
      let apiCustomers: CustomerRegistration[] = [];
      try {
        const res = await api.get('/admin/customers');
        apiCustomers = extractList<CustomerRegistration>(res.data);
      } catch {
        // If /admin/customers not implemented on server yet, map from /admin/spins
        try {
          const spinsRes = await api.get('/admin/spins');
          const spinsList = extractList<Spin>(spinsRes.data);
          apiCustomers = spinsList.map((s: any) => ({
            _id: s._id,
            name: s.customerName || (s.couponId as any)?.customerName || 'Customer',
            phone: s.customerPhone || '',
            email: s.customerEmail || '',
            createdAt: s.createdAt,
            campaignName: (s.campaignId as any)?.name || (s.campaign as any)?.name || 'Campaign',
            prizeWon: s.result || (s.offerId as any)?.name || 'Offer',
            couponCode: (s.couponId as any)?.code || (s.coupon as any)?.code || '',
            isRedeemed: !!((s.couponId as any)?.redeemed || (s.coupon as any)?.redeemed),
          }));
        } catch (spinErr) {
          console.warn('Could not fetch spins from API:', spinErr);
        }
      }

      // 2. Fetch local storage customer registrations
      const localCustomers = getLocalCustomers();

      // 3. Merge API and Local leads without duplicates
      const seen = new Set<string>();
      const combined: CustomerRegistration[] = [];

      // Combine both sources
      for (const item of [...apiCustomers, ...localCustomers]) {
        const uniqueKey = (item.phone || item.email || item._id) + (item.couponCode || '');
        if (!seen.has(uniqueKey) && (item.phone || item.email || item.name)) {
          seen.add(uniqueKey);
          combined.push(item);
        }
      }

      // Sort newest first
      combined.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setCustomers(combined);
    } catch (err) {
      console.error('Error fetching registered customers:', err);
      setCustomers(getLocalCustomers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Filtered customer leads
  const filteredCustomers = customers.filter((c) => {
    const search = searchTerm.toLowerCase();
    const nameMatch = (c.name || '').toLowerCase().includes(search);
    const phoneMatch = (c.phone || '').toLowerCase().includes(search);
    const emailMatch = (c.email || '').toLowerCase().includes(search);
    const couponMatch = (c.couponCode || '').toLowerCase().includes(search);
    const prizeMatch = (c.prizeWon || '').toLowerCase().includes(search);

    const matchesSearch = nameMatch || phoneMatch || emailMatch || couponMatch || prizeMatch;
    if (!matchesSearch) return false;

    // Status filter
    if (statusFilter === 'redeemed' && !c.isRedeemed) return false;
    if (statusFilter === 'pending' && c.isRedeemed) return false;

    // Date filter
    if (dateFilter === 'today') {
      const isToday = new Date(c.createdAt).toDateString() === new Date().toDateString();
      if (!isToday) return false;
    } else if (dateFilter === 'week') {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      if (new Date(c.createdAt) < sevenDaysAgo) return false;
    }

    return true;
  });

  // Export leads to CSV
  const handleExportCSV = () => {
    if (filteredCustomers.length === 0) return;

    const headers = [
      'Customer Name',
      'Mobile Number',
      'Email Address',
      'Registration Date & Time',
      'Campaign',
      'Prize Won',
      'Coupon Code',
      'Redeemed Status',
    ];

    const rows = filteredCustomers.map((c) => [
      c.name || 'Customer',
      c.phone ? `+91 ${c.phone}` : '—',
      c.email || '—',
      formatDateTime(c.createdAt),
      c.campaignName || 'Store Promotion',
      c.prizeWon || 'Prize',
      c.couponCode || '—',
      c.isRedeemed ? 'Redeemed' : 'Valid (Pending)',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `the_eye_land_registered_customers_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy all phone numbers for WhatsApp/SMS bulk campaigns
  const handleCopyNumbers = async () => {
    const phones = filteredCustomers
      .map((c) => c.phone.replace(/\D/g, ''))
      .filter((p) => p.length >= 10);

    const text = phones.join(', ');
    await copyToClipboard(text);
    setCopiedNotice(`Copied ${phones.length} phone numbers!`);
    setTimeout(() => setCopiedNotice(''), 3000);
  };

  // Stats calculation
  const totalRegistered = customers.length;
  const registeredToday = customers.filter(
    (c) => new Date(c.createdAt).toDateString() === new Date().toDateString()
  ).length;
  const totalRedeemed = customers.filter((c) => c.isRedeemed).length;
  const totalCouponsIssued = customers.filter((c) => c.couponCode).length;

  const columns = [
    {
      key: 'name',
      header: 'Customer Details',
      render: (item: CustomerRegistration) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-navy-800 text-white font-bold flex items-center justify-center text-xs shadow-sm">
            {(item.name || 'C').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold text-gray-900 text-sm">
              {item.name || 'Customer'}
            </div>
            <div className="text-[11px] text-gray-500">
              Registered: {formatDateTime(item.createdAt)}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Mobile / WhatsApp',
      render: (item: CustomerRegistration) => (
        <div className="space-y-1">
          <div className="font-mono text-xs font-bold text-navy-900 flex items-center gap-1.5">
            <FiPhone className="w-3.5 h-3.5 text-indigo-600" />
            <span>{item.phone ? `+91 ${item.phone}` : '—'}</span>
          </div>
          {item.phone && (
            <div className="flex items-center gap-2 text-[11px]">
              <a
                href={`tel:+91${item.phone.replace(/\D/g, '')}`}
                className="text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Call
              </a>
              <span className="text-gray-300">•</span>
              <a
                href={`https://wa.me/91${item.phone.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(item.name || 'Customer')},%20greetings%20from%20THE%20EYE%20LAND%20OPTICALS!`}
                target="_blank"
                rel="noreferrer"
                className="text-emerald-600 hover:text-emerald-800 font-medium"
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
        <div className="text-xs">
          {item.email && !item.email.includes('@customer.eyeland') ? (
            <a
              href={`mailto:${item.email}`}
              className="text-gray-700 hover:text-indigo-600 flex items-center gap-1 font-mono"
            >
              <FiMail className="w-3.5 h-3.5 text-gray-400" />
              <span>{item.email}</span>
            </a>
          ) : (
            <span className="text-gray-400 font-mono text-[11px]">Not provided</span>
          )}
        </div>
      ),
    },
    {
      key: 'prizeWon',
      header: 'Won Reward',
      render: (item: CustomerRegistration) => (
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gold-100 text-gold-800">
            <FiGift className="w-3 h-3 text-gold-600" />
            {item.prizeWon || 'Store Discount'}
          </span>
          <div className="text-[10px] text-gray-400 mt-0.5 truncate max-w-[150px]">
            {item.campaignName}
          </div>
        </div>
      ),
    },
    {
      key: 'couponCode',
      header: 'Coupon Code & Status',
      render: (item: CustomerRegistration) => (
        <div className="space-y-1">
          {item.couponCode ? (
            <div className="font-mono text-xs font-bold bg-gray-100 text-gray-800 px-2 py-0.5 rounded border inline-block">
              {item.couponCode}
            </div>
          ) : (
            <span className="text-gray-400 text-xs">—</span>
          )}
          <div>
            {item.isRedeemed ? (
              <span className="inline-flex items-center gap-1 text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full font-bold">
                <FiCheckCircle className="w-3 h-3" /> Claimed at Counter
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-bold">
                Valid (Pending)
              </span>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-gray-900 flex items-center gap-2.5">
            <FiUsers className="w-7 h-7 text-indigo-600" />
            <span>Registered Customers & Contact Details</span>
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            View total people registered, full contact phone & email details, and exported leads
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {copiedNotice && (
            <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-lg font-semibold animate-fade-in">
              {copiedNotice}
            </span>
          )}
          <button
            onClick={handleCopyNumbers}
            disabled={filteredCustomers.length === 0}
            className="btn-secondary inline-flex items-center gap-1.5 text-xs py-2.5 px-3.5"
            title="Copy all phone numbers for WhatsApp broadcast"
          >
            <FiCopy className="w-3.5 h-3.5" /> Copy Phone Numbers
          </button>
          <button
            onClick={handleExportCSV}
            disabled={filteredCustomers.length === 0}
            className="btn-primary inline-flex items-center gap-1.5 text-xs py-2.5 px-3.5"
            title="Download CSV spreadsheet of all registered customers"
          >
            <FiDownload className="w-4 h-4" /> Export Contacts (CSV)
          </button>
          <button
            onClick={fetchCustomers}
            className="p-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600 transition-colors"
            title="Refresh Leads"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Registered People"
          value={totalRegistered}
          icon={<FiUsers className="w-6 h-6" />}
          color="bg-indigo-600"
          subtitle="Total verified customer leads"
        />
        <StatsCard
          title="Registered Today"
          value={registeredToday}
          icon={<FiClock className="w-6 h-6" />}
          color="bg-emerald-600"
          subtitle="New signups in the last 24 hrs"
        />
        <StatsCard
          title="Total Vouchers Issued"
          value={totalCouponsIssued}
          icon={<FiGift className="w-6 h-6" />}
          color="bg-gold-500"
          subtitle="Discounts & gifts awarded"
        />
        <StatsCard
          title="Claimed at Billing"
          value={totalRedeemed}
          icon={<FiCheckCircle className="w-6 h-6" />}
          color="bg-blue-600"
          subtitle="Redeemed in-store coupons"
        />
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
            placeholder="Search by customer name, mobile, email or coupon..."
            className="input-field text-sm pl-10 py-2 bg-gray-50/50"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Status Filters */}
          <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
            {(['all', 'pending', 'redeemed'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-md font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-white text-gray-900 shadow-sm font-semibold'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {st === 'all' ? `All (${customers.length})` : st}
              </button>
            ))}
          </div>

          {/* Date Filter */}
          <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50">
            {(['all', 'today', 'week'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDateFilter(d)}
                className={`px-3 py-1.5 rounded-md font-medium capitalize transition-colors ${
                  dateFilter === d
                    ? 'bg-white text-gray-900 shadow-sm font-semibold'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {d === 'all' ? 'All Dates' : d === 'today' ? 'Today' : 'Past 7 Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contact Details Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-gray-500 px-1">
          <span>Showing {filteredCustomers.length} registered customers</span>
          <span>Click customer mobile number to Call or WhatsApp directly</span>
        </div>

        <DataTable
          columns={columns}
          data={filteredCustomers}
          loading={loading}
          emptyMessage="No registered customers found. Customer sign-ups from the spin wheel form will appear here!"
          keyExtractor={(item) => item._id}
        />
      </div>
    </div>
  );
};

export default CustomersPage;

