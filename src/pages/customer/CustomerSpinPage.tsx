import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FiEye,
  FiGift,
  FiAward,
  FiAlertCircle,
  FiRefreshCw,
  FiCheckCircle,
  FiGrid,
} from 'react-icons/fi';
import SpinWheel from '../../components/SpinWheel';
import OtpForm from '../../components/OtpForm';
import CouponCard from '../../components/CouponCard';
import api from '../../api';
import type { WheelSegment, SpinResult, Campaign } from '../../types';
import { SEGMENT_COLORS, getRandomConfettiColor } from '../../utils/helpers';

const CustomerSpinPage: React.FC = () => {
  const { campaignId } = useParams<{ campaignId?: string }>();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [segments, setSegments] = useState<WheelSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Flow states: 'otp' | 'ready' | 'spinning' | 'result' | 'alreadySpun'
  const [flowState, setFlowState] = useState<'otp' | 'ready' | 'spinning' | 'result' | 'alreadySpun'>('otp');
  const [verifiedEmail, setVerifiedEmail] = useState<string>('');
  const [winningIndex, setWinningIndex] = useState<number | null>(null);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [spinError, setSpinError] = useState('');
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; color: string; delay: number }>>([]);

  // Fetch campaign data
  useEffect(() => {
    let isMounted = true;
    const fetchCampaign = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = campaignId
          ? `/campaigns/public/${campaignId}`
          : `/campaigns/public`;
        
        // Safety timeout of 6 seconds so the page never hangs indefinitely
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);

        const res = await api.get(endpoint, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (!isMounted) return;

        // Backend may return an array (no ID) or a single object (with ID)
        let data = res.data;
        if (Array.isArray(data)) {
          data = data.find((c: any) => c.isActive) || data[0];
        } else if (data && data.data && Array.isArray(data.data)) {
          data = data.data.find((c: any) => c.isActive) || data.data[0];
        }

        if (!data || !data._id) {
          throw new Error('No campaign returned from server');
        }

        setCampaign(data);

        // Extract wheel segments
        const wheelObj = data.wheelId || data.wheel;
        if (wheelObj && wheelObj.segments && wheelObj.segments.length > 0) {
          const segs: WheelSegment[] = wheelObj.segments.map((s: any, idx: number) => ({
            offerId: s.offerId?._id || s.offerId,
            offer: s.offerId,
            label: s.label || s.offerId?.name || `Prize ${idx + 1}`,
            color: s.color || SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
            probability: s.probability || 1,
          }));
          setSegments(segs);
        } else {
          // Default optical promotional segments
          setSegments([
            { label: 'Free Frame', color: '#E53E3E', probability: 12.5 },
            { label: 'Buy One Get One', color: '#DD6B20', probability: 12.5 },
            { label: '15% Offer on Spectical', color: '#D69E2E', probability: 12.5 },
            { label: '30% Offer on Spectical', color: '#38A169', probability: 12.5 },
            { label: '10% On Branded Frames', color: '#319795', probability: 12.5 },
            { label: 'Free Blue Ray Protection Coating', color: '#3182CE', probability: 12.5 },
            { label: 'Old Frame Exchange Offer', color: '#805AD5', probability: 12.5 },
            { label: '30% Offer in Drive Safe Lens', color: '#D53F8C', probability: 12.5 },
          ]);
        }

        // Check if user already has an active verified session
        const token = sessionStorage.getItem('otpToken');
        const email = sessionStorage.getItem('customerEmail');
        if (token && email) {
          setVerifiedEmail(email);
          setFlowState('ready');
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.warn('Using fallback store campaign:', err.message);
        // Fallback default campaign if no campaign in DB yet
        setCampaign({
          _id: 'default',
          name: 'Grand Store Spin & Win 2026',
          description: 'Exclusive in-store customer reward campaign for THE EYE LAND OPTICALS.',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          isActive: true,
        });
        setSegments([
          { label: 'Free Frame', color: '#E53E3E', probability: 12.5 },
          { label: 'Buy One Get One', color: '#DD6B20', probability: 12.5 },
          { label: '15% Offer on Spectical', color: '#D69E2E', probability: 12.5 },
          { label: '30% Offer on Spectical', color: '#38A169', probability: 12.5 },
          { label: '10% On Branded Frames', color: '#319795', probability: 12.5 },
          { label: 'Free Blue Ray Protection Coating', color: '#3182CE', probability: 12.5 },
          { label: 'Old Frame Exchange Offer', color: '#805AD5', probability: 12.5 },
          { label: '30% Offer in Drive Safe Lens', color: '#D53F8C', probability: 12.5 },
        ]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCampaign();
    return () => {
      isMounted = false;
    };
  }, [campaignId]);

  // Request OTP handler
  const handleRequestOtp = async (email: string) => {
    const res = await api.post('/otp/request', { email });
    if (res.data?.code) {
      console.log(`[STUB / FALLBACK OTP CODE] for ${email}: ${res.data.code}`);
    }
  };

  // Verify OTP handler
  const handleVerifyOtp = async (email: string, code: string): Promise<string> => {
    const res = await api.post('/otp/verify', { email, code });
    const token = res.data.token;
    sessionStorage.setItem('otpToken', token);
    sessionStorage.setItem('customerEmail', email);
    setVerifiedEmail(email);
    return token;
  };

  const handleOtpVerified = () => {
    setFlowState('ready');
  };

  // Handle spin execution
  const handleSpinClick = async () => {
    if (flowState === 'spinning' || !campaign) return;
    setSpinError('');
    setFlowState('spinning');

    try {
      const campIdParam = campaign._id === 'default' ? 'default' : campaign._id;
      const res = await api.post(`/spin/campaign/${campIdParam}`);
      const data: SpinResult = res.data;
      setSpinResult(data);
      setWinningIndex(data.segmentIndex);
    } catch (err: any) {
      // If mock/default without backend DB entries, generate dynamic local spin result
      if (campaign._id === 'default' || err.response?.status === 404) {
        const randIndex = Math.floor(Math.random() * segments.length);
        const selected = segments[randIndex];
        const randomCode = 'EYE-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        setSpinResult({
          success: true,
          segmentIndex: randIndex,
          spinId: 'mock-spin',
          result: {
            offerName: selected.label,
            discountType: 'percentage',
            discountValue: 20,
            description: `Exclusive offer for in-store redemption: ${selected.label}`,
            terms: 'Valid at THE EYE LAND OPTICALS on all prescription lenses & designer frames within 30 days.',
            segmentLabel: selected.label,
            segmentColor: selected.color,
          },
          coupon: {
            _id: 'mock-coupon',
            code: randomCode,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
        });
        setWinningIndex(randIndex);
        return;
      }

      setFlowState('ready');
      if (err.response?.status === 403) {
        setFlowState('alreadySpun');
        setSpinError(err.response?.data?.message || 'You have already spun for this campaign!');
      } else {
        setSpinError(err.response?.data?.message || 'Spin failed. Please try again.');
      }
    }
  };

  // Handle spin animation end
  const handleSpinEnd = () => {
    setFlowState('result');

    // Trigger confetti
    const pieces = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: getRandomConfettiColor(),
      delay: Math.random() * 2,
    }));
    setConfetti(pieces);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1c293d] flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 border-4 border-[#e6b94d] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white font-medium text-base">Loading Spin & Win Experience...</p>
        </div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen bg-[#1c293d] flex items-center justify-center p-4">
        <div className="bg-[#24344a] border border-[#374d6d] rounded-2xl p-6 max-w-md w-full text-center space-y-4">
          <FiAlertCircle className="w-12 h-12 text-[#e6b94d] mx-auto" />
          <h2 className="text-2xl font-display font-bold text-white">Campaign Unavailable</h2>
          <p className="text-[#98adc7] text-sm">{error || 'No active campaign was found at this time.'}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-[#8c6d37] hover:bg-[#9d7d42] text-white font-semibold py-3 px-6 rounded-xl inline-flex items-center justify-center gap-2"
          >
            <FiRefreshCw className="w-4 h-4" /> Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1c293d] text-white flex flex-col justify-between py-6 px-4 sm:px-6 relative overflow-x-hidden">
      {/* Render Confetti */}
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

      {/* Header / Brand */}
      <header className="text-center space-y-2 mb-3 relative z-10">
        {/* Brand Pill Badge */}
        <div className="inline-flex items-center gap-2 bg-[#203047] px-4 py-1.5 rounded-full border border-[#314562] shadow-md">
          <FiEye className="w-4 h-4 text-[#e6b94d]" />
          <span className="font-display font-bold tracking-widest text-xs sm:text-sm text-white">
            THE EYE LAND OPTICALS
          </span>
        </div>

        {/* Campaign Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold text-white tracking-tight">
          {campaign.name}
        </h1>

        {/* Subtitle */}
        <p className="text-[#e2b448] text-xs sm:text-sm font-medium max-w-lg mx-auto">
          {campaign.description || 'Exclusive in-store customer reward campaign for THE EYE LAND OPTICALS.'}
        </p>
      </header>

      {/* Main Interactive Stage */}
      <main className="flex-1 flex flex-col items-center justify-center my-2 max-w-lg mx-auto w-full relative z-10">
        {/* State 1: Email & OTP verification */}
        {flowState === 'otp' && (
          <div className="w-full space-y-5 animate-fade-in">
            {/* Dark Card with Gift Icon and Heading */}
            <div className="bg-[#24344a] border border-[#374d6d] rounded-2xl p-6 text-center space-y-2 shadow-xl">
              <FiGift className="w-10 h-10 text-[#e6b94d] mx-auto" />
              <h2 className="text-xl font-bold text-white">Enter Email Address to Spin</h2>
              <p className="text-[#93a7c0] text-xs sm:text-sm">
                Each verified customer gets 1 lucky spin for this campaign.
              </p>
            </div>

            {/* Email / OTP Input & Send Button */}
            <OtpForm
              onRequestOtp={handleRequestOtp}
              onVerifyOtp={handleVerifyOtp}
              onOtpVerified={handleOtpVerified}
            />

            {/* Quick Link back to In-store QR kiosk */}
            <div className="text-center pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs text-[#758ca6] hover:text-[#e6b94d] transition-colors"
              >
                <FiGrid className="w-3.5 h-3.5" />
                <span>Show In-Store QR Code Kiosk</span>
              </Link>
            </div>
          </div>
        )}

        {/* State 2 & 3: Wheel view & Spin in Progress */}
        {(flowState === 'ready' || flowState === 'spinning') && (
          <div className="flex flex-col items-center justify-center space-y-6 w-full animate-fade-in">
            {/* Email verified badge */}
            <div className="flex items-center gap-2 bg-[#233852] px-4 py-1.5 rounded-full text-xs text-white/90 border border-[#374d6d]">
              <FiCheckCircle className="w-4 h-4 text-green-400" />
              <span>Verified: {verifiedEmail}</span>
            </div>

            {/* Wheel Component */}
            <div className="py-2">
              <SpinWheel
                segments={segments}
                winningIndex={winningIndex}
                spinning={flowState === 'spinning'}
                onSpinEnd={handleSpinEnd}
                size={typeof window !== 'undefined' && window.innerWidth < 400 ? 320 : typeof window !== 'undefined' && window.innerWidth < 640 ? 350 : 380}
              />
            </div>

            {spinError && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-200 text-sm text-center max-w-sm">
                {spinError}
              </div>
            )}

            {/* Spin CTA Button */}
            <button
              onClick={handleSpinClick}
              disabled={flowState === 'spinning'}
              className="w-full max-w-xs bg-[#8c6d37] hover:bg-[#9d7d42] active:bg-[#7c5f2d] text-white text-lg py-4 rounded-xl shadow-xl uppercase font-bold tracking-wider transform hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 border border-[#b89352]/40 disabled:opacity-75"
            >
              {flowState === 'spinning' ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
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

        {/* State 4: Winner Result & Coupon Card */}
        {flowState === 'result' && spinResult && (
          <div className="w-full space-y-6 animate-fade-in">
            <div className="text-center space-y-1">
              <span className="text-3xl">🎉 🥳 🎊</span>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#e6b94d]">
                Congratulations!
              </h2>
              <p className="text-white/90 text-sm font-medium">
                You won: <strong className="text-white">{spinResult.result.offerName}</strong>
              </p>
              <p className="text-xs text-[#98adc7]">
                We also sent your prize coupon details to {verifiedEmail}
              </p>
            </div>

            {/* Coupon Card */}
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

            <div className="text-center pt-2 space-y-2">
              <p className="text-white/60 text-xs">
                Take a screenshot or save your coupon code to redeem at the store counter!
              </p>
              <div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-xs text-[#e6b94d] hover:underline"
                >
                  <FiGrid className="w-3.5 h-3.5" />
                  <span>Back to In-Store Kiosk</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* State 5: Already Spun Notification */}
        {flowState === 'alreadySpun' && (
          <div className="bg-[#24344a] border border-[#374d6d] rounded-2xl text-center space-y-4 max-w-md w-full p-6 animate-fade-in">
            <div className="w-16 h-16 bg-[#e6b94d]/20 rounded-full flex items-center justify-center mx-auto">
              <FiCheckCircle className="w-8 h-8 text-[#e6b94d]" />
            </div>
            <h2 className="text-2xl font-bold text-white">Already Spun</h2>
            <p className="text-white/80 text-sm">
              You have already participated in this promotion with email{' '}
              <strong className="text-[#e6b94d]">{verifiedEmail}</strong>.
            </p>
            <p className="text-[#849bbb] text-xs">
              Check your email or in-store profile for your generated coupon code.
            </p>
            <div className="pt-2">
              <Link
                to="/"
                className="btn-secondary text-xs py-2 px-4 inline-flex items-center gap-1.5"
              >
                <FiGrid className="w-3.5 h-3.5" />
                <span>Return to Store Display</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      {/* Store Footer */}
      <footer className="text-center text-[#738aa6] text-xs pt-4 border-t border-[#2a3c53] mt-6 relative z-10">
        <p>© 2026 THE EYE LAND OPTICALS. All rights reserved.</p>
        <p className="mt-0.5 text-[#5c728e]">
          T&C Apply. One spin per email address per promotional campaign.
        </p>
      </footer>

      {/* Decorative optical watermark in bottom-right matching screenshot */}
      <div className="fixed bottom-4 right-4 pointer-events-none opacity-40 hover:opacity-100 transition-opacity">
        <div className="w-8 h-8 rounded-full border border-white/30 flex items-center justify-center text-white/50">
          <FiEye className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

export default CustomerSpinPage;
