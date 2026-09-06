import React, { useState, useRef, useEffect } from 'react';
import { FiMail, FiLock, FiArrowRight, FiLoader, FiCheckCircle } from 'react-icons/fi';

interface OtpFormProps {
  onOtpVerified: (token: string) => void;
  onRequestOtp: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, code: string) => Promise<string>;
}

const OtpForm: React.FC<OtpFormProps> = ({ onOtpVerified, onRequestOtp, onVerifyOtp }) => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [countdown, setCountdown] = useState(0);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await onRequestOtp(trimmedEmail);
      setStep('otp');
      setCountdown(60);
      setSuccessMsg('OTP has been sent to your email address');
      setTimeout(() => otpRefs.current[0]?.focus(), 150);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const digits = value.replace(/\D/g, '').split('').slice(0, 6);
      const newOtp = [...otp];
      digits.forEach((d, i) => {
        if (index + i < 6) newOtp[index + i] = d;
      });
      setOtp(newOtp);
      const nextIdx = Math.min(index + digits.length, 5);
      otpRefs.current[nextIdx]?.focus();
      return;
    }

    const digit = value.replace(/\D/g, '');
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const code = otp.join('');
    if (code.length < 4) {
      setError('Please enter the complete OTP');
      return;
    }

    setLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      const token = await onVerifyOtp(trimmedEmail, code);
      onOtpVerified(token);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP. Please check and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setError('');
    setLoading(true);
    try {
      const trimmedEmail = email.trim().toLowerCase();
      await onRequestOtp(trimmedEmail);
      setCountdown(60);
      setOtp(['', '', '', '', '', '']);
      setSuccessMsg('A new OTP has been dispatched to your email address');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {step === 'email' ? (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div className="text-left space-y-1.5">
            <label className="block text-[#8fa3bc] text-xs sm:text-sm font-medium">
              Enter your email address
            </label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#748ba6] w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="customer@example.com"
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#374d6c] bg-[#2a3c53] text-white text-base placeholder-[#637996] focus:border-[#e6b94d] focus:ring-2 focus:ring-[#e6b94d]/20 outline-none transition-all tracking-normal shadow-inner"
                autoFocus
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-xs sm:text-sm bg-red-950/40 border border-red-800/50 p-2.5 rounded-lg text-center animate-fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !validateEmail(email)}
            className="w-full bg-[#8c6d37] hover:bg-[#9d7d42] active:bg-[#7c5f2d] text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 text-base tracking-wide border border-[#b38d4c]/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <FiLoader className="w-5 h-5 animate-spin" />
                <span>Sending OTP...</span>
              </span>
            ) : (
              <>
                <span>Send OTP</span>
                <FiArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpSubmit} className="space-y-5 animate-fade-in">
          {successMsg && (
            <div className="flex items-center justify-center gap-2 bg-[#233852] border border-[#3e5675] text-[#93c5fd] text-xs py-2 px-3 rounded-lg text-center">
              <FiCheckCircle className="w-4 h-4 text-[#e6b94d]" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="text-center space-y-2">
            <label className="block text-[#98adc7] text-xs sm:text-sm font-medium">
              Enter 6-digit OTP sent to <strong className="text-white">{email.trim().toLowerCase()}</strong>
            </label>
            <div className="flex gap-2 justify-center py-2">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { otpRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  className="w-11 sm:w-12 h-14 text-center text-xl font-bold rounded-xl border border-[#374d6c]
                             bg-[#2a3c53] text-white focus:border-[#e6b94d] focus:ring-2
                             focus:ring-[#e6b94d]/20 outline-none transition-all shadow-inner"
                  maxLength={6}
                />
              ))}
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-xs sm:text-sm bg-red-950/40 border border-red-800/50 p-2.5 rounded-lg text-center animate-fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || otp.join('').length < 4}
            className="w-full bg-[#8c6d37] hover:bg-[#9d7d42] active:bg-[#7c5f2d] text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 text-base tracking-wide border border-[#b38d4c]/30 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <FiLoader className="w-5 h-5 animate-spin" />
                <span>Verifying...</span>
              </span>
            ) : (
              <>
                <FiLock className="w-5 h-5" />
                <span>Verify OTP & Unlock Spin</span>
              </>
            )}
          </button>

          <div className="text-center pt-1">
            {countdown > 0 ? (
              <p className="text-[#849bbb] text-xs">
                Resend OTP in <span className="text-[#e6b94d] font-semibold">{countdown}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-[#e6b94d] hover:text-[#f3cd6e] text-xs sm:text-sm font-medium underline"
              >
                Resend OTP
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setStep('email');
              setOtp(['', '', '', '', '', '']);
              setError('');
              setSuccessMsg('');
            }}
            className="text-[#7c94b2] hover:text-white text-xs w-full text-center block pt-1"
          >
            ← Change email address
          </button>
        </form>
      )}
    </div>
  );
};

export default OtpForm;
