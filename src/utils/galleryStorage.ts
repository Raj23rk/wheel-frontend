export interface GalleryPhotoItem {
  id: string;
  url: string;
  category: 'Showroom' | 'Sunglasses' | 'Clinic' | 'Lenses';
  title: string;
  subtitle: string;
  createdAt?: string;
}

const STORAGE_KEY = 'eyeland_gallery_photos_v1';

export const DEFAULT_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  {
    id: 'gal-1',
    url: '/images/shop-signboard.jpg',
    category: 'Showroom',
    title: 'THE EYE LAND (TEL) Storefront',
    subtitle: 'A New Way To Wake Up • Cell: 80909 09433',
  },
  {
    id: 'gal-2',
    url: '/images/shop-interior.jpg',
    category: 'Sunglasses',
    title: 'Showroom, Sunglasses & Eye Clinic',
    subtitle: 'Modern interior with sunglasses, frames & computerized testing',
  },
  {
    id: 'gal-3',
    url: '/images/shop-frames.jpg',
    category: 'Showroom',
    title: 'Spectacle Frames Display Wall',
    subtitle: 'Wide range of lightweight, classic & designer frames',
  },
  {
    id: 'gal-4',
    url: '/images/eye-testing.jpg',
    category: 'Clinic',
    title: 'AR-9 Computerized Eye Testing',
    subtitle: 'Free 10-Minute Japanese auto-refractometer eye checkup',
  },
  {
    id: 'gal-5',
    url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    category: 'Sunglasses',
    title: 'Designer Sunglasses Lounge',
    subtitle: 'Gucci, Ray-Ban, Oakley, Carrera & Vogue',
  },
  {
    id: 'gal-6',
    url: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=800&q=80',
    category: 'Lenses',
    title: 'Blue Ray Protection Lenses',
    subtitle: 'Anti-glare screen protection for computer users',
  },
];

export function getGalleryPhotos(): GalleryPhotoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_GALLERY_PHOTOS));
      return DEFAULT_GALLERY_PHOTOS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_GALLERY_PHOTOS;
  } catch {
    return DEFAULT_GALLERY_PHOTOS;
  }
}

export function saveGalleryPhotos(photos: GalleryPhotoItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}

export function addGalleryPhoto(photo: Omit<GalleryPhotoItem, 'id' | 'createdAt'>): GalleryPhotoItem[] {
  const current = getGalleryPhotos();
  const next: GalleryPhotoItem[] = [
    {
      ...photo,
      id: `gal-${Date.now()}`,
      createdAt: new Date().toISOString(),
    },
    ...current,
  ];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteGalleryPhoto(id: string): GalleryPhotoItem[] {
  const current = getGalleryPhotos();
  const next = current.filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function resetGalleryPhotos(): GalleryPhotoItem[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_GALLERY_PHOTOS));
  return DEFAULT_GALLERY_PHOTOS;
}
