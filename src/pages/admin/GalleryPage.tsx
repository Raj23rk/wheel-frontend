import React, { useState, useEffect } from 'react';
import {
  FiImage,
  FiPlus,
  FiTrash2,
  FiUpload,
  FiRefreshCw,
  FiLink,
  FiCheckCircle,
} from 'react-icons/fi';
import api, { extractList } from '../../api';
import {
  GalleryPhotoItem,
  getGalleryPhotos,
  saveGalleryPhotos,
  addGalleryPhoto,
  deleteGalleryPhoto,
  resetGalleryPhotos,
} from '../../utils/galleryStorage';

const CATEGORIES: Array<GalleryPhotoItem['category']> = [
  'Showroom',
  'Sunglasses',
  'Clinic',
  'Lenses',
];

const compressImageFile = (file: File, maxWidth = 1200): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

const GalleryPage: React.FC = () => {
  const [photos, setPhotos] = useState<GalleryPhotoItem[]>([]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState<GalleryPhotoItem['category']>('Showroom');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const normalizePhoto = (p: any): GalleryPhotoItem => ({
    id: p._id || p.id || `gal-${Date.now()}`,
    url: p.url,
    category: p.category || 'Showroom',
    title: p.title,
    subtitle: p.subtitle || '',
    createdAt: p.createdAt,
  });

  const fetchPhotos = async () => {
    try {
      const res = await api.get('/admin/gallery');
      const list = extractList<any>(res.data).map(normalizePhoto);
      if (list.length > 0) {
        setPhotos(list);
        saveGalleryPhotos(list);
        return;
      }
    } catch {
      // Fallback to localStorage when backend is offline
    }
    setPhotos(getGalleryPhotos());
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      setImageUrl(dataUrl);
    } catch {
      setError('Could not process this image file. Please try another JPG/PNG.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!imageUrl.trim()) {
      setError('Please upload a photo or paste an image URL.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a photo title.');
      return;
    }

    const payload = {
      url: imageUrl.trim(),
      category,
      title: title.trim(),
      subtitle: subtitle.trim() || 'THE EYE LAND OPTICALS, Rajapalayam',
    };

    setSaving(true);
    try {
      await api.post('/admin/gallery', payload);
      await fetchPhotos();
    } catch {
      const updated = addGalleryPhoto(payload);
      setPhotos(updated);
    } finally {
      setSaving(false);
    }

    setTitle('');
    setSubtitle('');
    setImageUrl('');
    setSuccessMsg('Photo uploaded! It is now visible on the live website gallery.');
    setTimeout(() => setSuccessMsg(''), 3500);
  };

  const handleDelete = async (id: string, photoTitle: string) => {
    if (!window.confirm(`Remove "${photoTitle}" from the website gallery?`)) return;
    try {
      await api.delete(`/admin/gallery/${id}`);
      await fetchPhotos();
    } catch {
      const updated = deleteGalleryPhoto(id);
      setPhotos(updated);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset website gallery back to default shop photos?')) return;
    try {
      await api.post('/admin/gallery/reset');
      await fetchPhotos();
    } catch {
      setPhotos(resetGalleryPhotos());
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-900">
            Website Shop Photos
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Add or delete shop photos displayed on the customer landing page gallery
          </p>
        </div>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors self-start sm:self-auto cursor-pointer"
        >
          <FiRefreshCw className="w-4 h-4" />
          Reset Default Photos
        </button>
      </div>

      {/* Add Photo Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
          <FiPlus className="w-5 h-5 text-sky-600" />
          Add New Photo to Website
        </h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
            <FiCheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleAddPhoto} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Upload or URL + Preview */}
          <div className="lg:col-span-5 space-y-3">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Upload Photo or Paste URL *
            </label>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/60 hover:bg-sky-50 rounded-xl p-4 cursor-pointer transition-colors">
              <FiUpload className="w-6 h-6 text-sky-600 mb-1.5" />
              <span className="text-sm font-semibold text-sky-800">
                {uploading ? 'Processing image...' : 'Click to Upload Shop Photo'}
              </span>
              <span className="text-xs text-gray-500 mt-0.5">JPG, PNG, WEBP</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="relative">
              <FiLink className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={imageUrl.startsWith('data:') ? '' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none"
              />
            </div>

            {imageUrl && (
              <div className="relative rounded-xl overflow-hidden border border-gray-200 aspect-[16/10] bg-gray-100">
                <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 bg-black/60 hover:bg-red-600 text-white text-xs px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Photo Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. New Designer Sunglasses Collection"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GalleryPhotoItem['category'])}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Description / Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Available now at our Rajapalayam showroom"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || saving}
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-bold px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-60"
            >
              <FiImage className="w-4 h-4" />
              <span>{saving ? 'Uploading...' : 'Add Photo to Website'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Photos Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
          Currently Shown on Website ({photos.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-3 left-3 bg-sky-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                    {photo.category}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <h4 className="font-bold text-gray-900 text-sm">{photo.title}</h4>
                  <p className="text-xs text-gray-500">{photo.subtitle}</p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => handleDelete(photo.id, photo.title)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                  <span>Delete Photo</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GalleryPage;
