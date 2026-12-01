export interface CustomerReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  comment: string;
  prizeWon?: string;
}

const STORAGE_KEY = 'eyeland_customer_reviews_v1';

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'S. Murugesan',
    location: 'Rajapalayam Town',
    rating: 5,
    date: '2 days ago',
    comment: 'இராஜபாளையத்தில் மிகச் சிறந்த ஆப்டிகல் கடை. நான் சுழற்றி 30% சலுகை வென்றேன், உடனடியாக பில்லிங்கில் கழித்து தந்தார்கள். சிறந்த சேவை!',
    prizeWon: '30% Offer on Spectical',
  },
  {
    id: 'rev-2',
    name: 'K. Selvi',
    location: 'R.R. Nagar, Rajapalayam',
    rating: 5,
    date: '4 days ago',
    comment: 'Wonderful collection of branded spectacle frames and sunglasses. The computerized eye test was very accurate and completely free!',
    prizeWon: 'Free Blue Ray Coating',
  },
  {
    id: 'rev-3',
    name: 'R. Anandakumar',
    location: 'Chathirapatti Main Road',
    rating: 5,
    date: '1 week ago',
    comment: 'கண்ணாடி பிரேம் மற்றும் லென்ஸ் தரம் அருமை. ஜெயராம் மில் எதிரில் உள்ள இந்த கடைக்கு சென்று சுழற்றி இலவச பிரேம் பெற்றேன்!',
    prizeWon: 'Free Frame',
  },
  {
    id: 'rev-4',
    name: 'P. Meenakshi Sundaram',
    location: 'Sankarankovil Road',
    rating: 5,
    date: '2 weeks ago',
    comment: 'Great offers like Buy 1 Get 1 and Drive safe lenses. Staff explained the lens coatings very patiently. Highly recommended for families.',
    prizeWon: 'Buy One Get One',
  },
];

export function getLocalReviews(): CustomerReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REVIEWS));
      return INITIAL_REVIEWS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

export function addCustomerReview(review: Omit<CustomerReview, 'id' | 'date'>): CustomerReview {
  const current = getLocalReviews();
  const newReview: CustomerReview = {
    ...review,
    id: `rev-${Date.now()}`,
    date: 'Just now',
  };
  const updated = [newReview, ...current];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to save review to localStorage', e);
  }
  return newReview;
}

