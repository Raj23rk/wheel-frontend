import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react';
import {
  FiEye,
  FiSmartphone,
  FiAward,
  FiArrowRight,
  FiShield,
  FiCheckCircle,
  FiRefreshCw,
  FiGift,
  FiDownload,
} from 'react-icons/fi';
import api from '../../api';
import type { Campaign } from '../../types';
import { formatDate } from '../../utils/helpers';
import {
  downloadCleanQrPng,
  downloadBrandedStandeeCard,
} from '../../utils/qrDownload';

const CustomerQrLandingPage: React.FC = () => {
  const { campaignId } = useParams<{ campaignId?: string }>();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCampaign = async () => {
      setLoading(true);
      setError('');
      try {
        const endpoint = campaignId
          ? `/campaigns/public/${campaignId}`
          : `/campaigns/public`;
        const res = await api.get(endpoint);
        // Backend may return an array (no ID) or a single object (with ID)
        const data = Array.isArray(res.data)
          ? res.data.find((c: any) => c.isActive) || res.data[0]
          : res.data;
        setCampaign(data);
      } catch (err: any) {
        // Use default campaign fallback if no backend or error
        setCampaign({
          _id: 'default',
          name: 'Grand Store Spin & Win 2026',
          description: 'Exclusive in-store customer reward campaign for THE EYE LAND OPTICALS.',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          isActive: true,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCampaign();
  }, [campaignId]);

  // Construct target spin URL for phone QR scanner
  const getSpinUrl = () => {
    const origin = window.location.origin;
    if (campaign && campaign._id && campaign._id !== 'default') {
      return `${origin}/spin/${campaign._id}`;
    }
    return `${origin}/spin`;
  };

  const handleStartOnDevice = () => {
    if (campaign && campaign._id && campaign._id !== 'default') {
      navigate(`/spin/${campaign._id}`);
    } else {
      navigate('/spin');
    }
  };

  const handleDownloadQr = () => {
    const title = campaign?.name ? `THE EYE LAND OPTICALS - ${campaign.name}` : 'THE EYE LAND OPTICALS - Spin & Win';
    const filename = `${(campaign?.name || 'spin_win_kiosk').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_qr.png`;
    downloadCleanQrPng('kiosk-qr-canvas', filename, { title });
  };

  const handleDownloadStandee = () => {
    downloadBrandedStandeeCard({
      campaignName: campaign?.name || 'Store Lucky Spin & Win',
      qrCanvasId: 'kiosk-qr-canvas',
      startDate: campaign?.startDate ? formatDate(campaign.startDate) : undefined,
      endDate: campaign?.endDate ? formatDate(campaign.endDate) : undefined,
      filename: `${(campaign?.name || 'store_kiosk').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_standee.png`,
    });
  };

  return (
    <div className="min-h-screen bg-[#1c293d] text-white flex flex-col justify-between p-4 sm:p-6 select-none relative overflow-x-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-blue-900/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header Section */}
      <header className="text-center space-y-3 pt-2 relative z-10">
        {/* Brand Pill Badge */}
        <div className="inline-flex items-center gap-2 bg-[#23334a] px-5 py-1.5 rounded-full border border-[#354c6e] shadow-lg">
          <FiEye className="w-4 h-4 text-[#e6b94d]" />
          <span className="font-display font-bold tracking-widest text-xs sm:text-sm text-white">
            THE EYE LAND OPTICALS
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-extrabold tracking-tight text-white drop-shadow-md">
          {campaign?.name || 'Grand Store Spin & Win 2026'}
        </h1>
        <p className="text-[#e2b448] text-sm sm:text-base font-medium max-w-xl mx-auto drop-shadow-sm">
          {campaign?.description || 'Exclusive in-store customer reward campaign for THE EYE LAND OPTICALS.'}
        </p>
      </header>

      {/* Main QR Display Kiosk */}
      <main className="flex-1 flex flex-col items-center justify-center my-6 max-w-xl mx-auto w-full relative z-10">
        <div className="bg-[#24344a]/90 border border-[#374d6d] rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl w-full text-center space-y-6">
          {/* Card Top Title */}
          <div className="space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#e6b94d]/10 border border-[#e6b94d]/30 flex items-center justify-center mx-auto mb-2 text-[#e6b94d]">
              <FiSmartphone className="w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
              Scan with Mobile Phone to Spin
            </h2>
            <p className="text-[#98adc7] text-xs sm:text-sm">
              Point your phone camera at the QR code below to unlock your lucky spin!
            </p>
          </div>

          {/* QR Code Container */}
          <div className="space-y-3">
            <div className="relative inline-block p-4 bg-white rounded-2xl shadow-2xl border-4 border-[#e6b94d]/40">
              <QRCodeCanvas
                id="kiosk-qr-canvas"
                value={getSpinUrl()}
                size={360}
                level="H"
                marginSize={1}
                fgColor="#121e2d"
                bgColor="#ffffff"
                className="w-52 h-52 sm:w-56 sm:h-56 mx-auto rounded-lg"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-10 h-10 bg-white rounded-full p-1 shadow-md flex items-center justify-center border border-[#e6b94d]">
                  <FiGift className="w-5 h-5 text-[#8c6d37]" />
                </div>
              </div>
            </div>

            {/* Quick Download Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleDownloadQr}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1c293d]/90 hover:bg-[#253752] text-[#e6b94d] hover:text-[#ffd666] text-xs font-semibold border border-[#e6b94d]/30 shadow-md transition-all active:scale-95"
                title="Download high-resolution QR code image (PNG)"
              >
                <FiDownload className="w-3.5 h-3.5" />
                <span>Download QR Image</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadStandee}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1c293d]/90 hover:bg-[#253752] text-slate-300 hover:text-white text-xs font-semibold border border-slate-600/50 shadow-md transition-all active:scale-95"
                title="Download full branded counter poster (PNG)"
              >
                <FiDownload className="w-3.5 h-3.5 text-[#e6b94d]" />
                <span>Download Standee Poster</span>
              </button>
            </div>
          </div>

          {/* 3 Step Instruction Guide */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 text-left">
            <div className="bg-[#1c293d]/80 border border-[#314663] p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[#e6b94d] font-bold text-xs uppercase tracking-wider">Step 1</span>
              <p className="text-[11px] sm:text-xs text-white/90 font-medium mt-1 leading-snug">
                Scan QR with your phone camera
              </p>
            </div>
            <div className="bg-[#1c293d]/80 border border-[#314663] p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[#e6b94d] font-bold text-xs uppercase tracking-wider">Step 2</span>
              <p className="text-[11px] sm:text-xs text-white/90 font-medium mt-1 leading-snug">
                Enter Email & verify OTP
              </p>
            </div>
            <div className="bg-[#1c293d]/80 border border-[#314663] p-3 rounded-xl flex flex-col justify-between">
              <span className="text-[#e6b94d] font-bold text-xs uppercase tracking-wider">Step 3</span>
              <p className="text-[11px] sm:text-xs text-white/90 font-medium mt-1 leading-snug">
                Spin wheel & win instant prizes!
              </p>
            </div>
          </div>

          {/* Direct Play CTA for Kiosk/Desktop */}
          <div className="pt-2">
            <button
              onClick={handleStartOnDevice}
              className="w-full bg-gradient-to-r from-[#8c6d37] to-[#a48043] hover:from-[#9c7b40] hover:to-[#b58e4d] text-white font-bold py-3.5 px-6 rounded-xl shadow-xl active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base tracking-wide border border-[#b89352]/40"
            >
              <span>Tap to Enter Email on this Screen</span>
              <FiArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[#738aa6] text-xs pt-4 border-t border-[#2a3c53] mt-4 relative z-10">
        <p>© 2026 THE EYE LAND OPTICALS. All rights reserved.</p>
        <p className="mt-1 text-[#5c728e]">
          T&C Apply. One spin per email address per promotional campaign.
        </p>
      </footer>
    </div>
  );
};

export default CustomerQrLandingPage;
