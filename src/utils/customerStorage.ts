import type { CustomerRegistration } from '../types';

const STORAGE_KEY = 'eyeland_customer_registrations_v2';

// Initial sample customer leads for instant preview if no data yet
const INITIAL_CUSTOMERS: CustomerRegistration[] = [
  {
    _id: 'cust-1',
    name: 'Rajesh Kumar',
    phone: '9840123456',
    email: 'rajesh.kumar@gmail.com',
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    campaignName: 'Grand Store Spin & Win 2026',
    prizeWon: '30% Offer on Spectical',
    couponCode: 'EYELAND-R89K2P',
    isRedeemed: false,
  },
  {
    _id: 'cust-2',
    name: 'Priya Sundaram',
    phone: '9789012345',
    email: 'priya.sundar@yahoo.com',
    createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    campaignName: 'Grand Store Spin & Win 2026',
    prizeWon: 'Free Blue Ray Protection Coating',
    couponCode: 'EYELAND-BLU74X',
    isRedeemed: true,
  },
  {
    _id: 'cust-3',
    name: 'Arun Prakash',
    phone: '9444156789',
    email: 'arun.prakash@outlook.com',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    campaignName: 'Grand Store Spin & Win 2026',
    prizeWon: 'Buy One Get One',
    couponCode: 'EYELAND-BOGO91',
    isRedeemed: false,
  },
  {
    _id: 'cust-4',
    name: 'Meenakshi Raman',
    phone: '9884567890',
    email: 'meenakshi.r@gmail.com',
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    campaignName: 'Grand Store Spin & Win 2026',
    prizeWon: '15% Offer on Spectical',
    couponCode: 'EYELAND-SPEC15',
    isRedeemed: false,
  },
  {
    _id: 'cust-5',
    name: 'Karthik Subramanian',
    phone: '9940345678',
    email: 'karthik.subbu@gmail.com',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    campaignName: 'Grand Store Spin & Win 2026',
    prizeWon: 'Free Frame',
    couponCode: 'EYELAND-FRM100',
    isRedeemed: true,
  },
];

export function getLocalCustomers(): CustomerRegistration[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CUSTOMERS));
      return INITIAL_CUSTOMERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CUSTOMERS;
  } catch (err) {
    console.error('Error reading customer storage', err);
    return INITIAL_CUSTOMERS;
  }
}

export function saveCustomerRegistration(customer: {
  name: string;
  phone: string;
  email?: string;
  campaignName?: string;
  prizeWon?: string;
  couponCode?: string;
  isRedeemed?: boolean;
  createdAt?: string;
  _id?: string;
}): CustomerRegistration {
  const current = getLocalCustomers();
  const newRecord: CustomerRegistration = {
    _id: customer._id || `lead-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name: customer.name.trim(),
    phone: customer.phone.trim(),
    email: (customer.email || '').trim().toLowerCase(),
    createdAt: customer.createdAt || new Date().toISOString(),
    campaignName: customer.campaignName || 'Grand Store Lucky Spin',
    prizeWon: customer.prizeWon || 'Lucky Store Reward',
    couponCode: customer.couponCode || 'EYELAND-WIN',
    isRedeemed: customer.isRedeemed || false,
  };

  // Prepend new registration
  const updated = [newRecord, ...current.filter((c) => c.phone !== newRecord.phone || c.couponCode !== newRecord.couponCode)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('LocalStorage save failed', err);
  }
  return newRecord;
}
