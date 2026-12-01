/* ---- TypeScript interfaces for THE EYE LAND OPTICALS Spin & Win ---- */

export interface Offer {
  _id: string;
  name: string;
  title?: string;
  description?: string;
  discountType: 'percentage' | 'fixed' | 'freebie' | 'tryAgain';
  discountValue: number;
  terms?: string;
  minPurchase?: number;
  maxUses?: number;
  currentUses?: number;
  color?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface WheelSegment {
  offerId?: string | Offer;
  offer?: string | Offer;
  label: string;
  color: string;
  probability: number;
}

export interface Wheel {
  _id: string;
  title: string;
  subtitle?: string;
  campaignId?: string;
  segments: WheelSegment[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Campaign {
  _id: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  wheelId?: string | Wheel;
  wheel?: string | Wheel;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Coupon {
  _id: string;
  code: string;
  offerId?: string | Offer;
  offer?: string | Offer;
  campaignId?: string | Campaign;
  campaign?: string | Campaign;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  spin?: string;
  redeemed?: boolean;
  status?: 'valid' | 'redeemed' | 'expired';
  redeemedAt?: string | null;
  redeemedBy?: string;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Spin {
  _id: string;
  campaignId?: string | Campaign;
  campaign?: string | Campaign;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  offerId?: string | Offer;
  offer?: string | Offer;
  couponId?: string | Coupon;
  coupon?: string | Coupon;
  result?: string;
  segmentIndex?: number;
  createdAt: string;
}

export interface CustomerRegistration {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
  campaignId?: string | Campaign;
  campaignName?: string;
  hasSpun?: boolean;
  prizeWon?: string;
  wonPrize?: string;
  couponCode?: string;
  isRedeemed?: boolean;
}

export interface SpinResult {
  success: boolean;
  segmentIndex: number;
  spinId?: string;
  result: {
    offerName: string;
    discountType: 'percentage' | 'fixed' | 'freebie' | 'tryAgain';
    discountValue: number;
    description?: string;
    terms?: string;
    segmentLabel: string;
    segmentColor: string;
  };
  coupon: {
    _id?: string;
    code: string;
    expiresAt: string;
  };
}

export interface OtpRequestResponse {
  message: string;
  code?: string;
  expiresIn?: number;
}

export interface OtpVerifyResponse {
  message?: string;
  token: string;
}

export interface AdminLoginResponse {
  token: string;
  admin: {
    _id: string;
    email: string;
    name: string;
  };
}

export interface AnalyticsData {
  totalSpins: number;
  totalCoupons: number;
  totalRegisteredCustomers?: number;
  totalRegistered?: number;
  redeemedCoupons: number;
  redemptionRate: string | number;
  topOffer?: {
    name: string;
    count: number;
  } | null;
  spinsPerCampaign?: {
    campaignName: string;
    campaignId: string;
    count: number;
  }[];
  spinsPerDay?: { _id: string; count: number }[];
  topOffers?: { offer: Offer; count: number }[];
  activeCampaigns?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pages: number;
}
