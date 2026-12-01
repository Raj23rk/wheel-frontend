import React, { useState, useEffect } from 'react';
import {
  FiSearch,
  FiList,
  FiDownload,
  FiRefreshCw,
  FiCheckCircle,
  FiClock,
  FiUser,
  FiPhone,
} from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import api, { extractList } from '../../api';
import type { Spin, Campaign } from '../../types';
import { formatDateTime } from '../../utils/helpers';
import { getLocalCustomers } from '../../utils/customerStorage';

const SpinsPage: React.FC = () => {
  const [spins, setSpins] = useState<Spin[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState<string>('all');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [spinsRes, campaignsRes] = await Promise.all([
        api.get('/admin/spins').catch(() => ({ data: [] })),
        api.get('/admin/campaigns').catch(() => ({ data: [] })),
      ]);
      const list = extractList<Spin>(spinsRes.data);

      // Merge local storage leads if any are missing
      const localLeads = getLocalCustomers();
      localLeads.forEach((lead) => {
        const found = list.find((s: any) => s.customerPhone === lead.phone && (s.couponId?.code || s.coupon?.code) === lead.couponCode);
        if (!found) {
          list.push({
            _id: lead._id,
            customerName: lead.name,
            customerPhone: lead.phone,
            customerEmail: lead.email,
            createdAt: lead.createdAt,
            campaign: { name: lead.campaignName } as any,
            result: lead.prizeWon,
            coupon: { code: lead.couponCode, redeemed: lead.isRedeemed } as any,
          });
        }
      });

      // Sort newest first
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      setSpins(list);
      setCampaigns(extractList<Campaign>(campaignsRes.data));
    } catch (err) {
      console.error('Failed to load spins history', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredSpins = spins.filter((s) => {
    const nameMatch = (s.customerName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const contact = s.customerEmail || s.customerPhone || '';
    const contactMatch = contact.toLowerCase().includes(searchTerm.toLowerCase());
    const resultMatch = (s.result || (s.offerId as any)?.name || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesSearch = nameMatch || contactMatch || resultMatch;

    if (!matchesSearch) return false;

    if (selectedCampaign !== 'all') {
      const campId = (s.campaignId as any)?._id || s.campaignId || (s.campaign as any)?._id || s.campaign;
      if (campId !== selectedCampaign) return false;
    }

    return true;
  });

  const handleExportCSV = () => {
    if (filteredSpins.length === 0) return;
    const headers = ['Date & Time', 'Customer Name', 'Mobile Number', 'Email', 'Campaign', 'Reward Won', 'Coupon Code'];
    const rows = filteredSpins.map((s) => [
      formatDateTime(s.createdAt),
      s.customerName || 'Customer',
      s.customerPhone ? `+91 ${s.customerPhone}` : '—',
      s.customerEmail || '—',
      (s.campaignId as any)?.name || (s.campaign as any)?.name || 'Campaign',
      s.result || (s.offerId as any)?.name || 'Offer',
      (s.couponId as any)?.code || (s.coupon as any)?.code || '—',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.map((val) => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `the_eye_land_spins_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      key: 'createdAt',
      header: 'Spin Date & Time',
      render: (s: Spin) => (
        <span className="text-xs text-gray-600 font-medium">
          {formatDateTime(s.createdAt)}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer Details',
      render: (s: Spin) => (
        <div className="space-y-0.5">
          <div className="font-semibold text-gray-900 text-xs">
            {s.customerName || 'Valued Customer'}
          </div>
          <div className="font-mono text-xs text-navy-800 flex items-center gap-1">
            <FiPhone className="w-3 h-3 text-indigo-500" />
            <span>{s.customerPhone ? `+91 ${s.customerPhone}` : s.customerEmail || '—'}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'campaign',
      header: 'Campaign',
      render: (s: Spin) => (
        <span className="text-xs text-gray-700 font-medium">
          {(s.campaignId as any)?.name || (s.campaign as any)?.name || 'Campaign'}
        </span>
      ),
    },
    {
      key: 'result',
      header: 'Won Reward',
      render: (s: Spin) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gold-100 text-gold-800">
          {s.result || (s.offerId as any)?.name || 'Won Prize'}
        </span>
      ),
    },
    {
      key: 'coupon',
      header: 'Generated Coupon',
      render: (s: Spin) => {
        const code = (s.couponId as any)?.code || (s.coupon as any)?.code;
        const isRedeemed = (s.couponId as any)?.redeemed || (s.coupon as any)?.redeemed;
        return code ? (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded border text-gray-800 font-bold">
              {code}
            </span>
            {isRedeemed && (
              <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-medium">
                Redeemed
              </span>
            )}
          </div>
        ) : (
          <span className="text-xs text-gray-400">—</span>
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
            Customer Spin History
          </h1>
          <p className="text-gray-500 text-sm">
            Complete audit trail of all customer wheel spins and issued rewards
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={filteredSpins.length === 0}
            className="btn-secondary inline-flex items-center gap-2 text-sm py-2.5 px-4"
          >
            <FiDownload className="w-4 h-4" /> Export to CSV
          </button>
          <button
            onClick={fetchData}
            className="p-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600 transition-colors"
            title="Refresh"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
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
            placeholder="Search by customer name, phone, email or reward..."
            className="input-field text-sm pl-10 py-2 bg-gray-50/50"
          />
        </div>

        {/* Campaign Filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-gray-500 uppercase">Campaign:</label>
          <select
            value={selectedCampaign}
            onChange={(e) => setSelectedCampaign(e.target.value)}
            className="input-field text-xs py-1.5 bg-gray-50/50 w-48"
          >
            <option value="all">All Campaigns ({spins.length})</option>
            {campaigns.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        columns={columns}
        data={filteredSpins}
        loading={loading}
        emptyMessage="No customer spin history found."
        keyExtractor={(item) => item._id}
      />
    </div>
  );
};

export default SpinsPage;
