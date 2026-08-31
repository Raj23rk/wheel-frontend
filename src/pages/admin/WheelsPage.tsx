import React, { useState, useEffect } from 'react';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiDisc,
  FiCheckCircle,
  FiXCircle,
  FiPieChart,
  FiLayers,
} from 'react-icons/fi';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import SpinWheel from '../../components/SpinWheel';
import api, { extractList } from '../../api';
import type { Wheel, Offer, WheelSegment } from '../../types';
import { SEGMENT_COLORS } from '../../utils/helpers';

const WheelsPage: React.FC = () => {
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWheel, setSelectedWheel] = useState<Wheel | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [segments, setSegments] = useState<WheelSegment[]>([]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [wheelsRes, offersRes] = await Promise.all([
        api.get('/admin/wheels'),
        api.get('/admin/offers'),
      ]);
      setWheels(extractList<Wheel>(wheelsRes.data));
      setOffers(extractList<Offer>(offersRes.data));
    } catch (err) {
      console.error('Failed to load wheels or offers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setSelectedWheel(null);
    setTitle('THE EYE LAND OPTICALS Wheel');
    setSubtitle('Spin to win discount coupons and gifts!');
    setIsActive(true);

    // Initial 4 segments from available offers
    if (offers.length >= 4) {
      const initialSegs = offers.slice(0, 4).map((off, idx) => ({
        offerId: off._id,
        label: off.name,
        color: off.color || SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
        probability: 25,
      }));
      setSegments(initialSegs);
    } else {
      setSegments([
        { offerId: offers[0]?._id || '', label: '20% OFF Frames', color: SEGMENT_COLORS[0], probability: 25 },
        { offerId: offers[1]?._id || offers[0]?._id || '', label: 'Free Lens Kit', color: SEGMENT_COLORS[1], probability: 25 },
        { offerId: offers[2]?._id || offers[0]?._id || '', label: '₹500 OFF Sun', color: SEGMENT_COLORS[2], probability: 25 },
        { offerId: offers[3]?._id || offers[0]?._id || '', label: '15% OFF Lenses', color: SEGMENT_COLORS[3], probability: 25 },
      ]);
    }
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (w: Wheel) => {
    setSelectedWheel(w);
    setTitle(w.title);
    setSubtitle(w.subtitle || '');
    setIsActive(w.isActive);

    const loadedSegs = (w.segments || []).map((s: any, idx: number) => ({
      offerId: s.offerId?._id || s.offerId || s.offer?._id || s.offer || '',
      label: s.label || s.offerId?.name || `Segment ${idx + 1}`,
      color: s.color || SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
      probability: s.probability || 10,
    }));
    setSegments(loadedSegs);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleAddSegment = () => {
    const nextIdx = segments.length;
    const defaultOffer = offers[nextIdx % offers.length];
    setSegments([
      ...segments,
      {
        offerId: defaultOffer?._id || '',
        label: defaultOffer?.name || `Prize ${nextIdx + 1}`,
        color: SEGMENT_COLORS[nextIdx % SEGMENT_COLORS.length],
        probability: 10,
      },
    ]);
  };

  const handleRemoveSegment = (index: number) => {
    if (segments.length <= 2) {
      alert('A wheel must have at least 2 segments');
      return;
    }
    setSegments(segments.filter((_, idx) => idx !== index));
  };

  const handleSegmentChange = (index: number, field: keyof WheelSegment, value: any) => {
    const updated = [...segments];
    updated[index] = { ...updated[index], [field]: value };

    // If offer selection changes, auto update label & color if empty
    if (field === 'offerId') {
      const selectedOff = offers.find((o) => o._id === value);
      if (selectedOff) {
        updated[index].label = selectedOff.name;
        if (selectedOff.color) updated[index].color = selectedOff.color;
      }
    }
    setSegments(updated);
  };

  const handleDistributeEqual = () => {
    if (segments.length === 0) return;
    const equalProb = Math.round((100 / segments.length) * 10) / 10;
    const updated = segments.map((s) => ({ ...s, probability: equalProb }));
    setSegments(updated);
  };

  const totalProbability = segments.reduce((sum, s) => sum + (Number(s.probability) || 0), 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Wheel title is required');
      return;
    }
    if (segments.length < 2) {
      setFormError('Please add at least 2 segments');
      return;
    }
    for (let i = 0; i < segments.length; i++) {
      if (!segments[i].offerId) {
        setFormError(`Segment #${i + 1} does not have an offer selected`);
        return;
      }
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        title,
        subtitle,
        isActive,
        segments: segments.map((s) => ({
          offerId: s.offerId,
          label: s.label,
          color: s.color,
          probability: Number(s.probability) || 1,
        })),
      };

      if (selectedWheel) {
        await api.put(`/admin/wheels/${selectedWheel._id}`, payload);
      } else {
        await api.post('/admin/wheels', payload);
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save wheel configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this wheel design?')) return;
    try {
      await api.delete(`/admin/wheels/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete wheel');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Wheel Title',
      render: (w: Wheel) => (
        <div>
          <div className="font-semibold text-gray-900 flex items-center gap-2">
            <FiDisc className="w-4 h-4 text-gold-500" />
            {w.title}
          </div>
          {w.subtitle && <div className="text-xs text-gray-500">{w.subtitle}</div>}
        </div>
      ),
    },
    {
      key: 'segments',
      header: 'Configured Segments',
      render: (w: Wheel) => (
        <div className="flex items-center gap-1.5 flex-wrap max-w-md">
          {(w.segments || []).map((seg: any, idx: number) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold text-white shadow-sm"
              style={{ backgroundColor: seg.color || SEGMENT_COLORS[idx % SEGMENT_COLORS.length] }}
            >
              {seg.label || `Prize ${idx + 1}`} ({seg.probability}%)
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'segmentCount',
      header: 'Total Segments',
      render: (w: Wheel) => (
        <span className="font-mono text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-1 rounded">
          {w.segments?.length || 0} Slots
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (w: Wheel) => (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            w.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
          }`}
        >
          {w.isActive ? <FiCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <FiXCircle className="w-3.5 h-3.5" />}
          {w.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (w: Wheel) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(w)}
            className="p-1.5 text-gray-500 hover:text-navy-800 hover:bg-gray-100 rounded-md transition-colors"
            title="Edit Wheel"
          >
            <FiEdit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(w._id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
            title="Delete Wheel"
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
            Spin Wheel Configurations
          </h1>
          <p className="text-gray-500 text-sm">
            Customize prize segments, visual color schemes, and weighted win probabilities
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="btn-primary inline-flex items-center gap-2 text-sm py-2.5 px-4"
        >
          <FiPlus className="w-4 h-4" /> Design New Wheel
        </button>
      </div>

      {/* Wheels Table */}
      <DataTable
        columns={columns}
        data={wheels}
        loading={loading}
        emptyMessage="No wheel configurations found. Click 'Design New Wheel' to create your first wheel!"
        keyExtractor={(item) => item._id}
      />

      {/* Wheel Editor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedWheel ? 'Edit Wheel Configuration' : 'Design New Spin Wheel'}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          {formError && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{formError}</div>
          )}

          {/* Top metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Wheel Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Festival Lucky Wheel"
                className="input-field text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Spin to win discounts and free eyewear gifts"
                className="input-field text-sm"
              />
            </div>
          </div>

          {/* Main 2-column: Left = Segment editor, Right = Live Wheel preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2 border-t border-gray-100">
            {/* Left Column: Segments list (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiLayers className="w-4 h-4 text-gray-700" />
                  <h4 className="font-bold text-sm text-gray-900">
                    Wheel Segments ({segments.length})
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDistributeEqual}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium px-2 py-1 rounded hover:bg-indigo-50"
                  >
                    Equal Probabilities
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSegment}
                    className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1"
                  >
                    <FiPlus className="w-3.5 h-3.5" /> Add Segment
                  </button>
                </div>
              </div>

              {/* Segment rows */}
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {segments.map((seg, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 flex items-center gap-2.5"
                  >
                    {/* Color badge / picker */}
                    <div className="flex flex-col items-center">
                      <input
                        type="color"
                        value={seg.color}
                        onChange={(e) => handleSegmentChange(index, 'color', e.target.value)}
                        className="w-8 h-8 rounded border-0 cursor-pointer p-0 bg-transparent"
                        title="Choose segment slice color"
                      />
                    </div>

                    {/* Offer Select */}
                    <div className="flex-1 min-w-[130px]">
                      <select
                        value={typeof seg.offerId === 'object' ? (seg.offerId as any)?._id : (seg.offerId || '')}
                        onChange={(e) => handleSegmentChange(index, 'offerId', e.target.value)}
                        className="input-field text-xs py-1.5 bg-white"
                        required
                      >
                        <option value="">-- Choose Reward --</option>
                        {offers.map((off) => (
                          <option key={off._id} value={off._id}>
                            {off.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Slice Label */}
                    <div className="flex-1 min-w-[110px]">
                      <input
                        type="text"
                        value={seg.label}
                        onChange={(e) => handleSegmentChange(index, 'label', e.target.value)}
                        placeholder="Slice Label"
                        className="input-field text-xs py-1.5 bg-white"
                        required
                      />
                    </div>

                    {/* Probability Weight */}
                    <div className="w-20">
                      <div className="relative">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="100"
                          value={seg.probability}
                          onChange={(e) =>
                            handleSegmentChange(index, 'probability', parseFloat(e.target.value) || 0)
                          }
                          className="input-field text-xs py-1.5 pr-5 bg-white"
                          title="Chance weight"
                          required
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                          %
                        </span>
                      </div>
                    </div>

                    {/* Delete row */}
                    <button
                      type="button"
                      onClick={() => handleRemoveSegment(index)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                      title="Remove segment"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Total Probability Counter */}
              <div
                className={`p-3 rounded-lg flex items-center justify-between text-xs font-semibold ${
                  Math.abs(totalProbability - 100) < 0.5
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <FiPieChart className="w-4 h-4" />
                  <span>Total Probability: <strong>{totalProbability.toFixed(1)}%</strong></span>
                </div>
                <span>
                  {Math.abs(totalProbability - 100) < 0.5
                    ? '✓ Balanced'
                    : totalProbability > 100
                    ? 'Over 100%'
                    : 'Under 100% (will be weighted proportionally)'}
                </span>
              </div>
            </div>

            {/* Right Column: Live SVG Wheel Preview (5 cols) */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-navy-900 rounded-2xl text-white shadow-inner">
              <span className="text-xs uppercase tracking-widest text-gold-400 font-bold mb-3">
                Live Wheel Visualizer
              </span>
              <div className="scale-90 transform -my-4">
                <SpinWheel
                  segments={segments}
                  winningIndex={null}
                  spinning={false}
                  size={240}
                />
              </div>
              <p className="text-[11px] text-white/50 text-center mt-2">
                This shows how customers will see the prize wheel in-store.
              </p>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isWheelActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-gold-500 rounded focus:ring-gold-500"
              />
              <label htmlFor="isWheelActive" className="text-xs font-medium text-gray-700">
                Active wheel design
              </label>
            </div>

            <div className="flex items-center gap-3">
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
                {saving ? 'Saving...' : selectedWheel ? 'Update Wheel' : 'Save Wheel Configuration'}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default WheelsPage;
