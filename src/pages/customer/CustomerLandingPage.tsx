import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  FiEye,
  FiClock,
  FiMapPin,
  FiPhone,
  FiMessageCircle,
  FiUser,
  FiMail,
  FiGift,
  FiAward,
  FiCheckCircle,
  FiArrowRight,
  FiShield,
  FiRefreshCw,
  FiStar,
  FiNavigation,
  FiLock,
  FiChevronLeft,
  FiChevronRight,
  FiCheck,
  FiPlus,
  FiX,
  FiSmile,
  FiMenu,
} from 'react-icons/fi';
import SpinWheel from '../../components/SpinWheel';
import CouponCard from '../../components/CouponCard';
import api from '../../api';
import type { WheelSegment, SpinResult, Campaign } from '../../types';
import { getRandomConfettiColor } from '../../utils/helpers';
import { saveCustomerRegistration } from '../../utils/customerStorage';
import { getLocalReviews, addCustomerReview, CustomerReview } from '../../utils/reviewStorage';
import { getGalleryPhotos, saveGalleryPhotos, GalleryPhotoItem } from '../../utils/galleryStorage';
import { getLocalOffers } from '../../utils/offerStorage';
import {
  SnowfallOverlay,
  ChristmasGarland,
  ChristmasThathaMascot,
} from '../../components/ChristmasCelebration';

// 8 Official Promotional Offers for THE EYE LAND OPTICALS
const OFFICIAL_OFFERS: WheelSegment[] = [
  { label: 'Free Frame', color: '#E53E3E', probability: 12.5 },
  { label: 'Buy One Get One', color: '#DD6B20', probability: 12.5 },
  { label: '15% Offer on Spectical', color: '#D69E2E', probability: 12.5 },
  { label: '30% Offer on Spectical', color: '#38A169', probability: 12.5 },
  { label: '10% On Branded Frames', color: '#319795', probability: 12.5 },
  { label: 'Free Blue Ray Protection Coating', color: '#3182CE', probability: 12.5 },
  { label: 'Old Frame Exchange Offer', color: '#805AD5', probability: 12.5 },
  { label: '30% Offer in Drive Safe Lens', color: '#D53F8C', probability: 12.5 },
];

// Hero Slides for the Hero Slider Section (Featuring Real Shop Photos + Christmas Celebration)
const HERO_SLIDES = [
  {
    image: '/images/shop-interior.jpg',
    tagTamil: '🎅 கிறிஸ்துமஸ் தாத்தா சிறப்பு கொண்டாட்டம்',
    tagEn: 'Christmas Celebration • Lucky Spin & Win 2026',
    titleTamil: 'தி ஐ லேண்ட் ஆப்டிகல்ஸ்',
    sloganTamil: '(விழிக்கு ஒரு புதிய வழி) • TEL',
    titleEn: 'THE EYE LAND OPTICALS (A NEW WAY TO WAKE UP)',
    description: 'இராஜபாளையத்தில் முன்னணி ஆப்டிகல் ஷோரூம். கிறிஸ்துமஸ் தாத்தா சிறப்பு பரிசாக படிவத்தை நிரப்பி சுழற்றி 30% சலுகை மற்றும் இலவச பிரேம்களை வெல்லுங்கள்!',
    ctaPrimary: 'Spin Christmas Wheel Now',
    ctaSecondary: 'Visit Rajapalayam Branch',
  },
  {
    image: '/images/shop-signboard.jpg',
    tagTamil: '1000+ பிராண்டட் பிரேம்கள்',
    tagEn: 'THE EYE LAND • Cell: 80909 09433',
    titleTamil: 'உங்கள் நம்பிக்கைக்குரிய கண் மருத்துவ ஆப்டிகல்ஸ்',
    sloganTamil: 'Ray-Ban • Gucci • Vogue • Oakley • Carrera',
    titleEn: 'Designer Spectacles & 100% UV Sunglasses',
    description: 'அனைத்து வயதினருக்குமான லேட்டஸ்ட் ட்ரெண்டிங் பிரேம்கள் மற்றும் ஸ்டைலிஷ் சன்கிளாஸ்கள் ஒரே கூரையின் கீழ்.',
    ctaPrimary: 'Explore Offers & Spin',
    ctaSecondary: 'View Photo Gallery',
  },
  {
    image: '/images/eye-testing.jpg',
    tagTamil: 'இலவச கண் பரிசோதனை',
    tagEn: 'AR-9 Computerized Eye Clinic',
    titleTamil: 'கம்ப்யூட்டரைஸ்டு கண் பரிசோதனை',
    sloganTamil: '0-Error Computerized Precision Eye Testing',
    titleEn: 'Japanese Auto-Refractometer (AR-9) Eye Testing',
    description: 'முழுமையான அதிநவீன கணினி கண் பரிசோதனை முற்றிலும் இலவசம். உங்கள் கண்களின் ஆரோக்கியம் எங்கள் பெருமை.',
    ctaPrimary: 'Book Free Test & Spin',
    ctaSecondary: 'Store Location on Map',
  },
  {
    image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1600&q=80',
    tagTamil: 'ப்ளூ ரே & டிரைவ் சேஃப் லென்ஸ்கள்',
    tagEn: 'Screen Protection & Night Driving Optics',
    titleTamil: 'ப்ளூ ரே கண் பாதுகாப்பு லென்ஸ்கள்',
    sloganTamil: 'Blue Ray Anti-Glare Protection & Night Vision',
    titleEn: 'Premium Digital Lenses with 30-Min Fitting',
    description: 'மொபைல் மற்றும் லேப்டாப் பயன்படுத்தும் அனைவருக்கும் முழுமையான நீல ஒளி பாதுகாப்பு பூச்சு கொண்ட லென்ஸ்கள்.',
    ctaPrimary: 'Claim Lens Offer',
    ctaSecondary: 'Call Us Now',
  },
];

// Showroom Gallery Photos (Featuring Actual Rajapalayam Store Photos)
const GALLERY_PHOTOS = [
  {
    url: '/images/shop-signboard.jpg',
    category: 'Showroom',
    title: 'THE EYE LAND (TEL) Storefront',
    subtitle: 'A New Way To Wake Up • Cell: 80909 09433',
  },
  {
    url: '/images/shop-interior.jpg',
    category: 'Sunglasses',
    title: 'Showroom, Sunglasses & Eye Clinic',
    subtitle: 'Modern interior with sunglasses, frames & computerized testing',
  },
  {
    url: '/images/shop-frames.jpg',
    category: 'Showroom',
    title: 'Spectacle Frames Display Wall',
    subtitle: 'Wide range of lightweight, classic & designer frames',
  },
  {
    url: '/images/eye-testing.jpg',
    category: 'Clinic',
    title: 'AR-9 Computerized Eye Testing',
    subtitle: 'Free 10-Minute Japanese auto-refractometer eye checkup',
  },
  {
    url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    category: 'Sunglasses',
    title: 'Designer Sunglasses Lounge',
    subtitle: 'Gucci, Ray-Ban, Oakley, Carrera & Vogue',
  },
  {
    url: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=800&q=80',
    category: 'Lenses',
    title: 'Blue Ray Protection Lenses',
    subtitle: 'Anti-glare screen protection for computer users',
  },
];

