import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Camera,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { COUNTRY_DIAL_CODES } from '../../../data/appMockData';
import { AppRole, LanguageCode, PopupId, ScreenId } from '../../../types/app';
import { MobilePageHeader, VavaBrandLogo } from '../VavaArt';

interface AuthScreensProps {
  screenId: 'C01' | 'C02' | 'C03';
  language: LanguageCode;
  userProfile: {
    nickname: string;
    gender: 'Nam' | 'Nữ';
    birthday: string;
    phone: string;
  };
  authPromptMessage?: string | null;
  onUpdateProfile: (patch: Partial<{
    nickname: string;
    gender: 'Nam' | 'Nữ';
    birthday: string;
    phone: string;
  }>) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onOpenPopup: (popup: PopupId) => void;
  onLoginSuccess: (provider?: string, role?: AppRole) => void;
  onToast: (msg: string) => void;
}

const CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateCaptchaCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)];
  }
  return code;
}

const CaptchaSvgGraphic: React.FC<{ code: string }> = ({ code }) => {
  const letters = useMemo(() => {
    const rotations = [-10, 8, -7, 11];
    const colors = ['#0F7D79', '#17252A', '#ff2442', '#16ADA8'];
    return code.split('').map((ch, idx) => ({
      ch,
      x: 16 + idx * 23,
      y: 29 + (idx % 2 === 0 ? -2 : 3),
      rot: rotations[idx % rotations.length],
      color: colors[idx % colors.length],
    }));
  }, [code]);

  return (
    <svg
      width="110"
      height="42"
      viewBox="0 0 110 42"
      className="rounded-xl bg-gradient-to-br from-[#EFFBFB] to-[#fff1f3] border border-[#eeeeee] shrink-0 select-none"
      aria-label="Mã xác thực Captcha"
    >
      <path
        d="M4 14 Q 32 4, 58 22 T 106 16"
        stroke="#1BD7D2"
        strokeWidth="1.4"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M6 31 Q 44 38, 72 15 T 104 29"
        stroke="#ff2442"
        strokeWidth="1.2"
        fill="none"
        opacity="0.45"
      />
      <circle cx="22" cy="9" r="1.5" fill="#16ADA8" opacity="0.45" />
      <circle cx="88" cy="34" r="1.5" fill="#ff2442" opacity="0.45" />
      {letters.map((l, idx) => (
        <text
          key={`${l.ch}-${idx}`}
          x={l.x}
          y={l.y}
          fill={l.color}
          fontSize="19"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
          transform={`rotate(${l.rot} ${l.x} ${l.y})`}
        >
          {l.ch}
        </text>
      ))}
    </svg>
  );
};

