import React, { useState, useEffect } from 'react';
import {
  FiActivity,
  FiTrendingUp,
  FiAward,
  FiTarget,
  FiCheckCircle,
  FiTag,
  FiDisc,
  FiRefreshCw,
  FiDollarSign,
} from 'react-icons/fi';
import StatsCard from '../../components/StatsCard';
import api, { extractList } from '../../api';
import type { AnalyticsData, Spin } from '../../types';

const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [spins, setSpins] = useState<Spin[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [analyticsRes, spinsRes] = await Promise.all([
        api.get<AnalyticsData>('/admin/analytics'),
        api.get('/admin/spins'),
      ]);
      setAnalytics(analyticsRes.data);
      setSpins(extractList<Spin>(spinsRes.data));
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Compute offer distribution from spin logs
  const offerCounts: { [name: string]: number } = {};
  spins.forEach((s) => {
    const name = s.result || (s.offerId as any)?.name || 'Reward';
    offerCounts[name] = (offerCounts[name] || 0) + 1;
  });

  const sortedOfferDistribution = Object.entries(offerCounts)
    .map(([name, count]) => ({
      name,
      count,
      percent: spins.length > 0 ? Math.round((count / spins.length) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-gray-900">
            Campaign & Store Analytics
          </h1>
          <p className="text-gray-500 text-sm">
            Conversion metrics, reward distribution, and footfall analysis for THE EYE LAND OPTICALS
          </p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="p-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-600 self-start sm:self-auto transition-colors"
          title="Refresh Metrics"
        >
          <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatsCard
          title="Total Spins Recorded"
          value={analytics?.totalSpins ?? 0}
          icon={<FiDisc className="w-6 h-6" />}
          color="bg-indigo-600"
          subtitle="Customer interactions"
        />
        <StatsCard
          title="Coupons Generated"
          value={analytics?.totalCoupons ?? 0}
          icon={<FiTag className="w-6 h-6" />}
          color="bg-gold-500"
          subtitle="One per customer verified"
        />
        <StatsCard
          title="Store Redemptions"
          value={analytics?.redeemedCoupons ?? 0}
          icon={<FiCheckCircle className="w-6 h-6" />}
          color="bg-emerald-600"
          subtitle="Redeemed at billing counter"
        />
        <StatsCard
          title="Conversion Rate"
          value={analytics?.redemptionRate ? `${analytics.redemptionRate}` : '0%'}
          icon={<FiTrendingUp className="w-6 h-6" />}
          color="bg-amber-600"
          subtitle="Spin-to-store conversion"
        />
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reward Distribution Chart */}
        <div className="card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Reward Win Distribution</h3>
              <p className="text-xs text-gray-500">Breakdown of offers won across all spins</p>
            </div>
            <FiAward className="w-5 h-5 text-gold-500" />
          </div>

          {sortedOfferDistribution.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              No spin distribution data recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5 pt-2">
              {sortedOfferDistribution.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-gray-800">{item.name}</span>
                    <span className="text-gray-500">
                      {item.count} spins ({item.percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gold-500 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Spins per Campaign Breakdown */}
        <div className="card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Spins by Campaign</h3>
              <p className="text-xs text-gray-500">Total customer engagement by promotional campaign</p>
            </div>
            <FiTarget className="w-5 h-5 text-indigo-600" />
          </div>

          {(!analytics?.spinsPerCampaign || analytics.spinsPerCampaign.length === 0) ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              No campaign spin data recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5 pt-2">
              {analytics.spinsPerCampaign.map((camp, idx) => {
                const total = analytics.totalSpins || 1;
                const percent = Math.round((camp.count / total) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-800">{camp.campaignName}</span>
                      <span className="text-indigo-600">
                        {camp.count} spins ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
