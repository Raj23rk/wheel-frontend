import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiExternalLink,
  FiCheckCircle,
  FiXCircle,
  FiCopy,
  FiCheck,
  FiPrinter,
  FiDisc,
  FiDownload,
} from 'react-icons/fi';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import api, { extractList } from '../../api';
import type { Campaign, Wheel } from '../../types';
import { formatDate, toInputDate, copyToClipboard } from '../../utils/helpers';
import {
  downloadCleanQrPng,
  downloadBrandedStandeeCard,
  downloadSvgAsFile,
} from '../../utils/qrDownload';

const CampaignsPage: React.FC = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [activeQrCampaign, setActiveQrCampaign] = useState<Campaign | null>(null);
  const [copied, setCopied] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    wheelId: '',
    isActive: true,
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCampaignsAndWheels = async () => {
    setLoading(true);
    try {
      const [campRes, wheelsRes] = await Promise.all([
        api.get('/admin/campaigns'),
        api.get('/admin/wheels'),
      ]);
      setCampaigns(extractList<Campaign>(campRes.data));
      setWheels(extractList<Wheel>(wheelsRes.data));
    } catch (err) {
      console.error('Failed to load campaigns or wheels', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaignsAndWheels();
  }, []);

  const openCreateModal = () => {
    setSelectedCampaign(null);
    setFormData({
      name: '',
      description: '',
      startDate: toInputDate(new Date().toISOString()),
      endDate: toInputDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()),
      wheelId: wheels[0]?._id || '',
      isActive: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (camp: Campaign) => {
    setSelectedCampaign(camp);
    const wheelRef = camp.wheelId || camp.wheel;
    setFormData({
      name: camp.name,
      description: camp.description || '',
      startDate: toInputDate(camp.startDate),
      endDate: toInputDate(camp.endDate),
      wheelId: typeof wheelRef === 'object' ? (wheelRef as any)?._id : (wheelRef || ''),
      isActive: camp.isActive,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Campaign name is required');
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      setFormError('Start and end dates are required');
      return;
    }
    if (!formData.wheelId) {
      setFormError('Please select a spin wheel configuration');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        wheelId: formData.wheelId,
        isActive: formData.isActive,
      };

      if (selectedCampaign) {
        await api.put(`/admin/campaigns/${selectedCampaign._id}`, payload);
      } else {
        await api.post('/admin/campaigns', payload);
      }

      setIsModalOpen(false);
      fetchCampaignsAndWheels();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save campaign');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this campaign?')) return;
    try {
      await api.delete(`/admin/campaigns/${id}`);
      fetchCampaignsAndWheels();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete campaign');
    }
  };

  const handleToggleActive = async (camp: Campaign) => {
    try {
      await api.put(`/admin/campaigns/${camp._id}`, { isActive: !camp.isActive });
      fetchCampaignsAndWheels();
    } catch (err: any) {
      alert('Failed to update status');
    }
  };

  const openQrModal = (camp: Campaign) => {
    setActiveQrCampaign(camp);
    setIsQrModalOpen(true);
  };

  const getCampaignUrl = (campId: string) => {
    return `${window.location.origin}/spin/${campId}`;
  };

  const handleCopyLink = async (url: string) => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQrPng = () => {
    if (!activeQrCampaign) return;
    downloadCleanQrPng(
      'campaign-qr-canvas',
      `${activeQrCampaign.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_qr.png`,
      { title: `THE EYE LAND OPTICALS - ${activeQrCampaign.name}` }
    );
  };

  const handleDownloadStandee = () => {
    if (!activeQrCampaign) return;
    downloadBrandedStandeeCard({
      campaignName: activeQrCampaign.name,
      qrCanvasId: 'campaign-qr-canvas',
      startDate: formatDate(activeQrCampaign.startDate),
      endDate: formatDate(activeQrCampaign.endDate),
      filename: `${activeQrCampaign.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_standee.png`,
    });
  };

  const handleDownloadSvg = () => {
    if (!activeQrCampaign) return;
    downloadSvgAsFile(
      'campaign-qr-svg',
      `${activeQrCampaign.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_qr.svg`
    );
  };

  const columns = [
    {
      key: 'name',
      header: 'Campaign Name',
      render: (camp: Campaign) => (
        <div>
          <div className="font-semibold text-gray-900">{camp.name}</div>
          {camp.description && (
            <div className="text-xs text-gray-500 truncate max-w-xs">{camp.description}</div>
          )}
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Active Schedule',
      render: (camp: Campaign) => (
        <div className="text-xs text-gray-600">
          <div>From: <span className="font-medium text-gray-800">{formatDate(camp.startDate)}</span></div>
          <div>To: <span className="font-medium text-gray-800">{formatDate(camp.endDate)}</span></div>
        </div>
      ),
    },
    {
      key: 'wheel',
      header: 'Wheel Design',
      render: (camp: Campaign) => {
        const wheelObj = (camp.wheelId as any) || (camp.wheel as any);
        const title = wheelObj?.title || 'Default Wheel';
        const count = wheelObj?.segments?.length || 0;
        return (
          <div className="flex items-center gap-2">
            <FiDisc className="w-4 h-4 text-gold-500" />
            <div>
              <div className="text-xs font-semibold text-gray-800">{title}</div>
              <div className="text-[11px] text-gray-500">{count} segments configured</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (camp: Campaign) => (
        <button
          onClick={() => handleToggleActive(camp)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
            camp.isActive
              ? 'bg-green-100 text-green-800 hover:bg-green-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title="Click to toggle status"
        >
          {camp.isActive ? (
            <>
              <FiCheckCircle className="w-3.5 h-3.5 text-green-600" /> Active
            </>
          ) : (
            <>
              <FiXCircle className="w-3.5 h-3.5 text-gray-400" /> Inactive
            </>
          )}
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (camp: Campaign) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openQrModal(camp)}
            className="px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors inline-flex items-center gap-1"
            title="View QR Code & Links"
          >
            <FiExternalLink className="w-3.5 h-3.5" /> QR Code
          </button>
          <button
            onClick={() => openEditModal(camp)}
            className="p-1.5 text-gray-500 hover:text-navy-800 hover:bg-gray-100 rounded-md transition-colors"
            title="Edit Campaign"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(camp._id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete Campaign"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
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
            Promotional Campaigns
          </h1>
          <p className="text-gray-500 text-sm">
            Configure in-store QR campaigns and assign custom prize wheels
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4"
        >
          <FiPlus className="w-4 h-4" /> Create New Campaign
        </button>
      </div>

      {/* Campaigns Table */}
      <DataTable
        columns={columns}
        data={campaigns}
        loading={loading}
        emptyMessage="No campaigns created yet. Click 'Create New Campaign' to start!"
        keyExtractor={(item) => item._id}
      />

      {/* Create / Edit Campaign Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCampaign ? 'Edit Promotional Campaign' : 'Create New Promotional Campaign'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{formError}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Campaign Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Festive Summer Spin & Win 2026"
              className="input-field text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Description / Store Subtitle
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Scan & spin to win exclusive eyewear discounts & free testing"
              className="input-field text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                End Date *
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Assigned Spin Wheel Configuration *
            </label>
            {wheels.length === 0 ? (
              <p className="text-sm text-red-500">
                No wheels found. Please create a wheel configuration first in the Wheels page.
              </p>
            ) : (
              <select
                value={formData.wheelId}
                onChange={(e) => setFormData({ ...formData, wheelId: e.target.value })}
                className="input-field text-sm"
                required
              >
                <option value="">-- Select a Wheel Configuration --</option>
                {wheels.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.title} ({w.segments?.length || 0} segments)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="isActiveCamp"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
            />
            <label htmlFor="isActiveCamp" className="text-sm font-medium text-gray-700">
              Active (Customers can scan & spin immediately)
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary text-sm py-2 px-6"
            >
              {saving ? 'Saving...' : selectedCampaign ? 'Update Campaign' : 'Create Campaign'}
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Code & In-Store Standee Modal */}
      {activeQrCampaign && (
        <Modal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          title={`In-Store QR Code: ${activeQrCampaign.name}`}
          size="md"
        >
          <div className="text-center space-y-4 p-1">
            {/* Standee Preview Card */}
            <div className="bg-gradient-to-br from-navy-800 to-navy-900 text-white p-5 rounded-2xl shadow-xl space-y-3.5 max-w-sm mx-auto border border-gold-400/20">
              <div className="text-center space-y-1">
                <span className="text-[11px] uppercase tracking-widest text-gold-400 font-bold">
                  ★ THE EYE LAND OPTICALS ★
                </span>
                <h3 className="text-lg font-bold text-white leading-tight">{activeQrCampaign.name}</h3>
                <p className="text-xs text-white/75">Scan with phone camera to spin & win!</p>
              </div>

              {/* QR Image rendered locally via QRCodeCanvas */}
              <div className="bg-white p-3.5 rounded-xl inline-block shadow-lg border border-gold-400/30">
                <QRCodeCanvas
                  id="campaign-qr-canvas"
                  value={getCampaignUrl(activeQrCampaign._id)}
                  size={360}
                  level="H"
                  marginSize={1}
                  fgColor="#0f172a"
                  bgColor="#ffffff"
                  className="w-44 h-44 mx-auto rounded"
                />
                {/* Hidden SVG for vector download */}
                <div className="hidden">
                  <QRCodeSVG
                    id="campaign-qr-svg"
                    value={getCampaignUrl(activeQrCampaign._id)}
                    size={400}
                    level="H"
                    fgColor="#0f172a"
                    bgColor="#ffffff"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] text-gold-300 font-medium">
                  Valid: {formatDate(activeQrCampaign.startDate)} - {formatDate(activeQrCampaign.endDate)}
                </p>
                <p className="text-[10px] text-white/50">
                  Spin Wheel • Guaranteed Instant Discount
                </p>
              </div>
            </div>

            {/* Campaign URL Link Box */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-left">
              <p className="text-xs text-gray-500 font-medium mb-1">Direct Spin URL:</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getCampaignUrl(activeQrCampaign._id)}
                  className="input-field text-xs py-1.5 bg-white select-all font-mono"
                />
                <button
                  onClick={() => handleCopyLink(getCampaignUrl(activeQrCampaign._id))}
                  className="btn-secondary text-xs py-1.5 px-3 whitespace-nowrap inline-flex items-center gap-1"
                >
                  {copied ? <FiCheck className="w-3.5 h-3.5 text-green-500" /> : <FiCopy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Download Options */}
            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  className="w-full inline-flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 text-white font-semibold text-xs py-2.5 px-3 rounded-xl shadow-md transition-all active:scale-95"
                  title="Download clean QR code PNG for stickers or designs"
                >
                  <FiDownload className="w-4 h-4" /> Download QR Image (PNG)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadStandee}
                  className="w-full inline-flex items-center justify-center gap-2 bg-navy-800 hover:bg-navy-700 text-gold-300 hover:text-gold-200 font-semibold text-xs py-2.5 px-3 rounded-xl border border-gold-400/40 shadow-md transition-all active:scale-95"
                  title="Download complete branded counter standee poster"
                >
                  <FiDownload className="w-4 h-4" /> Download Standee Flyer
                </button>
              </div>

              {/* Auxiliary Actions */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 border-t border-gray-100">
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
                  title="Download vector SVG format for HD printing"
                >
                  <FiDownload className="w-3.5 h-3.5 text-gray-500" /> Download SVG
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3"
                >
                  <FiPrinter className="w-3.5 h-3.5" /> Print Standee
                </button>
                <a
                  href={getCampaignUrl(activeQrCampaign._id)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary inline-flex items-center gap-1.5 text-xs py-1.5 px-3 text-gold-600 hover:text-gold-700"
                >
                  <FiExternalLink className="w-3.5 h-3.5" /> Test Live Spin
                </a>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default CampaignsPage;