export const AuthScreens: React.FC<AuthScreensProps> = ({
  screenId,
  language,
  userProfile,
  authPromptMessage,
  onUpdateProfile,
  onNavigate,
  onBack,
  onOpenPopup,
  onLoginSuccess,
  onToast,
}) => {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginRole, setLoginRole] = useState<AppRole>('cus');
  const [dialCode, setDialCode] = useState('+84');
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [phoneInput, setPhoneInput] = useState(userProfile.phone || '0901 234 567');
  const [password, setPassword] = useState('vavarise2026');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passError, setPassError] = useState<string | null>(null);

  const [captchaCode, setCaptchaCode] = useState<string>(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [socialPending, setSocialPending] = useState<'Google' | 'Facebook' | 'Zalo' | null>(null);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_DIAL_CODES;
    return COUNTRY_DIAL_CODES.filter(
      (c) =>
        c.country.toLowerCase().includes(q) ||
        c.code.includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput('');
    setCaptchaError(null);
  };

  const isCaptchaValid =
    captchaInput.trim().toUpperCase() === captchaCode.toUpperCase();

  const validateCaptchaOrError = (): boolean => {
    if (!captchaInput.trim()) {
      setCaptchaError('Vui lòng nhập mã Captcha gồm 4 ký tự');
      onToast('Vui lòng nhập mã xác thực Captcha');
      return false;
    }
    if (!isCaptchaValid) {
      setCaptchaError('Mã Captcha chưa đúng, vui lòng thử lại');
      refreshCaptcha();
      onToast('Mã Captcha không chính xác');
      return false;
    }
    setCaptchaError(null);
    return true;
  };

  const handlePhoneSubmit = () => {
    const digits = phoneInput.replace(/\D/g, '');
    let hasErr = false;
    if (digits.length < 9 || digits.length > 11) {
      setPhoneError('Số điện thoại phải gồm 9–11 chữ số');
      hasErr = true;
    } else {
      setPhoneError(null);
    }
    if (password.trim().length < 6) {
      setPassError('Mật khẩu tối thiểu 6 ký tự');
      hasErr = true;
    } else {
      setPassError(null);
    }
    if (hasErr) {
      onToast('Vui lòng kiểm tra thông tin đăng nhập');
      return;
    }
    if (!validateCaptchaOrError()) return;
    if (!agreed) {
      onToast('Vui lòng đồng ý Thỏa thuận người dùng & Chính sách bảo mật');
      return;
    }

    onUpdateProfile({ phone: `${dialCode} ${digits}` });
    if (authTab === 'register' && loginRole === 'cus') {
      onNavigate('C02');
      onToast('Xác thực thành công! Hãy hoàn thiện hồ sơ cá nhân');
    } else {
      onLoginSuccess(loginRole === 'svc' ? 'Tài khoản KTV' : 'Số điện thoại', loginRole);
    }
  };

  const handleSocialClick = (provider: 'Google' | 'Facebook' | 'Zalo') => {
    if (!agreed) {
      onToast('Vui lòng đồng ý Thỏa thuận người dùng & Chính sách bảo mật');
      return;
    }
    setSocialPending(provider);
  };

  if (screenId === 'C01') {
    return (
      <div className="relative flex flex-col h-full bg-gradient-to-b from-[#EFFBFB] via-white to-white overflow-y-auto">
        <div className="px-4 pt-3 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('C04')}
            className="min-h-[36px] text-[12.5px] font-semibold text-[#566E74] hover:text-[#17252A] cursor-pointer"
          >
            Xem KTV trước ›
          </button>

          <button
            type="button"
            onClick={() => onOpenPopup('P02')}
            className="inline-flex items-center gap-2 px-3 min-h-[36px] rounded-[20px] bg-white border border-[#eeeeee] text-[12px] font-bold text-[#16ada8] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language}</span>
          </button>
        </div>

        <div className="px-6 pt-3 pb-3 flex flex-col items-center text-center">
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <VavaBrandLogo variant="long" className="h-7 w-auto" />
          </motion.div>

          {authPromptMessage ? (
            <div className="mt-3 w-full px-4 py-3 rounded-2xl bg-[#fff1f3] border border-[#FFCEB0] text-left flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#ff2442] mt-0.5 shrink-0" />
              <p className="text-[11.5px] font-semibold text-[#A93E06] leading-snug">
                {authPromptMessage}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-[#566E74]">
              Đăng nhập Khách hàng hoặc Cổng Kỹ thuật viên (SVC)
            </p>
          )}

          {/* Role Toggle: Khách hàng vs Kỹ thuật viên */}
          <div className="mt-3 w-full grid grid-cols-2 p-1 rounded-2xl bg-[#E6F4F3]">
            <button
              type="button"
              onClick={() => {
                setLoginRole('cus');
                setPhoneInput('0901 234 567');
                setPassword('vavarise2026');
              }}
              className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer transition-colors ${
                loginRole === 'cus'
                  ? 'bg-white text-[#16ada8] shadow-sm'
                  : 'text-[#566E74]'
              }`}
            >
              Khách hàng (CUS)
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginRole('svc');
                setPhoneInput('0990 001 002');
                setPassword('Abc@123456');
                setAuthTab('login');
              }}
              className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer transition-colors flex items-center justify-center gap-1 ${
                loginRole === 'svc'
                  ? 'bg-white text-[#ff2442] shadow-sm'
                  : 'text-[#566E74]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Kỹ thuật viên (SVC)</span>
            </button>
          </div>

          {loginRole === 'svc' && (
            <div className="mt-2 w-full flex items-center justify-between px-1 text-[11.5px]">
              <span className="text-[#566E74]">Chưa có hồ sơ KTV?</span>
              <button
                type="button"
                onClick={() => onNavigate('S11')}
                className="font-extrabold text-[#ff2442] hover:underline cursor-pointer"
              >
                Đăng ký Kỹ thuật viên mới ›
              </button>
            </div>
          )}

          {loginRole === 'cus' && (
            <div className="mt-2 w-full flex items-center justify-center gap-6 border-b border-[#E5F2F1] pb-1">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`pb-1 text-[12.5px] font-extrabold cursor-pointer border-b-2 transition-colors ${
                  authTab === 'login'
                    ? 'border-[#16ADA8] text-[#16ada8]'
                    : 'border-transparent text-[#566E74]'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`pb-1 text-[12.5px] font-extrabold cursor-pointer border-b-2 transition-colors ${
                  authTab === 'register'
                    ? 'border-[#ff2442] text-[#ff2442]'
                    : 'border-transparent text-[#566E74]'
                }`}
              >
                Tạo tài khoản mới
              </button>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 space-y-3 flex-1">
          <div>
            <label className="block text-[12px] font-bold text-[#17252A] mb-1">
              Số điện thoại
            </label>
            <div
              className={`h-11 px-3 rounded-xl bg-[#f9f9f9] border focus-within:bg-white flex items-center gap-2 transition-colors ${
                phoneError
                  ? 'border-[#ff2442] bg-[#FFF8F4]'
                  : 'border-[#eeeeee] focus-within:border-[#16ADA8]'
              }`}
            >
              <button
                type="button"
                onClick={() => setCountryPickerOpen(true)}
                className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#16ADA8] pr-2 border-r border-[#eeeeee] shrink-0 cursor-pointer"
              >
                <span className="tabular-nums">{dialCode}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(e.target.value);
                  setPhoneError(null);
                }}
                placeholder="Nhập số điện thoại"
                className="w-full bg-transparent outline-none text-[13.5px] font-medium text-[#17252A] tabular-nums"
              />
            </div>
            {phoneError && (
              <p className="mt-1 text-[11px] font-semibold text-[#ff2442] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{phoneError}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-bold text-[#17252A] mb-1">
              Mật khẩu
            </label>
            <div
              className={`h-11 px-3 rounded-xl bg-[#f9f9f9] border focus-within:bg-white flex items-center gap-2 transition-colors ${
                passError
                  ? 'border-[#ff2442] bg-[#FFF8F4]'
                  : 'border-[#eeeeee] focus-within:border-[#16ADA8]'
              }`}
            >
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPassError(null);
                }}
                placeholder="Nhập mật khẩu (≥ 6 ký tự)"
                className="w-full bg-transparent outline-none text-[13.5px] font-medium text-[#17252A]"
              />
              <button
                type="button"
                onClick={() => setShowPass((p) => !p)}
                aria-label="Hiện mật khẩu"
                className="text-[#566E74] hover:text-[#16ADA8] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passError && (
              <p className="mt-1 text-[11px] font-semibold text-[#ff2442] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{passError}</span>
              </p>
            )}
          </div>

          {/* Captcha Verification */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[12px] font-bold text-[#17252A] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16ADA8]" />
                <span>Mã xác thực Captcha</span>
              </label>
              {authTab === 'login' && (
                <button
                  type="button"
                  onClick={() => onNavigate(loginRole === 'svc' ? 'S15' : 'C39')}
                  className="text-[11.5px] font-semibold text-[#16ADA8] hover:underline cursor-pointer"
                >
                  Quên mật khẩu?
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`flex-1 h-10.5 px-3 rounded-xl bg-[#f9f9f9] border flex items-center justify-between gap-2 transition-colors ${
                  captchaError
                    ? 'border-[#ff2442] bg-[#FFF8F4]'
                    : isCaptchaValid
                      ? 'border-[#16ADA8] bg-[#EFFBFB]'
                      : 'border-[#eeeeee]'
                }`}
              >
                <input
                  type="text"
                  maxLength={4}
                  value={captchaInput}
                  onChange={(e) => {
                    setCaptchaInput(e.target.value.toUpperCase());
                    setCaptchaError(null);
                  }}
                  placeholder="Nhập 4 ký tự"
                  className="w-full bg-transparent outline-none font-mono text-[14px] font-bold tracking-widest text-[#17252A] uppercase"
                />
                {isCaptchaValid && (
                  <Check className="w-4 h-4 text-[#16ADA8] shrink-0" />
                )}
              </div>

              <CaptchaSvgGraphic code={captchaCode} />

              <button
                type="button"
                onClick={refreshCaptcha}
                aria-label="Đổi mã Captcha"
                className="w-10.5 h-10.5 rounded-[20px] bg-white border border-[#eeeeee] text-[#16ADA8] hover:bg-[#EFFBFB] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {captchaError && (
              <p className="mt-1 text-[11px] font-semibold text-[#ff2442] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{captchaError}</span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handlePhoneSubmit}
            className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14.5px] shadow-md active:scale-[0.98] transition-all cursor-pointer"
          >
            {authTab === 'register' ? 'Tiếp tục tạo tài khoản' : 'Đăng nhập ngay'}
          </button>

          {/* Social Login: Google, Facebook, Zalo */}
          <div className="pt-1 space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-[1px] flex-1 bg-[#eeeeee]" />
              <span className="text-[11px] font-semibold text-[#566E74]">
                Hoặc đăng nhập nhanh bằng
              </span>
              <span className="h-[1px] flex-1 bg-[#eeeeee]" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {/* Google */}
              <button
                type="button"
                onClick={() => handleSocialClick('Google')}
                className="h-11 rounded-[20px] bg-white border border-[#eeeeee] hover:border-[#16ADA8] flex items-center justify-center gap-2 text-[12px] font-bold text-[#17252A] shadow-xs cursor-pointer active:scale-[0.97] transition-all"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                  />
                  <path
                    fill="#34A853"
                    d="M3.5 7.4l3.2 2.4C7.6 7.6 9.6 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4c-3.7 0-6.9 2.1-8.5 5z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.6 3.2 4.9 5.5 8.8 5.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.6 14.3c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.2-1 2.2-2.1 2.9l3 2.5c1.8-1.6 3.2-4.1 3.2-8z"
                  />
                </svg>
                <span>Google</span>
              </button>

              {/* Facebook */}
              <button
                type="button"
                onClick={() => handleSocialClick('Facebook')}
                className="h-11 rounded-[20px] bg-white border border-[#eeeeee] hover:border-[#1877F2] flex items-center justify-center gap-2 text-[12px] font-bold text-[#17252A] shadow-xs cursor-pointer active:scale-[0.97] transition-all"
              >
                <span className="w-4.5 h-4.5 rounded-full bg-[#1877F2] text-white flex items-center justify-center text-[11px] font-extrabold shrink-0">
                  f
                </span>
                <span>Facebook</span>
              </button>

              {/* Zalo */}
              <button
                type="button"
                onClick={() => handleSocialClick('Zalo')}
                className="h-11 rounded-[20px] bg-white border border-[#eeeeee] hover:border-[#0068FF] flex items-center justify-center gap-2 text-[12px] font-bold text-[#17252A] shadow-xs cursor-pointer active:scale-[0.97] transition-all"
              >
                <span className="px-2 py-0.5 rounded-md bg-[#0068FF] text-white text-[9.5px] font-extrabold leading-none shrink-0">
                  Zalo
                </span>
                <span>Zalo</span>
              </button>
            </div>
          </div>

          <label className="pt-1 flex items-start gap-2 text-[11.5px] text-[#566E74] cursor-pointer select-none">
            <button
              type="button"
              role="checkbox"
              aria-checked={agreed}
              onClick={() => setAgreed((v) => !v)}
              className={`w-4 h-4 rounded-[20px] border flex items-center justify-center mt-0.5 shrink-0 transition-colors cursor-pointer ${
                agreed
                  ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                  : 'border-[#BBD5D4] bg-white'
              }`}
            >
              {agreed && <Check className="w-3 h-3" />}
            </button>
            <span>
              Tôi đã đọc và đồng ý với{' '}
              <button
                type="button"
                onClick={() => onNavigate('C75')}
                className="font-semibold text-[#16ada8] underline cursor-pointer"
              >
                Thỏa thuận người dùng
              </button>{' '}
              và{' '}
              <button
                type="button"
                onClick={() => onNavigate('C75')}
                className="font-semibold text-[#16ada8] underline cursor-pointer"
              >
                Chính sách bảo mật
              </button>
            </span>
          </label>
        </div>

        {/* In-App Social + Captcha Quick Confirm Modal */}
        <AnimatePresence>
          {socialPending && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-[#17252A]/50 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setSocialPending(null)}
            >
              <motion.div
                initial={{ y: 40, opacity: 0.7 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-[26px] p-6 space-y-4 border-t border-[#D8ECEB] shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl text-white font-extrabold text-[12px] flex items-center justify-center ${
                        socialPending === 'Google'
                          ? 'bg-[#EA4335]'
                          : socialPending === 'Facebook'
                            ? 'bg-[#1877F2]'
                            : 'bg-[#0068FF]'
                      }`}
                    >
                      {socialPending === 'Google'
                        ? 'G'
                        : socialPending === 'Facebook'
                          ? 'f'
                          : 'Zalo'}
                    </span>
                    <div>
                      <h3 className="text-[15px] font-extrabold text-[#17252A]">
                        Đăng nhập bằng {socialPending}
                      </h3>
                      <p className="text-[11.5px] text-[#566E74]">
                        Xác thực bảo mật &amp; liên kết tài khoản Vavarise
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSocialPending(null)}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-extrabold text-[#17252A]">
                      Ngọc Lan ({socialPending})
                    </p>
                    <p className="text-[11.5px] text-[#566E74]">
                      {socialPending === 'Zalo'
                        ? 'Zalo ID · 0901 234 567'
                        : socialPending === 'Facebook'
                          ? 'fb.com/ngoclan.vavarise'
                          : 'ngoclan.beauty@gmail.com'}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#16ADA8]">
                    Sẵn sàng
                  </span>
                </div>

                {/* Captcha check inside social flow */}
                <div className="space-y-2">
                  <p className="text-[12px] font-bold text-[#17252A]">
                    Nhập mã Captcha để hoàn tất đăng nhập
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={captchaInput}
                      onChange={(e) => {
                        setCaptchaInput(e.target.value.toUpperCase());
                        setCaptchaError(null);
                      }}
                      placeholder="Nhập 4 ký tự"
                      className="flex-1 h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[14px] font-bold tracking-widest uppercase outline-none focus:border-[#16ADA8]"
                    />
                    <CaptchaSvgGraphic code={captchaCode} />
                    <button
                      type="button"
                      onClick={refreshCaptcha}
                      aria-label="Đổi mã Captcha"
                      className="w-10.5 h-10.5 rounded-[20px] bg-white border border-[#1bd7d2] text-[#16ada8] flex items-center justify-center cursor-pointer hover:bg-[#effbfb]"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                  {captchaError && (
                    <p className="text-[11px] font-semibold text-[#ff2442]">
                      {captchaError}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!validateCaptchaOrError()) return;
                    const provider = socialPending;
                    setSocialPending(null);
                    onLoginSuccess(provider, loginRole);
                  }}
                  className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] shadow-md cursor-pointer transition-colors"
                >
                  Xác nhận tiếp tục với {socialPending}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Working Country Code Picker with Live Search Filter */}
        <AnimatePresence>
          {countryPickerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-[#17252A]/50 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setCountryPickerOpen(false)}
            >
              <motion.div
                initial={{ y: 40, opacity: 0.7 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-[26px] p-6 space-y-3 border-t border-[#D8ECEB] shadow-2xl max-h-[75%] flex flex-col"
              >
                <div className="flex items-center justify-between shrink-0">
                  <h3 className="text-[15px] font-extrabold text-[#17252A]">
                    Chọn mã quốc gia
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCountryPickerOpen(false)}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center gap-2 shrink-0">
                  <Search className="w-4 h-4 text-[#6B8288]" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Tìm tên quốc gia hoặc mã vùng (+84)..."
                    className="w-full bg-transparent outline-none text-[13px] text-[#17252A]"
                  />
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-[#f9f9f9]">
                  {filteredCountries.length === 0 ? (
                    <p className="py-6 text-center text-[12.5px] text-[#566E74]">
                      Không tìm thấy mã quốc gia phù hợp
                    </p>
                  ) : (
                    filteredCountries.map((c) => {
                      const active = c.code === dialCode;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setDialCode(c.code);
                            setCountryPickerOpen(false);
                            setCountrySearch('');
                          }}
                          className={`w-full py-3 px-2 flex items-center justify-between text-left cursor-pointer rounded-xl ${
                            active ? 'bg-[#EFFBFB]' : 'hover:bg-[#f9f9f9]'
                          }`}
                        >
                          <div>
                            <span className="text-[13px] font-bold text-[#17252A]">
                              {c.country}
                            </span>
                            <span className="ml-2 text-[11px] font-mono text-[#566E74]">
                              {c.iso}
                            </span>
                          </div>
                          <span className="font-mono text-[13px] font-extrabold text-[#16ADA8] tabular-nums">
                            {c.code}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (screenId === 'C02') {
    return (
      <div className="flex flex-col h-full bg-white">
        <MobilePageHeader title="Thiết lập hồ sơ cá nhân" onBack={onBack} />
        <div className="flex-1 px-6 py-6 flex flex-col justify-between">
          <div>
            <h2 className="text-[22px] font-extrabold text-[#17252A]">
              Thiết lập hồ sơ cá nhân
            </h2>
            <p className="mt-1 text-[13px] text-[#566E74]">
              Tạo hồ sơ cá nhân để đặt lịch làm đẹp tại nhà nhanh chóng hơn
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => onToast('Đã cập nhật ảnh đại diện mặc định')}
                className="relative w-24 h-24 rounded-[20px] bg-gradient-to-br from-[#1bd7d2] to-[#16ADA8] text-white text-[26px] font-extrabold flex items-center justify-center shadow-lg cursor-pointer"
              >
                <span>{(userProfile.nickname || 'NL').slice(0, 2).toUpperCase()}</span>
                <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1bd7d2] text-white flex items-center justify-center ring-2 ring-white">
                  <Camera className="w-4 h-4" />
                </span>
              </button>
            </div>

            <div className="mt-8">
              <label className="block text-[13px] font-bold text-[#17252A] mb-2">
                Tên hiển thị
              </label>
              <input
                type="text"
                value={userProfile.nickname}
                onChange={(e) => onUpdateProfile({ nickname: e.target.value })}
                placeholder="Nhập tên hiển thị của bạn"
                className="w-full h-12 px-4 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] focus:border-[#1bd7d2] outline-none text-[14px] font-semibold text-[#17252A]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('C03')}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[15px] shadow-md cursor-pointer active:scale-[0.98] transition-all"
          >
            Bước tiếp theo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      <MobilePageHeader title="Thông tin cơ bản" onBack={onBack} />
      <div className="flex-1 px-6 py-6 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <h2 className="text-[22px] font-extrabold text-[#17252A]">
              Thông tin cơ bản
            </h2>
            <p className="mt-1 text-[13px] text-[#566E74]">
              Giúp Vavarise gợi ý kỹ thuật viên và ưu đãi phù hợp nhất với bạn
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-[#D8ECEB] space-y-4">
            <div>
              <p className="text-[12.5px] font-bold text-[#566E74] mb-2">
                Giới tính
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(['Nam', 'Nữ'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onUpdateProfile({ gender: g })}
                    className={`h-11 rounded-[20px] font-bold text-[13.5px] border cursor-pointer transition-colors ${
                      userProfile.gender === g
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white shadow-sm'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-bold text-[#566E74] mb-2">
                Ngày sinh
              </label>
              <input
                type="date"
                value={userProfile.birthday}
                onChange={(e) => onUpdateProfile({ birthday: e.target.value })}
                className="w-full h-11 px-4 rounded-xl bg-white border border-[#eeeeee] text-[13.5px] font-semibold text-[#17252A] outline-none"
              />
            </div>
          </div>

          <p className="text-[11.5px] text-[#566E74] leading-relaxed">
            * Ngày sinh dùng để gửi tặng ưu đãi sinh nhật VIP (giảm 20%), tối đa chỉnh sửa 1 lần/năm.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onLoginSuccess('Đăng ký mới');
            onToast('Hoàn tất đăng ký tài khoản Vavarise!');
          }}
          className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[15px] shadow-md cursor-pointer active:scale-[0.98] transition-all"
        >
          Hoàn tất đăng ký
        </button>
      </div>
    </div>
  );
};
