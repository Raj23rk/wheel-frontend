import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  FiEye,
  FiSmartphone,
  FiArrowRight,
  FiGift,
  FiDownload,
  FiClock,
  FiMapPin,
  FiNavigation,
  FiPhone,
} from 'react-icons/fi';
import api from '../../api';
import type { Campaign } from '../../types';
import { formatDate } from '../../utils/helpers';
import {
  downloadCleanQrPng,
  downloadBrandedStandeeCard,
} from '../../utils/qrDownload';

const STORE_ADDRESS_TAMIL = "174, கே.எஸ்.ஆர்' காம்ப்ளக்ஸ் (ஜெயராம் மில்லுக்கு எதிரில்) ஆர்.ஆர்.நகர் பேருந்து நிறுத்தம், சத்திரப்பட்டி மெயின் ரோடு, இராஜபாளையம் - 626117";
const GOOGLE_MAPS_LINK = "https://www.google.com/maps/dir/?api=1&destination=THE+EYE+LAND+OPTICALS,Rajapalayam+626117";

const CustomerQrLandingPage: React.FC = () => {
  const { campaignId } = useParams<{ campaignId?: string }>();
  const navigate = useNavigate();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaign = async () => {
      setLoading(true);
      try {
        const endpoint = campaignId
          ? `/campaigns/public/${campaignId}`
          : `/campaigns/public`;
        const res = await api.get(endpoint);
        const data = Array.isArray(res.data)
          ? res.data.find((c: any) => c.isActive) || res.data[0]
          : res.data;
        setCampaign(data);
      } catch {
        setCampaign({
          _id: 'default',
          name: 'Grand Store Spin & Win 2026',
          description: 'தி ஐ லேண்ட் ஆப்டிகல்ஸ் (விழிக்கு ஒரு புதிய வழி) - Lucky Spin & Win Festival.',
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

  // Target spin URL points to the main landing page with shop details and form
  const getSpinUrl = () => {
    const origin = window.location.origin;
    if (campaign && campaign._id && campaign._id !== 'default') {
      return `${origin}/spin/${campaign._id}`;
    }
    return `${origin}/`;
  };

  const handleStartOnDevice = () => {
    if (campaign && campaign._id && campaign._id !== 'default') {
      navigate(`/spin/${campaign._id}`);
    } else {
      navigate('/');
    }
  };

  const handleDownloadQr = () => {
    const title = 'தி ஐ லேண்ட் ஆப்டிகல்ஸ் - THE EYE LAND OPTICALS';
    const filename = 'eyeland_opticals_rajapalayam_qr.png';
    downloadCleanQrPng('kiosk-qr-canvas', filename, { title });
  };

  const handleDownloadStandee = () => {
    downloadBrandedStandeeCard({
      campaignName: 'தி ஐ லேண்ட் ஆப்டிகல்ஸ் - Lucky Spin & Win',
      qrCanvasId: 'kiosk-qr-canvas',
      startDate: campaign?.startDate ? formatDate(campaign.startDate) : undefined,
      endDate: campaign?.endDate ? formatDate(campaign.endDate) : undefined,
      filename: 'eyeland_standee_counter_poster.png',
    });
  };

  return (
    <div className="min-h-screen bg-[#1c293d] text-white flex flex-col justify-between p-4 sm:p-6 select-none relative overflow-x-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-b from-blue-900/20 to-transparent blur-3xl pointer-events-none" />

      {/* Header Section */}
      <header className="text-center space-y-3 pt-2 relative z-10">
        {/* Brand Pill Badge */}
        <div className="inline-flex items-center gap-2 bg-[#23334a] px-5 py-2 rounded-full border border-[#354c6e] shadow-lg">
          <FiEye className="w-4 h-4 text-[#e6b94d]" />
          <div className="text-left">
            <span className="font-display font-extrabold tracking-widest text-xs sm:text-sm text-white block">
              THE EYE LAND OPTICALS
            </span>
            <span className="text-[10px] text-[#e6b94d] font-semibold block">
              தி ஐ லேண்ட் ஆப்டிகல்ஸ்
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-white drop-shadow-md">
            தி ஐ லேண்ட் ஆப்டிகல்ஸ்
          </h1>
          <p className="text-[#e2b448] text-base sm:text-lg font-bold">
            (விழிக்கு ஒரு புதிய வழி)
          </p>
          <p className="text-[#a4bcd9] text-xs font-semibold uppercase tracking-wider">
            THE EYE LAND OPTICALS • (A NEW WAY TO WAKE UP)
          </p>
        </div>

        {/* Address & Timings Pill */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#cadcf2] pt-1">
          <span className="inline-flex items-center gap-1 bg-[#182638] px-3 py-1 rounded-full border border-[#2e4363]">
            <FiMapPin className="w-3.5 h-3.5 text-[#e6b94d]" />
            <span>இராஜபாளையம் (Rajapalayam)</span>
          </span>
          <span className="inline-flex items-center gap-1 bg-[#182638] px-3 py-1 rounded-full border border-[#2e4363]">
            <FiClock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Open: 9:30 AM – 9:30 PM (All 7 Days)</span>
          </span>
        </div>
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
              Point your camera at the QR code below to unlock your lucky spin!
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
              <span className="text-emerald-400 font-bold text-xs uppercase tracking-wider">Step 2</span>
              <p className="text-[11px] sm:text-xs text-white/90 font-medium mt-1 leading-snug">
                Enter Name & Phone <strong className="text-emerald-300">(No OTP)</strong>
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
              <span>Tap to Open Landing Page on this Screen</span>
              <FiArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer with Address & Map */}
      <footer className="text-center text-[#738aa6] text-xs pt-4 border-t border-[#2a3c53] mt-4 relative z-10 space-y-3">
        <div className="max-w-2xl mx-auto space-y-1">
          <p className="font-semibold text-white">தி ஐ லேண்ட் ஆப்டிகல்ஸ் • THE EYE LAND OPTICALS</p>
          <p className="text-[#a4bbd6] text-[11px]">{STORE_ADDRESS_TAMIL}</p>
        </div>

        {/* Embedded Map in Kiosk */}
        <div className="max-w-xl mx-auto rounded-xl overflow-hidden border border-[#384f70] shadow-md aspect-[16/6] bg-[#121c2a]">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125949.87811113012!2d77.42460250854495!3d9.427217272075627!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b06c300617360d3%3A0x2a8b1d76106ffa41!2sTHE%20EYE%20LAND%20OPTICALS!5e0!3m2!1sen!2sin!4v1798079697111!5m2!1sen!2sin"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            title="THE EYE LAND OPTICALS Rajapalayam Location"
          />
        </div>

        <p className="text-[#5c728e] text-[10px]">
          © 2026 THE EYE LAND OPTICALS. Rajapalayam - 626117. Open 9:30 AM – 9:30 PM.
        </p>
      </footer>
    </div>
  );
};

export default CustomerQrLandingPage;