const STORE_ADDRESS_TAMIL = "174, கே.எஸ்.ஆர்' காம்ப்ளக்ஸ் (ஜெயராம் மில்லுக்கு எதிரில்) ஆர்.ஆர்.நகர் பேருந்து நிறுத்தம், சத்திரப்பட்டி மெயின் ரோடு, இராஜபாளையம் - 626117";
const STORE_ADDRESS_EN = "174, K.S.R Complex (Opp. Jayaram Mill), R.R. Nagar Bus Stop, Chathirapatti Main Road, Rajapalayam - 626117";
const GOOGLE_MAPS_LINK = "https://www.google.com/maps/dir/?api=1&destination=THE+EYE+LAND+OPTICALS,Rajapalayam+626117";

const CustomerLandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { campaignId } = useParams<{ campaignId?: string }>();
  const activeCampaignId = campaignId || 'default';

  // Hero Slider State
  const [currentSlide, setCurrentSlide] = useState(0);

  // Christmas Celebration Mode (Default ON for festive season)
  const [christmasMode, setChristmasMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Gallery Filter & Dynamic Photos State (managed from Admin -> Website Photos)
  const [galleryFilter, setGalleryFilter] = useState<'All' | 'Showroom' | 'Sunglasses' | 'Clinic'>('All');
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhotoItem[]>(() => getGalleryPhotos());

  // Customer Reviews State
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('Rajapalayam');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPrize, setReviewPrize] = useState('');
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState('');

  // Flow State for Spin: 'form' | 'ready' | 'spinning' | 'result'
  const [flowState, setFlowState] = useState<'form' | 'ready' | 'spinning' | 'result'>('form');

  // Form State (NO OTP!)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [formError, setFormError] = useState('');

  // Spin Wheel State
  const [segments, setSegments] = useState<WheelSegment[]>(OFFICIAL_OFFERS);
  const [winningIndex, setWinningIndex] = useState<number | null>(null);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [spinError, setSpinError] = useState('');
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; color: string; delay: number }>>([]);

  const spinSectionRef = useRef<HTMLDivElement | null>(null);
  const formSectionRef = useRef<HTMLDivElement | null>(null);

  // Auto-advance hero slider every 4.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // Load reviews, gallery photos, & active offers/wheel segments on mount
  useEffect(() => {
    setReviews(getLocalReviews());
    setGalleryPhotos(getGalleryPhotos());

    const localOffers = getLocalOffers().filter((o) => o.isActive !== false);
    if (localOffers.length > 0) {
      setSegments(
        localOffers.map((o, idx) => ({
          label: o.name,
          color: o.color || OFFICIAL_OFFERS[idx % OFFICIAL_OFFERS.length].color,
          probability: 100 / localOffers.length,
          offerId: o._id,
        })),
      );
    }

    const loadCampaignSegments = async () => {
      try {
        const endpoint =
          activeCampaignId && activeCampaignId !== 'default'
            ? `/campaigns/public/${activeCampaignId}`
            : '/campaigns/public';
        const res = await api.get(endpoint);
        const wheelSegs = res.data?.wheel?.segments || res.data?.segments;
        if (Array.isArray(wheelSegs) && wheelSegs.length >= 2) {
          setSegments(
            wheelSegs.map((seg: any, idx: number) => ({
              label: seg.label || OFFICIAL_OFFERS[idx % OFFICIAL_OFFERS.length].label,
              color: seg.color || OFFICIAL_OFFERS[idx % OFFICIAL_OFFERS.length].color,
              probability: seg.probability ?? 100 / wheelSegs.length,
              offerId: seg.offerId,
            })),
          );
        }
      } catch {
        // Keep OFFICIAL_OFFERS fallback when offline or no custom wheel seeded
      }
    };

    const loadPublicGallery = async () => {
      try {
        const res = await api.get('/gallery/public');
        if (Array.isArray(res.data) && res.data.length > 0) {
          const normalized: GalleryPhotoItem[] = res.data.map((p: any) => ({
            id: p._id || p.id || `gal-${Date.now()}`,
            url: p.url,
            category: p.category || 'Showroom',
            title: p.title,
            subtitle: p.subtitle || '',
            createdAt: p.createdAt,
          }));
          setGalleryPhotos(normalized);
          saveGalleryPhotos(normalized);
        }
      } catch {
        // Keep localStorage gallery fallback when backend is offline
      }
    };

    loadPublicGallery();
    loadCampaignSegments();
  }, [activeCampaignId]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  // Scroll smoothly to section
  const scrollToForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToSpin = () => {
    spinSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Contact Form Submission (NO OTP!)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/\D/g, '');
    const cleanEmail = customerEmail.trim().toLowerCase();

    if (!cleanName) {
      setFormError('Please enter your full name / உங்கள் பெயரை உள்ளிடவும்');
      return;
    }

    if (!cleanPhone || cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number / சரியான 10 இலக்க அலைபேசி எண்ணை உள்ளிடவும்');
      return;
    }

    // Save registration details to state & session
    sessionStorage.setItem('customerName', cleanName);
    sessionStorage.setItem('customerPhone', cleanPhone);
    sessionStorage.setItem('customerEmail', cleanEmail || `${cleanPhone}@customer.eyeland`);

    // Advance directly to Spin Wheel without email OTP verification
    setFlowState('ready');

    // Smooth scroll down to Spin Wheel
    setTimeout(() => {
      spinSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  // Wheel Spin Execution
  const handleSpinClick = async () => {
    if (flowState === 'spinning') return;
    setSpinError('');
    setFlowState('spinning');

    const cleanName = customerName.trim() || sessionStorage.getItem('customerName') || 'Valued Customer';
    const cleanPhone = customerPhone.replace(/\D/g, '') || sessionStorage.getItem('customerPhone') || '';
    const cleanEmail = customerEmail.trim().toLowerCase() || sessionStorage.getItem('customerEmail') || `${cleanPhone}@customer.eyeland`;

    try {
      // Direct spin endpoint call
      let data: SpinResult | null = null;
      try {
        const res = await api.post(`/spin/public/${activeCampaignId}`, {
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        });
        data = res.data;
      } catch (err: any) {
        if (err?.response?.status === 403) {
          setSpinError(
            'இந்த அலைபேசி எண்ணில் ஏற்கனவே சுழற்றப்பட்டுவிட்டது! / You have already spun the wheel with this mobile number.',
          );
          setFlowState('ready');
          return;
        }
        const res2 = await api.post(`/spin/campaign/${activeCampaignId}`, {
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        });
        data = res2.data;
      }

      if (data && data.result) {
        // Align wheel landing index with the displayed segments
        const offerNorm = (data.result.offerName || data.result.segmentLabel || '').trim().toLowerCase();
        const matchedIdx = segments.findIndex(
          (s) => s.label.trim().toLowerCase() === offerNorm,
        );
        const safeIndex =
          matchedIdx >= 0
            ? matchedIdx
            : Math.max(0, Math.min(data.segmentIndex ?? 0, segments.length - 1));

        setSpinResult({ ...data, segmentIndex: safeIndex });
        setWinningIndex(safeIndex);

        // Store customer registration lead in customer storage for admin
        saveCustomerRegistration({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          campaignName: 'Grand Store Lucky Spin',
          prizeWon: data.result.offerName,
          couponCode: data.coupon.code,
          isRedeemed: false,
        });
        return;
      }
      throw new Error('Local fallback');
    } catch (outerErr: any) {
      if (outerErr?.response?.status === 403) {
        setSpinError(
          'இந்த அலைபேசி எண்ணில் ஏற்கனவே சுழற்றப்பட்டுவிட்டது! / You have already spun the wheel with this mobile number.',
        );
        setFlowState('ready');
        return;
      }
      // Local fallback calculation when backend is offline
      const randIndex = Math.floor(Math.random() * segments.length);
      const selected = segments[randIndex];
      const randomCode = 'EYELAND-' + Math.random().toString(36).substring(2, 8).toUpperCase();

      // Match exact discountType & discountValue from Admin/Local Offers or label
      const matchedLocal = getLocalOffers().find(
        (o) => o.name.trim().toLowerCase() === selected.label.trim().toLowerCase(),
      );
      const labelLower = selected.label.toLowerCase();
      const pctMatch = selected.label.match(/(\d+)\s*%/);

      let resolvedDiscountType: 'percentage' | 'fixed' | 'freebie' | 'tryAgain' =
        matchedLocal?.discountType || 'freebie';
      let resolvedDiscountValue = matchedLocal?.discountValue ?? 0;

      if (!matchedLocal) {
        if (pctMatch) {
          resolvedDiscountType = 'percentage';
          resolvedDiscountValue = parseInt(pctMatch[1], 10);
        } else if (labelLower.includes('exchange')) {
          resolvedDiscountType = 'fixed';
          resolvedDiscountValue = 300;
        } else {
          resolvedDiscountType = 'freebie';
          resolvedDiscountValue = 0;
        }
      }

      const fallbackResult: SpinResult = {
        success: true,
        segmentIndex: randIndex,
        spinId: `spin-${Date.now()}`,
        result: {
          offerName: selected.label,
          discountType: resolvedDiscountType,
          discountValue: resolvedDiscountValue,
          description: matchedLocal?.description || `Exclusive In-Store Customer Voucher: ${selected.label}`,
          terms: matchedLocal?.terms || 'Valid at THE EYE LAND OPTICALS, Rajapalayam branch for prescription lenses, frames & sunglasses.',
          segmentLabel: selected.label,
          segmentColor: selected.color,
        },
        coupon: {
          _id: `coup-${Date.now()}`,
          code: randomCode,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
      };

      setSpinResult(fallbackResult);
      setWinningIndex(randIndex);

      // Save customer lead locally for admin view
      saveCustomerRegistration({
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        campaignName: 'Grand Store Lucky Spin',
        prizeWon: selected.label,
        couponCode: randomCode,
        isRedeemed: false,
      });
    }
  };

  // Wheel Spin Completion
  const handleSpinEnd = () => {
    setFlowState('result');

    // Confetti burst
    const pieces = Array.from({ length: 65 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: getRandomConfettiColor(),
      delay: Math.random() * 2,
    }));
    setConfetti(pieces);

    setTimeout(() => {
      spinSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  };

  // Handle Review Submission
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    addCustomerReview({
      name: reviewName.trim(),
      location: reviewLocation.trim() || 'Rajapalayam',
      rating: reviewRating,
      comment: reviewComment.trim(),
      prizeWon: reviewPrize.trim() || 'Store Customer',
    });

    setReviews(getLocalReviews());
    setReviewSuccessMsg('நன்றி! உங்கள் விமர்சனம் வெற்றிகரமாக பதிவானது! / Thank you for your review!');
    setTimeout(() => {
      setReviewSuccessMsg('');
      setIsReviewModalOpen(false);
      setReviewName('');
      setReviewComment('');
    }, 2000);
  };

  const filteredPhotos = galleryFilter === 'All'
    ? galleryPhotos
    : galleryPhotos.filter((p) => p.category === galleryFilter);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#060c17] via-[#0a1426] to-[#060c17] text-white flex flex-col justify-between font-body relative overflow-x-hidden selection:bg-sky-400 selection:text-white">
      {/* Premium Ambient Luxury Orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl animate-ambient-orb" />
        <div
          className="absolute top-1/2 -right-24 w-96 h-96 rounded-full bg-[#e6b94d]/10 blur-3xl animate-ambient-orb"
          style={{ animationDelay: '3.5s' }}
        />
      </div>

      {/* Snowfall Overlay (Christmas Celebration Mode) */}
      <SnowfallOverlay enabled={christmasMode} />

      {/* Confetti Explosion on Win */}
      {confetti.map((c) => (
        <div
          key={c.id}
          className="confetti-piece z-50 rounded-sm"
          style={{
            left: `${c.left}%`,
            backgroundColor: c.color,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}

      {/* ========================================================================= */}
      {/* 1. TOP UTILITY ANNOUNCEMENT BAR (LIGHT BLUE & WHITE THEME)                */}
      {/* ========================================================================= */}
      <div className="bg-sky-50 border-b border-sky-200 py-1.5 sm:py-2 px-3 sm:px-4 text-[11px] sm:text-xs z-30 text-slate-700">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
          {/* Live Store Status & Timing */}
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-bold text-emerald-700 tracking-tight sm:tracking-wide truncate">
                OPEN: 9:30 AM – 9:30 PM
              </span>
              <span className="hidden sm:inline font-semibold text-emerald-700">(All 7 Days)</span>
              <span className="hidden md:inline text-sky-300">•</span>
              <span className="hidden md:inline text-sky-800 font-medium">Rajapalayam, Chathirapatti Main Road</span>
            </div>

            {/* Mobile-only Christmas Toggle */}
            <button
              onClick={() => setChristmasMode((prev) => !prev)}
              className={`sm:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer shrink-0 ${
                christmasMode
                  ? 'bg-red-600 text-white border-red-700 shadow-sm'
                  : 'bg-white text-sky-700 border-sky-300'
              }`}
            >
              <span>{christmasMode ? '🎄' : '✨'}</span>
              <span>{christmasMode ? 'Xmas ON' : 'Xmas OFF'}</span>
            </button>
          </div>

          {/* Quick Actions, Christmas Mode Toggle & Admin Shortcut */}
          <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4 text-slate-700">
            <button
              onClick={() => setChristmasMode((prev) => !prev)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                christmasMode
                  ? 'bg-red-600 text-white border-red-700 shadow-sm'
                  : 'bg-white text-sky-700 border-sky-300 hover:bg-sky-100'
              }`}
              title="Toggle Christmas Thatha Celebration Mode"
            >
              <span>{christmasMode ? '🎄' : '✨'}</span>
              <span>{christmasMode ? 'Christmas Mode: ON' : 'Christmas Mode: OFF'}</span>
            </button>
            <span className="hidden sm:inline text-sky-300">|</span>
            <a
              href="tel:+918090909433"
              className="inline-flex items-center gap-1 text-sky-800 hover:text-sky-600 transition-colors"
            >
              <FiPhone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-600 shrink-0" />
              <span className="font-bold whitespace-nowrap">+91 80909 09433</span>
            </a>
            <span className="text-sky-300">|</span>
            <a
              href="https://wa.me/918090909433?text=Hello%20THE%20EYE%20LAND%20OPTICALS%20Rajapalayam!"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-600 font-bold transition-colors whitespace-nowrap"
            >
              <FiMessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>
            <span className="text-sky-300">|</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 text-sky-700 hover:text-sky-900 font-bold transition-colors whitespace-nowrap"
            >
              <FiLock className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>Admin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN HEADER NAVBAR (WHITE & LIGHT BLUE THEME)                          */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-sky-200 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Logo & Bilingual Slogan */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group min-w-0 lg:shrink-0">
            <div className="w-14 h-10 sm:w-16 sm:h-11 shrink-0 rounded-xl bg-white border border-sky-200 p-1 shadow-sm group-hover:scale-105 transition-transform flex items-center justify-center overflow-hidden">
              <img
                src="/images/tel-logo.jpg"
                alt="THE EYE LAND Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-sm sm:text-base xl:text-lg tracking-wide text-slate-900 truncate lg:whitespace-nowrap">
                  தி ஐ லேண்ட் ஆப்டிகல்ஸ்
                </span>
                <span className="hidden 2xl:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 border border-sky-300 shrink-0">
                  RAJAPALAYAM
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-sky-600 font-bold tracking-wide truncate lg:whitespace-nowrap">
                (விழிக்கு ஒரு புதிய வழி) • THE EYE LAND OPTICALS
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links (Single-Line, Never Wraps) */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-xs xl:text-sm font-semibold text-slate-700 whitespace-nowrap">
            <a href="#hero-slider" className="hover:text-sky-600 transition-colors whitespace-nowrap">
              Home
            </a>
            <a href="#offers-list" className="hover:text-sky-600 transition-colors whitespace-nowrap">
              Offers
            </a>
            <a href="#shop-photos" className="hover:text-sky-600 transition-colors whitespace-nowrap">
              Gallery
            </a>
            <a
              href="#spin-section"
              className="text-sky-600 hover:text-sky-700 font-bold bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-200 transition-colors whitespace-nowrap"
            >
              Spin &amp; Win
            </a>
            <a href="#reviews-section" className="hover:text-sky-600 transition-colors whitespace-nowrap">
              Reviews
            </a>
            <a href="#location-footer" className="hover:text-sky-600 transition-colors whitespace-nowrap">
              Location
            </a>
          </nav>

          {/* Action Buttons + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={scrollToForm}
              className="bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 text-white font-black text-[11px] sm:text-xs xl:text-sm py-2 px-3 sm:py-2.5 sm:px-4 xl:px-5 rounded-xl shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer"
            >
              <FiGift className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Spin &amp; Win</span>
              <span className="hidden sm:inline">Now</span>
            </button>
            <Link
              to="/admin/login"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold border border-sky-200 transition-colors whitespace-nowrap"
              title="Admin & Staff Portal"
            >
              <FiLock className="w-3.5 h-3.5 text-sky-600" />
              <span>Admin</span>
            </Link>
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-sky-100 px-4 py-3 space-y-1 shadow-lg">
            {[
              { href: '#hero-slider', label: 'Home' },
              { href: '#offers-list', label: 'Offers (8 Deals)' },
              { href: '#shop-photos', label: 'Gallery & Store Photos' },
              { href: '#spin-section', label: '🎡 Spin & Win Wheel', highlight: true },
              { href: '#reviews-section', label: 'Customer Reviews' },
              { href: '#location-footer', label: 'Location & Google Map' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-semibold ${
                  item.highlight
                    ? 'bg-sky-50 text-sky-700 font-bold border border-sky-200'
                    : 'text-slate-700 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Christmas Celebration Fairy Lights Ribbon */}
      <ChristmasGarland enabled={christmasMode} />

      {/* ========================================================================= */}
      {/* 3. HERO SLIDER SECTION (Full-Width / Modern Wide Carousel)                */}
      {/* ========================================================================= */}
      <section id="hero-slider" className="relative w-full overflow-hidden bg-[#0a101b] select-none">
        <div className="relative h-[450px] sm:h-[540px] md:h-[600px] w-full">
          {HERO_SLIDES.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                currentSlide === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* Background Image with Dark Vignette */}
              <img
                src={slide.image}
                alt={slide.titleEn}
                className="w-full h-full object-cover object-center scale-105 animate-pulse-glow"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1322] via-[#0b1322]/90 to-[#0b1322]/40 sm:to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1322] via-transparent to-black/40" />

              {/* Slide Content */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-14 w-full">
                  <div className="max-w-2xl space-y-3 sm:space-y-4">
                    {/* Tag Badge */}
                    <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#e6b94d]/20 border border-[#e6b94d]/40 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-[#ffd466] shadow-md backdrop-blur-sm">
                      <FiStar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#ffd466] shrink-0" />
                      <span className="leading-snug">{slide.tagTamil} • {slide.tagEn}</span>
                    </div>

                    {/* Headline */}
                    <div className="space-y-1">
                      <h1 className="text-2xl sm:text-4xl md:text-5xl font-display font-black text-white tracking-tight drop-shadow-md leading-tight">
                        {slide.titleTamil}
                      </h1>
                      <p className="text-base sm:text-2xl font-extrabold text-[#ffd466] drop-shadow-sm">
                        {slide.sloganTamil}
                      </p>
                      <p className="text-[11px] sm:text-sm font-semibold tracking-wider text-[#a0badb] uppercase">
                        {slide.titleEn}
                      </p>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-base text-white/85 leading-relaxed max-w-xl line-clamp-3 sm:line-clamp-none">
                      {slide.description}
                    </p>

                    {/* CTA Buttons */}
                    <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <button
                        onClick={scrollToForm}
                        className="bg-gradient-to-r from-[#d4af37] via-[#ffd466] to-[#aa771c] text-[#0b1322] font-black py-2.5 px-4 sm:py-3.5 sm:px-7 rounded-xl shadow-xl hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 text-xs sm:text-base cursor-pointer"
                      >
                        <FiGift className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>{slide.ctaPrimary}</span>
                      </button>
                      <a
                        href="#location-footer"
                        className="bg-[#17253a]/90 hover:bg-[#20334d] text-white font-bold py-2.5 px-4 sm:py-3.5 sm:px-6 rounded-xl border border-[#354f75] shadow-lg transition-colors flex items-center gap-1.5 sm:gap-2 text-xs sm:text-base"
                      >
                        <FiMapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#e6b94d]" />
                        <span>{slide.ctaSecondary}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Slider Prev / Next Controls (Hidden on mobile sides so they never overlap text) */}
          <button
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white items-center justify-center transition-all backdrop-blur-sm cursor-pointer"
          >
            <FiChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Next Slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/40 hover:bg-black/70 border border-white/20 text-white items-center justify-center transition-all backdrop-blur-sm cursor-pointer"
          >
            <FiChevronRight className="w-6 h-6" />
          </button>

          {/* Slider Indicator Dots */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 sm:h-2.5 rounded-full transition-all cursor-pointer ${
                  currentSlide === idx ? 'w-7 sm:w-8 bg-[#e6b94d]' : 'w-2 sm:w-2.5 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. OFFICIAL OFFERS HIGHLIGHT BANNER (PREMIUM ANIMATED)                    */}
      {/* ========================================================================= */}
      <section id="offers-list" className="relative bg-gradient-to-b from-[#0c1729] to-[#08101e] border-y border-sky-500/20 py-10 sm:py-12 px-4 sm:px-6 z-10">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300 bg-sky-500/10 px-3.5 py-1 rounded-full border border-sky-400/30 animate-float-gentle">
              ✨ Exclusive In-Store Lucky Draw Prizes
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-white">
              Wheel Spin Rewards &amp; Festival Offers
            </h2>
            <p className="text-xs sm:text-sm text-[#95b3d6] max-w-xl mx-auto">
              சுழற்றி இந்த 8 பிரம்மாண்ட சலுகைகளில் ஒன்றை இலவசமாக வெல்லுங்கள்!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {segments.map((offer, idx) => (
              <div
                key={idx}
                onClick={scrollToForm}
                className="premium-card cursor-pointer bg-gradient-to-br from-[#132238] to-[#0d192b] border border-sky-400/25 hover:border-sky-400 p-4 rounded-2xl shadow-lg group flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-400/30">
                    Offer #{idx + 1}
                  </span>
                  <h3 className="font-bold text-sm sm:text-base text-white group-hover:text-[#ffd466] transition-colors">
                    {offer.label}
                  </h3>
                </div>
                <div className="pt-3 flex items-center justify-between text-xs text-[#89a7cc]">
                  <span>Guaranteed Prize</span>
                  <span className="text-[#ffd466] font-bold group-hover:translate-x-1 transition-transform">100% Win →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SHOP PHOTOS & OPTICAL SHOWCASE SLIDE SECTION                           */}
      {/* ========================================================================= */}
      <section id="shop-photos" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6b94d]/10 border border-[#e6b94d]/30 text-[#e6b94d] text-xs font-bold uppercase tracking-wider">
              <FiEye className="w-3.5 h-3.5" />
              <span>Rajapalayam Store Gallery</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
              Shop Photos & Optical Showcase
            </h2>
            <p className="text-xs sm:text-sm text-[#8ba6c6] mt-1">
              Visit our state-of-the-art optical showroom at Chathirapatti Main Road, Rajapalayam
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="inline-flex bg-[#142236] p-1 rounded-xl border border-[#253956] text-xs font-semibold">
            {(['All', 'Showroom', 'Sunglasses', 'Clinic'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setGalleryFilter(tab)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  galleryFilter === tab
                    ? 'bg-[#e6b94d] text-[#0b1322] font-bold shadow-md'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo, i) => (
            <div
              key={i}
              className="premium-card bg-gradient-to-br from-[#132238] to-[#0d1829] rounded-2xl overflow-hidden border border-sky-400/25 hover:border-sky-400 shadow-xl group"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#0c1624]">
                <img
                  src={photo.url}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091221] via-transparent to-transparent opacity-80" />
                <span className="absolute top-3 left-3 bg-gradient-to-r from-sky-400 to-sky-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                  {photo.category}
                </span>
              </div>
              <div className="p-4 space-y-1">
                <h3 className="font-bold text-white text-base group-hover:text-sky-300 transition-colors">
                  {photo.title}
                </h3>
                <p className="text-xs text-[#89a7cc]">
                  {photo.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* 6. CUSTOMER CONTACT DETAILS FORM (WIDE + OPTICS WALK SHOWROOM BACKGROUND)  */}
      {/* ========================================================================= */}
      <section
        id="spin-section"
        ref={formSectionRef}
        className="relative py-16 sm:py-24 px-4 sm:px-6 bg-[#080f1a] border-y border-[#1e314d] overflow-hidden"
      >
        {/* Background Image: Man walking & browsing glasses in luxury optical boutique */}
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1574781330855-d0db8cc6a79c?auto=format&fit=crop&w=2000&q=85"
            alt="Customer walking in optical showroom"
            className="w-full h-full object-cover object-center opacity-35 filter brightness-75 contrast-110 scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080f1a]/95 via-[#0c1626]/85 to-[#080f1a]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080f1a] via-transparent to-[#080f1a]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e6b94d] bg-[#e6b94d]/15 px-4 py-1.5 rounded-full border border-[#e6b94d]/30 inline-flex items-center gap-2">
              <FiGift className="w-3.5 h-3.5" />
              <span>Direct In-Store Spin & Win Entry • No Email OTP</span>
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black text-white tracking-tight">
              Fill Form & Spin the Lucky Wheel
            </h2>
            <p className="text-xs sm:text-base text-[#9ab4d6] max-w-2xl mx-auto">
              தகவலை உள்ளிட்டு சுழற்றுங்கள் — <strong className="text-emerald-400">No Email OTP Needed!</strong> உங்கள் சலுகை வவுச்சரை இராஜபாளையம் கடையில் உடனடியாக பெற்றுக்கொள்ளுங்கள்.
            </p>
          </div>

          {/* Stepper Guide */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center text-xs font-bold max-w-3xl mx-auto">
            <div className="p-3 sm:p-3.5 rounded-2xl bg-[#17273c] border border-[#e6b94d] text-[#ffd466] shadow-lg">
              <span className="block text-[10px] uppercase text-[#e6b94d]">Step 1</span>
              <span>1. Enter Contact Details</span>
            </div>
            <div className="p-3 sm:p-3.5 rounded-2xl bg-[#142133] border border-[#253956] text-white/70">
              <span className="block text-[10px] uppercase text-white/40">Step 2</span>
              <span>2. Spin Lucky Wheel</span>
            </div>
            <div className="p-3 sm:p-3.5 rounded-2xl bg-[#142133] border border-[#253956] text-white/70">
              <span className="block text-[10px] uppercase text-white/40">Step 3</span>
              <span>3. Visit Branch & Redeem</span>
            </div>
          </div>

          {/* Form Card: Wide Screen Layout (max-w-6xl) with Optical Walk Showcase */}
          {flowState === 'form' && (
            <div className="bg-[#111c2e]/95 backdrop-blur-xl border-2 border-[#2b446a] rounded-3xl shadow-2xl overflow-hidden max-w-6xl w-full mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Left Side: Man in Optics Walk Showroom Image + Store Highlights (5 cols) */}
                <div className="lg:col-span-5 relative min-h-[380px] lg:min-h-[500px] flex flex-col justify-between p-6 sm:p-8 overflow-hidden bg-[#0e1726]">
                  {/* High Quality Optical Store Shopping Visual */}
                  <img
                    src="https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=1000&q=85"
                    alt="Customer browsing designer frames in optical showroom"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  {/* Subtle Dark Vignette for crisp text overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09111e] via-[#09111e]/75 to-[#09111e]/40" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#09111e]/60" />

                  {/* Top Badge */}
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6b94d]/25 backdrop-blur-md border border-[#e6b94d]/50 text-[#ffd466] text-xs font-bold uppercase tracking-wider shadow-lg">
                      <FiStar className="w-3.5 h-3.5 text-[#ffd466]" />
                      <span>Rajapalayam Store Experience</span>
                    </div>
                  </div>

                  {/* Bottom Content & Highlights */}
                  <div className="relative z-10 space-y-4 pt-12">
                    <div>
                      <h4 className="text-xl sm:text-2xl font-display font-black text-white drop-shadow">
                        தி ஐ லேண்ட் ஆப்டிகல்ஸ்
                      </h4>
                      <p className="text-xs text-[#ffd466] font-semibold mt-0.5 drop-shadow">
                        (விழிக்கு ஒரு புதிய வழி) • THE EYE LAND OPTICALS
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#cbdcf2] leading-relaxed drop-shadow">
                      Walk into our Rajapalayam showroom to browse 1,000+ designer spectacles, try on luxury sunglasses, and claim your guaranteed spin discount!
                    </p>

                    {/* Quick Store Highlights */}
                    <div className="space-y-2 pt-1 text-xs">
                      <div className="flex items-center gap-2 text-white/95 drop-shadow">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-400 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">✓</span>
                        <span className="font-medium">100% Guaranteed Prize on Every Spin</span>
                      </div>
                      <div className="flex items-center gap-2 text-white/95 drop-shadow">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-400 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">✓</span>
                        <span className="font-medium">Free 10-Min Japanese Computer Eye Testing</span>
                      </div>
                      <div className="flex items-center gap-2 text-white/95 drop-shadow">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/30 border border-emerald-400 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">✓</span>
                        <span className="font-medium">1,000+ Frames & Sunglasses in stock</span>
                      </div>
                    </div>

                    {/* Store Address & Hours mini banner */}
                    <div className="mt-4 pt-3.5 border-t border-white/15 text-[11px] text-[#9cb6d8] space-y-1 backdrop-blur-sm bg-black/20 p-3 rounded-xl border border-white/10">
                      <p className="flex items-center gap-1.5 text-white font-medium">
                        <FiMapPin className="w-3.5 h-3.5 text-[#e6b94d] shrink-0" />
                        <span className="truncate">174, K.S.R Complex, Chathirapatti Main Rd, Rajapalayam</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                        <FiClock className="w-3.5 h-3.5 shrink-0" />
                        <span>Open Today: 9:30 AM – 9:30 PM (All 7 Days)</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side: Spacious Form Inputs (7 cols) */}
                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 space-y-6 flex flex-col justify-center bg-[#132034]">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                      <FiCheckCircle className="w-3.5 h-3.5" />
                      <span>Instant Access • No Email OTP</span>
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                      Customer Registration Form
                    </h3>
                    <p className="text-xs sm:text-sm text-[#8faacb]">
                      Enter your contact details below to unlock your lucky spin immediately!
                    </p>
                  </div>

                  {formError && (
                    <div className="bg-red-500/20 border border-red-500/40 p-3.5 rounded-xl text-red-200 text-xs sm:text-sm text-center">
                      {formError}
                    </div>
                  )}

                  <form onSubmit={handleFormSubmit} className="space-y-5">
                    {/* Customer Full Name */}
                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-bold text-[#b4c9e3] uppercase tracking-wider">
                        Customer Name (உங்கள் பெயர்) <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7691b3] w-4 h-4" />
                        <input
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Rajesh Kumar"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-[#30486c] bg-[#1a2a40] text-white text-sm sm:text-base placeholder-[#6984a8] focus:border-[#e6b94d] focus:ring-2 focus:ring-[#e6b94d]/25 outline-none transition-all shadow-inner"
                          required
                        />
                      </div>
                    </div>

                    {/* Mobile Number */}
                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-bold text-[#b4c9e3] uppercase tracking-wider">
                        Mobile / WhatsApp Number (அலைபேசி எண்) <span className="text-red-400">*</span>
                      </label>
                      <div className="relative flex">
                        <span className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-[#30486c] bg-[#111b2b] text-[#e6b94d] font-bold text-sm">
                          +91
                        </span>
                        <div className="relative flex-1">
                          <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7691b3] w-4 h-4" />
                          <input
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="98765 43210"
                            maxLength={10}
                            className="w-full pl-10 pr-4 py-3.5 rounded-r-xl border border-[#30486c] bg-[#1a2a40] text-white text-sm sm:text-base placeholder-[#6984a8] focus:border-[#e6b94d] focus:ring-2 focus:ring-[#e6b94d]/25 outline-none transition-all shadow-inner tracking-wider font-mono"
                            required
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-[#7893b5]">
                        Your lucky voucher coupon code will be assigned to this mobile number.
                      </p>
                    </div>

                    {/* Email Address */}
                    <div className="space-y-1.5 text-left">
                      <label className="block text-xs font-bold text-[#b4c9e3] uppercase tracking-wider">
                        Email Address <span className="text-[#88a3c4] font-normal text-[11px]">(Optional)</span>
                      </label>
                      <div className="relative">
                        <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7691b3] w-4 h-4" />
                        <input
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="customer@example.com"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-[#30486c] bg-[#1a2a40] text-white text-sm sm:text-base placeholder-[#6984a8] focus:border-[#e6b94d] focus:ring-2 focus:ring-[#e6b94d]/25 outline-none transition-all shadow-inner"
                        />
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full bg-gradient-to-r from-[#d4af37] via-[#ffd466] to-[#aa771c] hover:brightness-110 active:scale-[0.98] text-[#0b1322] font-black py-4 px-6 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 text-base tracking-wide border border-white/40 cursor-pointer"
                    >
                      <span>Submit & Spin Lucky Wheel Now</span>
                      <FiArrowRight className="w-5 h-5" />
                    </button>
                  </form>

                  <div className="pt-2 flex items-center justify-center gap-2 text-xs text-[#7c97b8] border-t border-white/5">
                    <FiShield className="w-4 h-4 text-emerald-400" />
                    <span>No OTP required • 100% Privacy Protected • In-store Rajapalayam redemption</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Wheel Stage (Unlocked!) - Expanded Width (max-w-4xl) */}
          <div ref={spinSectionRef} />

          {(flowState === 'ready' || flowState === 'spinning') && (
            <div className="bg-[#17253a]/95 backdrop-blur-xl border-2 border-[#2b4163] rounded-3xl p-6 sm:p-10 shadow-2xl text-center space-y-6 max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-[#121f31] border border-[#283e5e] px-4 py-1.5 rounded-full text-xs text-white">
                <FiCheckCircle className="w-4 h-4 text-emerald-400" />
                <span>
                  Customer: <strong className="text-white">{customerName}</strong> ({customerPhone})
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-white">
                  Tap Below to Spin the Lucky Wheel!
                </h3>
                <p className="text-xs sm:text-sm text-[#8faacb]">
                  வெற்றி நிச்சயம்! இராஜபாளையம் கடையில் உடனடியாக தள்ளுபடி பெறுங்கள்.
                </p>
              </div>

              {/* Wheel */}
              <div className="py-4 flex justify-center">
                <SpinWheel
                  segments={segments}
                  winningIndex={winningIndex}
                  spinning={flowState === 'spinning'}
                  onSpinEnd={handleSpinEnd}
                  size={typeof window !== 'undefined' && window.innerWidth < 420 ? 320 : typeof window !== 'undefined' && window.innerWidth < 640 ? 350 : 380}
                />
              </div>

              {spinError && (
                <div className="bg-red-500/20 border border-red-500/40 p-3 rounded-xl text-red-200 text-xs sm:text-sm max-w-md mx-auto">
                  {spinError}
                </div>
              )}

              {/* Spin Button */}
              <button
                onClick={handleSpinClick}
                disabled={flowState === 'spinning'}
                className="w-full max-w-md mx-auto bg-gradient-to-r from-[#d4af37] via-[#ffd466] to-[#aa771c] hover:brightness-110 active:scale-95 text-[#0b1322] font-black text-lg py-4 px-8 rounded-2xl shadow-[0_10px_35px_rgba(212,175,55,0.4)] transition-all flex items-center justify-center gap-2 uppercase tracking-wider border-2 border-white/60 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {flowState === 'spinning' ? (
                  <span className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-[#0b1322] border-t-transparent rounded-full animate-spin" />
                    Spinning Wheel...
                  </span>
                ) : (
                  <>
                    <FiAward className="w-6 h-6" /> SPIN TO WIN NOW
                  </>
                )}
              </button>
            </div>
          )}

          {/* Winner Coupon Result Stage */}
          {flowState === 'result' && spinResult && (
            <div className="space-y-6 max-w-xl mx-auto">
              <div className="text-center space-y-2 bg-[#17253a] p-6 rounded-3xl border border-[#2b4163] shadow-2xl">
                <span className="text-4xl animate-bounce inline-block">🎉 🥳 🎊</span>
                <h3 className="text-2xl sm:text-3xl font-display font-black text-[#ffd466]">
                  Congratulations, {customerName}!
                </h3>
                <p className="text-white text-base font-semibold">
                  You won: <span className="text-[#ffd466] font-bold">{spinResult.result.offerName}</span>
                </p>
                <p className="text-xs text-[#8ca8ca]">
                  Show this coupon code at THE EYE LAND OPTICALS, Rajapalayam billing counter to claim your reward!
                </p>
              </div>

              {/* Branded Coupon Card */}
              <CouponCard
                coupon={{
                  code: spinResult.coupon.code,
                  expiresAt: spinResult.coupon.expiresAt,
                }}
                offer={{
                  name: spinResult.result.offerName,
                  description: spinResult.result.description,
                  discountType: spinResult.result.discountType,
                  discountValue: spinResult.result.discountValue,
                  terms: spinResult.result.terms,
                }}
              />

              {/* Visit Branch Actions */}
              <div className="bg-[#121f31] p-5 rounded-2xl border border-[#253956] text-center space-y-3 shadow-xl">
                <p className="text-xs sm:text-sm text-white/90 font-medium">
                  📍 <strong>Visit Our Branch to Redeem:</strong><br />
                  174, K.S.R Complex (Opp. Jayaram Mill), Chathirapatti Main Road, Rajapalayam - 626117
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <a
                    href={GOOGLE_MAPS_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-[#e6b94d] hover:bg-[#ffd466] text-[#0b1322] font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors shadow-md"
                  >
                    <FiNavigation className="w-4 h-4" /> Get Directions
                  </a>
                  <a
                    href="tel:+918090909433"
                    className="bg-[#1e324c] hover:bg-[#284163] text-white font-bold py-3 px-4 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors border border-[#354f73]"
                  >
                    <FiPhone className="w-4 h-4 text-[#e6b94d]" /> Call Store
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. CUSTOMER REVIEWS & "ADD REVIEW" SECTION                                */}
      {/* ========================================================================= */}
      <section id="reviews-section" className="py-12 px-4 sm:px-6 max-w-7xl mx-auto w-full space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e6b94d]/10 border border-[#e6b94d]/30 text-[#e6b94d] text-xs font-bold uppercase tracking-wider">
              <FiSmile className="w-3.5 h-3.5" />
              <span>Customer Satisfaction</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-black text-white mt-1">
              Customer Reviews & Experiences
            </h2>
            <p className="text-xs sm:text-sm text-[#8ba6c6] mt-1">
              ⭐ 4.9/5 Rating from 350+ happy customers in Rajapalayam & surrounding areas
            </p>
          </div>

          <button
            onClick={() => setIsReviewModalOpen(true)}
            className="bg-[#17253a] hover:bg-[#20334d] text-[#ffd466] font-bold text-xs sm:text-sm py-2.5 px-5 rounded-xl border border-[#e6b94d]/40 shadow-lg transition-all flex items-center gap-2 self-start md:self-auto"
          >
            <FiPlus className="w-4 h-4 text-[#e6b94d]" />
            <span>Add Your Review / விமர்சனம் பகிர்க</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="premium-card bg-gradient-to-br from-[#132238] to-[#0d1829] p-5 rounded-2xl border border-sky-400/25 hover:border-sky-400 shadow-lg flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                {/* Stars */}
                <div className="flex items-center gap-1 text-[#e6b94d]">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <FiStar key={idx} className="w-4 h-4 fill-[#e6b94d]" />
                  ))}
                </div>
                <p className="text-xs text-white/90 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[11px]">
                <div>
                  <strong className="block text-white font-bold">{rev.name}</strong>
                  <span className="text-[#7c97b8]">{rev.location}</span>
                </div>
                {rev.prizeWon && (
                  <span className="text-[10px] font-semibold text-[#ffd466] bg-[#e6b94d]/10 px-2 py-0.5 rounded border border-[#e6b94d]/30">
                    Won Prize
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Add Review Modal */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#17253a] border border-[#2b4163] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative space-y-4">
            <button
              onClick={() => setIsReviewModalOpen(false)}
              className="absolute top-5 right-5 text-white/60 hover:text-white"
            >
              <FiX className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white">
                Write a Review for THE EYE LAND OPTICALS
              </h3>
              <p className="text-xs text-[#8ca8ca]">
                Share your store experience or lucky draw prize experience with us!
              </p>
            </div>

            {reviewSuccessMsg ? (
              <div className="bg-emerald-500/20 border border-emerald-500/40 p-4 rounded-xl text-emerald-300 text-sm text-center">
                {reviewSuccessMsg}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3 text-left">
                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1">
                    Your Name (உங்கள் பெயர்) *
                  </label>
                  <input
                    type="text"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="e.g. S. Murugesan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#30486c] bg-[#1d2e46] text-white text-xs sm:text-sm focus:border-[#e6b94d] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1">
                    Location / பகுதி *
                  </label>
                  <input
                    type="text"
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="e.g. Rajapalayam Town / R.R. Nagar"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#30486c] bg-[#1d2e46] text-white text-xs sm:text-sm focus:border-[#e6b94d] outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1">
                    Rating (மதிப்பீடு)
                  </label>
                  <div className="flex gap-2 text-[#e6b94d]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="text-lg"
                      >
                        <FiStar className={`w-5 h-5 ${star <= reviewRating ? 'fill-[#e6b94d]' : 'text-gray-500'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-1">
                    Your Review Comment (உங்கள் கருத்து) *
                  </label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    rows={3}
                    placeholder="கண்ணாடி மற்றும் சலுகை பற்றிய உங்கள் அனுபவம்..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#30486c] bg-[#1d2e46] text-white text-xs sm:text-sm focus:border-[#e6b94d] outline-none resize-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(false)}
                    className="px-4 py-2 text-xs text-white/70 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#e6b94d] hover:bg-[#ffd466] text-[#0b1322] font-bold text-xs py-2 px-5 rounded-xl shadow transition-colors"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. FOOTER WITH SHOP LOCATION ADDRESS, GOOGLE MAP & ADMIN LINK             */}
      {/* ========================================================================= */}
      <footer id="location-footer" className="bg-[#080d17] border-t-2 border-[#1c2e47] pt-12 pb-8 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Store Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-11 rounded-xl bg-white border border-sky-200 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-md">
                  <img
                    src="/images/tel-logo.jpg"
                    alt="THE EYE LAND Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-white">
                    தி ஐ லேண்ட் ஆப்டிகல்ஸ்
                  </h3>
                  <p className="text-xs text-[#ffd466] font-semibold">
                    (விழிக்கு ஒரு புதிய வழி) • THE EYE LAND OPTICALS (A NEW WAY TO WAKE UP)
                  </p>
                </div>
              </div>

              {/* Exact Store Address */}
              <div className="bg-[#121e30] p-5 rounded-2xl border border-[#233852] space-y-2">
                <div className="flex items-start gap-3">
                  <FiMapPin className="w-5 h-5 text-[#e6b94d] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-white leading-relaxed">
                    <strong className="block text-[#e6b94d] font-bold mb-1">கடை முகவரி (Office Address):</strong>
                    <p className="font-medium text-white/95">{STORE_ADDRESS_TAMIL}</p>
                    <p className="text-[#8ba2bf] text-xs mt-1">{STORE_ADDRESS_EN}</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2.5">
                  <a
                    href={GOOGLE_MAPS_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#e6b94d] hover:bg-[#ffd466] text-[#0b1322] font-bold text-xs py-2 px-4 rounded-xl shadow-md transition-all"
                  >
                    <FiNavigation className="w-3.5 h-3.5" />
                    <span>Get Directions on Google Maps</span>
                  </a>
                  <a
                    href="tel:+918090909433"
                    className="inline-flex items-center gap-1.5 bg-[#1b2b40] hover:bg-[#253956] text-white font-semibold text-xs py-2 px-4 rounded-xl border border-[#354f73] transition-all"
                  >
                    <FiPhone className="w-3.5 h-3.5 text-[#e6b94d]" />
                    <span>Call: +91 80909 09433</span>
                  </a>
                </div>
              </div>

              {/* Store Timings */}
              <div className="text-xs text-[#9ab2cd] space-y-1">
                <p className="flex items-center gap-1.5">
                  <FiClock className="w-3.5 h-3.5 text-[#e6b94d]" />
                  <span>Shop Hours: <strong>Monday – Saturday (9:30 AM – 9:30 PM)</strong>, Sunday (10:00 AM – 8:30 PM)</span>
                </p>
                <p className="text-emerald-400 font-semibold pl-5">
                  ✓ Open All 7 Days • Free Computerized Eye Checkup
                </p>
              </div>
            </div>

            {/* Embedded Google Map Iframe */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5 text-[#ffd466]">
                  <FiMapPin className="w-4 h-4" /> Google Maps Branch Location
                </span>
                <a
                  href={GOOGLE_MAPS_LINK}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 hover:text-white px-2.5 py-1 rounded-lg border border-sky-400/30 transition-colors"
                >
                  <FiNavigation className="w-3 h-3" />
                  <span>Get Directions ↗</span>
                </a>
              </div>

              <div className="rounded-2xl overflow-hidden border-2 border-[#2b4163] shadow-2xl bg-[#101b2a] aspect-[16/10] w-full">
                <iframe
                  key="eyeland-map-place"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125949.87811113012!2d77.42460250854495!3d9.427217272075627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06c300617360d3%3A0x2a8b1d76106ffa41!2sTHE%20EYE%20LAND%20OPTICALS!5e0!3m2!1sen!2sin!4v1798079697111!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="THE EYE LAND OPTICALS Rajapalayam Location"
                  className="w-full h-full block"
                />
              </div>
            </div>
          </div>

          {/* Bottom Bar & Direct Admin Login Link */}
          <div className="border-t border-[#18263a] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6e87a8]">
            <p>© 2026 THE EYE LAND OPTICALS (தி ஐ லேண்ட் ஆப்டிகல்ஸ்). All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>Rajapalayam - 626117</span>
              <span className="text-white/20">•</span>
              <Link
                to="/admin/login"
                className="text-[#e6b94d] hover:text-[#ffd466] font-bold inline-flex items-center gap-1"
              >
                <FiLock className="w-3 h-3" /> Admin Login Portal →
              </Link>
            </div>
          </div>
        </div>
      </footer>
      {/* Christmas Thatha Floating Mascot (Celebration Mode) */}
      <ChristmasThathaMascot enabled={christmasMode} onSpinClick={scrollToForm} />
    </div>
  );
};

export default CustomerLandingPage;
