import type { Offer } from '../types';

const STORAGE_KEY = 'eyeland_offers_v1';

export const DEFAULT_OFFICIAL_OFFERS: Offer[] = [
  {
    _id: 'off-1',
    name: 'Free Frame',
    discountType: 'freebie',
    discountValue: 100,
    description: 'Get a stylish optical frame completely free on lens purchase.',
    color: '#E53E3E',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-2',
    name: 'Buy One Get One',
    discountType: 'freebie',
    discountValue: 50,
    description: 'Buy 1 pair of spectacles and get 1 frame absolutely free.',
    color: '#DD6B20',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-3',
    name: '15% Offer on Spectical',
    discountType: 'percentage',
    discountValue: 15,
    description: 'Instant 15% discount on complete spectacle orders.',
    color: '#D69E2E',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-4',
    name: '30% Offer on Spectical',
    discountType: 'percentage',
    discountValue: 30,
    description: 'Mega 30% discount on selected spectacle frames & lenses.',
    color: '#38A169',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-5',
    name: '10% On Branded Frames',
    discountType: 'percentage',
    discountValue: 10,
    description: 'Flat 10% off on Ray-Ban, Vogue, Oakley & branded frames.',
    color: '#319795',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-6',
    name: 'Free Blue Ray Protection Coating',
    discountType: 'freebie',
    discountValue: 100,
    description: 'Complimentary Blue Ray anti-glare screen protection coating.',
    color: '#3182CE',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-7',
    name: 'Old Frame Exchange Offer',
    discountType: 'fixed',
    discountValue: 300,
    description: 'Exchange your old frame for instant upgrade value.',
    color: '#805AD5',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
  {
    _id: 'off-8',
    name: '30% Offer in Drive Safe Lens',
    discountType: 'percentage',
    discountValue: 30,
    description: '30% off on anti-glare night driving Drive Safe lenses.',
    color: '#D53F8C',
    isActive: true,
    currentUses: 0,
    terms: 'Valid at THE EYE LAND OPTICALS, Rajapalayam.',
  },
];

export function getLocalOffers(): Offer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_OFFICIAL_OFFERS));
      return DEFAULT_OFFICIAL_OFFERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_OFFICIAL_OFFERS;
  } catch {
    return DEFAULT_OFFICIAL_OFFERS;
  }
}

export function saveLocalOffers(offers: Offer[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(offers));
}

export function addLocalOffer(offer: Omit<Offer, '_id'>): Offer[] {
  const current = getLocalOffers();
  const next: Offer[] = [
    ...current,
    {
      ...offer,
      _id: `off-${Date.now()}`,
      currentUses: 0,
    },
  ];
  saveLocalOffers(next);
  return next;
}

export function updateLocalOffer(id: string, patch: Partial<Offer>): Offer[] {
  const current = getLocalOffers();
  const next = current.map((o) => (o._id === id ? { ...o, ...patch } : o));
  saveLocalOffers(next);
  return next;
}

export function deleteLocalOffer(id: string): Offer[] {
  const current = getLocalOffers();
  const next = current.filter((o) => o._id !== id);
  saveLocalOffers(next);
  return next;
}
