import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiGift,
  FiCheckCircle,
  FiXCircle,
  FiPercent,
  FiDollarSign,
  FiAward,
} from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import api, { extractList } from '../../api';
import type { Offer } from '../../types';
import { getDiscountLabel, SEGMENT_COLORS } from '../../utils/helpers';
import {
  getLocalOffers,
  saveLocalOffers,
  addLocalOffer,
  updateLocalOffer,
  deleteLocalOffer,
} from '../../utils/offerStorage';

const OffersPage: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    discountType: 'percentage' as 'percentage' | 'fixed' | 'freebie' | 'tryAgain',
    discountValue: 10,
    description: '',
    minPurchase: 0,
    maxUses: 0,
    terms: '',
    color: SEGMENT_COLORS[0],
    isActive: true,
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/offers');
      const list = extractList<Offer>(res.data);
      if (list.length > 0) {
        setOffers(list);
        saveLocalOffers(list);
      } else {
        setOffers(getLocalOffers());
      }
    } catch {
      // Offline / local fallback so Add & Delete Offer always work
      setOffers(getLocalOffers());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const openCreateModal = () => {
    setSelectedOffer(null);
    setFormData({
      name: '',
      discountType: 'percentage',
      discountValue: 20,
      description: '',
      minPurchase: 0,
      maxUses: 0,
      terms: 'Valid at THE EYE LAND OPTICALS store. Cannot be combined with other offers.',
      color: SEGMENT_COLORS[offers.length % SEGMENT_COLORS.length],
      isActive: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (off: Offer) => {
    setSelectedOffer(off);
    setFormData({
      name: off.name,
      discountType: off.discountType,
      discountValue: off.discountValue || 0,
      description: off.description || '',
      minPurchase: off.minPurchase || 0,
      maxUses: off.maxUses || 0,
      terms: off.terms || '',
      color: off.color || SEGMENT_COLORS[0],
      isActive: off.isActive,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError('Offer name is required');
      return;
    }

    setSaving(true);
    setFormError('');
    const payload = {
      name: formData.name,
      discountType: formData.discountType,
      discountValue: Number(formData.discountValue) || 0,
      description: formData.description,
      minPurchase: Number(formData.minPurchase) || 0,
      maxUses: Number(formData.maxUses) || 0,
      terms: formData.terms,
      color: formData.color,
      isActive: formData.isActive,
    };

    try {
      if (selectedOffer) {
        await api.put(`/admin/offers/${selectedOffer._id}`, payload);
      } else {
        await api.post('/admin/offers', payload);
      }

      setIsModalOpen(false);
      await fetchOffers();
    } catch {
      // Fallback to local offer storage so admin can always add/edit offers
      if (selectedOffer) {
        setOffers(updateLocalOffer(selectedOffer._id, payload));
      } else {
        setOffers(addLocalOffer(payload));
      }
      setIsModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this promotional offer?')) return;
    try {
      await api.delete(`/admin/offers/${id}`);
      await fetchOffers();
    } catch {
      setOffers(deleteLocalOffer(id));
    }
  };

  const handleToggleActive = async (off: Offer) => {
    try {
      await api.put(`/admin/offers/${off._id}`, { isActive: !off.isActive });
      await fetchOffers();
    } catch {
      setOffers(updateLocalOffer(off._id, { isActive: !off.isActive }));
    }
  };

  const getDiscountIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <FiPercent className="w-3.5 h-3.5" />;
      case 'fixed':
        return <FiDollarSign className="w-3.5 h-3.5" />;
      default:
        return <FiGift className="w-3.5 h-3.5" />;
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Offer Name',
      render: (off: Offer) => (
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-sm"
            style={{ backgroundColor: off.color || '#3182ce' }}
          >
            {getDiscountIcon(off.discountType)}
          </div>
          <div>
            <div className="font-semibold text-gray-900">{off.name}</div>
            {off.description && (
              <div className="text-xs text-gray-500 truncate max-w-xs">{off.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Benefit / Value',
      render: (off: Offer) => (
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-gold-100 text-gold-800">
          {getDiscountLabel(off.discountType, off.discountValue)}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (off: Offer) => (
        <span className="text-xs capitalize text-gray-600 font-medium">
          {off.discountType === 'freebie' ? 'Free Gift Voucher' : off.discountType}
        </span>
      ),
    },
    {
      key: 'usage',
      header: 'Usage / Limits',
      render: (off: Offer) => (
        <div className="text-xs text-gray-600">
          <span className="font-semibold text-gray-900">{off.currentUses || 0}</span> spins won
          {off.maxUses ? (
            <span className="text-gray-400"> / {off.maxUses} max</span>
          ) : (
            <span className="text-gray-400"> (Unlimited)</span>
          )}
        </div>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (off: Offer) => (
        <button
          onClick={() => handleToggleActive(off)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
            off.isActive
              ? 'bg-green-100 text-green-800 hover:bg-green-200'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title="Toggle active status"
        >
          {off.isActive ? <FiCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <FiXCircle className="w-3.5 h-3.5" />}
          {off.isActive ? 'Active' : 'Inactive'}
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (off: Offer) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(off)}
            className="p-1.5 text-gray-500 hover:text-navy-800 hover:bg-gray-100 rounded-md transition-colors"
            title="Edit Offer"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(off._id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete Offer"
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
            Promotional Rewards & Offers
          </h1>
          <p className="text-gray-500 text-sm">
            Define discounts, free gift vouchers, and terms for wheel segments
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4"
        >
          <FiPlus className="w-4 h-4" /> Create New Offer
        </button>
      </div>

      {/* Offers Table */}
      <DataTable
        columns={columns}
        data={offers}
        loading={loading}
        emptyMessage="No promotional offers found. Click 'Create New Offer' to add discounts and gifts!"
        keyExtractor={(item) => item._id}
      />

      {/* Create / Edit Offer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedOffer ? 'Edit Promotional Reward' : 'Create New Promotional Reward'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{formError}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Reward Name / Title *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. 20% OFF Frames"
              className="input-field text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Discount Type *
              </label>
              <select
                value={formData.discountType}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountType: e.target.value as any,
                  })
                }
                className="input-field text-sm"
              >
                <option value="percentage">Percentage Discount (% OFF)</option>
                <option value="fixed">Fixed Cash Voucher (₹ OFF)</option>
                <option value="freebie">Freebie / Complimentary Gift</option>
                <option value="tryAgain">Better Luck Next Time</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Discount Value {formData.discountType === 'percentage' ? '(%)' : '(₹)'}
              </label>
              <input
                type="number"
                min="0"
                value={formData.discountValue}
                onChange={(e) =>
                  setFormData({ ...formData, discountValue: parseFloat(e.target.value) || 0 })
                }
                disabled={formData.discountType === 'freebie' || formData.discountType === 'tryAgain'}
                placeholder="e.g. 20"
                className="input-field text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Description (Customer Facing)
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Flat 20% discount on all branded sunglasses and spectacle frames."
              className="input-field text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Min Purchase Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={formData.minPurchase}
                onChange={(e) =>
                  setFormData({ ...formData, minPurchase: parseFloat(e.target.value) || 0 })
                }
                placeholder="0 = No minimum"
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Max Stock / Redemption Cap
              </label>
              <input
                type="number"
                min="0"
                value={formData.maxUses}
                onChange={(e) =>
                  setFormData({ ...formData, maxUses: parseInt(e.target.value, 10) || 0 })
                }
                placeholder="0 = Unlimited"
                className="input-field text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Terms & Conditions (Shown on coupon)
            </label>
            <input
              type="text"
              value={formData.terms}
              onChange={(e) => setFormData({ ...formData, terms: e.target.value })}
              placeholder="e.g. Valid on purchases above ₹1,500. Cannot be combined with other offers."
              className="input-field text-sm"
            />
          </div>

          {/* Color Palette Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
              Wheel Segment Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {SEGMENT_COLORS.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: c })}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    formData.color === c ? 'scale-125 ring-2 ring-navy-800 ring-offset-2' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                className="w-8 h-8 rounded border-0 cursor-pointer p-0 bg-transparent ml-2"
                title="Custom color"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="isActiveOff"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
            />
            <label htmlFor="isActiveOff" className="text-sm font-medium text-gray-700">
              Active offer (Available in prize wheels)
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
              {saving ? 'Saving...' : selectedOffer ? 'Update Offer' : 'Create Offer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OffersPage;
