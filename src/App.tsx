import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Layers,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { MobileAppShell } from './components/app/MobileAppShell';
import { VavaBrandLogo } from './components/app/VavaArt';
import { FLOW_MODULES, formatVnd, SVC_FLOW_MODULES } from './data/appMockData';
import { LanguageProvider } from './i18n/LanguageContext';
import { translateText } from './i18n/translations';
import { AppRole, LanguageCode, ScreenId } from './types/app';

export default function App() {
  const appRootRef = useRef<HTMLDivElement>(null);
  const [language, setLanguage] = useState<LanguageCode>('vi-VN');
  const [appRole, setAppRole] = useState<AppRole>('svc');
  const [history, setHistory] = useState<ScreenId[]>(['S01']);
  const [replayLaunchKey, setReplayLaunchKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [stateSummary, setStateSummary] = useState({
    ordersCount: 3,
    walletBalance: 645573,
    svcBalance: 2450000,
    selectedPkgName: 'Móng úp thiết kế tự nhiên',
    selectedTechName: 'KTV Linhlinh',
    selectedTime: 'T6 · 16:30',
    unreadMessages: 3,
    isLoggedIn: true,
  });

  const currentScreen = history[history.length - 1] ?? 'S01';

  const showToast = useCallback(
    (msg: string) => {
      const localized = translateText(msg, language);
      setToast(localized);
      window.setTimeout(() => {
        setToast((prev) => (prev === localized ? null : prev));
      }, 2600);
    },
    [language]
  );

  const handleScreenChange = useCallback(
    (screen: ScreenId, pushHistory = true) => {
      if (screen.startsWith('S')) {
        setAppRole('svc');
      } else {
        setAppRole('cus');
      }
      setHistory((prev) => {
        if (prev[prev.length - 1] === screen) return prev;
        if (!pushHistory) {
          return [screen];
        }
        return [...prev, screen];
      });
    },
    []
  );

  const handleSwitchRole = useCallback(
    (role: AppRole, targetScreen?: ScreenId) => {
      setAppRole(role);
      const next = targetScreen ?? (role === 'svc' ? 'S01' : 'C04');
      setHistory([next]);
    },
    []
  );

  const handleGoBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return [appRole === 'svc' ? 'S01' : 'C04'];
      const nextHist = prev.slice(0, -1);
      const top = nextHist[nextHist.length - 1];
      setAppRole(top.startsWith('S') ? 'svc' : 'cus');
      return nextHist;
    });
  }, [appRole]);

  const activeModules = appRole === 'svc' ? SVC_FLOW_MODULES : FLOW_MODULES;
  const currentModule =
    activeModules.find((m) => m.screens.some((s) => s.id === currentScreen)) ??
    activeModules[0];
  const currentScreenMeta =
    currentModule.screens.find((s) => s.id === currentScreen) ?? {
      id: currentScreen,
      code: currentScreen,
      name: currentScreen,
    };

  return (
    <LanguageProvider
      language={language}
      onChangeLanguage={setLanguage}
      rootRef={appRootRef}
    >
    <div ref={appRootRef} className="min-h-screen bg-[#f9f9f9] text-[#17252A] flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#eeeeee]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Exact Unaltered Brand Logo */}
          <button
            type="button"
            onClick={() => handleScreenChange(appRole === 'svc' ? 'S01' : 'C04', false)}
            className="flex items-center shrink-0 cursor-pointer"
            aria-label="Về màn hình chính Vavarise"
          >
            <VavaBrandLogo variant="long" className="h-7 w-auto" />
          </button>

          {/* Zone 2: 5 Single-Line Nav Links */}
          <nav
            className="hidden md:flex items-center gap-6 text-[14px] font-medium"
            aria-label="Điều hướng phân khu chính"
          >
            {(appRole === 'svc'
              ? [
                  { label: 'Đơn hàng', to: 'S01' as const },
                  { label: 'Thu nhập', to: 'S03' as const },
                  { label: 'Cộng đồng', to: 'S20' as const },
                  { label: 'Tin nhắn', to: 'S17' as const },
                  { label: 'Của tôi', to: 'S09' as const },
                ]
              : [
                  { label: 'Trang chủ', to: 'C04' as const },
                  { label: 'Dịch vụ', to: 'C18' as const },
                  { label: 'Kỹ thuật viên', to: 'C08' as const },
                  { label: 'Lịch hẹn', to: 'C31' as const },
                  { label: 'Tài khoản & Ví', to: 'C35' as const },
                ]
            ).map((item) => {
              const active = currentScreen === item.to;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleScreenChange(item.to, true)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#16ada8] font-bold'
                      : 'text-[#566E74] hover:text-[#17252A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[19px] h-[2.5px] rounded-full bg-[#1bd7d2]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleScreenChange(appRole === 'svc' ? 'S08' : 'C18', true)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-[13.5px] font-bold text-white shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{appRole === 'svc' ? 'Lịch & Cự ly' : 'Đặt lịch ngay'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Heading Strip */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[12.5px] font-bold text-[#16ada8] mb-1">
              VAVARise Tech · Cổng Kỹ thuật viên (SVC) · 80% Xanh Teal · 20% Cam Năng Lượng
            </p>
            <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#17252A] tracking-[-0.02em] [text-wrap:balance]">
              {appRole === 'svc'
                ? 'Trải nghiệm trọn vẹn 29 màn hình Kỹ thuật viên Vavarise (S00–S28)'
                : 'Xem thử luồng Khách hàng Vavarise (CUS)'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Role Toggle: Kỹ thuật viên (SVC) primary vs Khách hàng (CUS) */}
            <div className="inline-flex p-1 rounded-xl bg-[#E6F4F3] border border-[#eeeeee]">
              <button
                type="button"
                onClick={() => {
                  handleSwitchRole('svc', 'S01');
                  showToast('Đang xem ứng dụng Kỹ thuật viên (SVC)');
                }}
                className={`px-3 py-2 rounded-xl text-[12px] font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  appRole === 'svc'
                    ? 'bg-[#1bd7d2] text-white shadow-xs'
                    : 'text-[#16ada8]'
                }`}
              >
                Kỹ thuật viên (SVC)
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSwitchRole('cus', 'C04');
                  showToast('Đang xem thử ứng dụng Khách hàng (CUS)');
                }}
                className={`px-3 py-2 rounded-xl text-[12px] font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  appRole === 'cus'
                    ? 'bg-[#1bd7d2] text-white shadow-xs'
                    : 'text-[#16ada8]'
                }`}
              >
                Khách hàng (CUS)
              </button>
            </div>

            <button
              type="button"
              onClick={handleGoBack}
              disabled={history.length <= 1}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] hover:bg-[#effbfb] text-[13px] font-bold text-[#16ada8] disabled:opacity-45 cursor-pointer whitespace-nowrap transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#16ada8]" />
              <span>Quay lại ({history.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                handleSwitchRole(appRole);
                showToast(
                  appRole === 'svc'
                    ? 'Đã về màn hình chính KTV (S01)'
                    : 'Đã quay về Trang chủ (C04)'
                );
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] hover:bg-[#effbfb] text-[13px] font-bold text-[#16ada8] cursor-pointer whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#16ada8]" />
              <span>{appRole === 'svc' ? 'Về KTV S01' : 'Về Trang chủ'}</span>
            </button>
          </div>
        </div>

        {/* Main 3-Column Interactive Studio (Center phone strictly preserves iPhone 14 Pro 393px x 852px inner viewport) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(300px,1fr)_415px] xl:grid-cols-[minmax(300px,1fr)_415px_300px] gap-6 items-start">
          {/* LEFT: Full Screen Map Navigator */}
          <aside className="rounded-3xl bg-white border border-[#eeeeee] p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#EBF6F5]">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4.5 h-4.5 text-[#16ADA8] shrink-0" />
                <h2 className="text-[15px] font-extrabold text-[#17252A] truncate">
                  {appRole === 'svc'
                    ? 'Bản đồ màn hình KTV (SVC · S00–S28)'
                    : 'Bản đồ điều hướng Khách (CUS)'}
                </h2>
              </div>
              <span className="font-mono text-[12px] font-bold text-[#ff2442] shrink-0">
                {currentScreenMeta.code}
              </span>
            </div>

            {/* 80/20 Proportional Palette Strip */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11.5px] font-bold gap-2">
                <span className="text-[#16ada8] truncate">
                  80% Xanh Teal (#1BD7D2 / #16ADA8)
                </span>
                <span className="text-[#ff2442] shrink-0 whitespace-nowrap">20% Cam (#ff2442)</span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#E6F4F3]">
                <div className="w-[80%] bg-gradient-to-r from-[#1bd7d2] to-[#16ada8]" />
                <div className="w-[20%] bg-[#ff2442]" />
              </div>
            </div>

            {/* Flow Groups Matching Active Role */}
            <div className="space-y-4 max-h-[590px] overflow-y-auto pr-1">
              {activeModules.map((mod) => (
                <div key={mod.id} className="space-y-2">
                  <div className="flex items-center justify-between text-[12px] gap-2">
                    <span className="font-extrabold text-[#17252A] truncate">
                      {mod.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#566E74] shrink-0">
                      {mod.subtitle}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mod.screens.map((scr) => {
                      const active = currentScreen === scr.id;
                      return (
                        <button
                          key={scr.id}
                          type="button"
                          onClick={() => handleScreenChange(scr.id, true)}
                          className={`px-3 py-2 rounded-xl text-[11.5px] font-bold border transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white shadow-sm'
                              : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:border-[#1bd7d2] hover:bg-[#effbfb]'
                          }`}
                        >
                          <span className="font-mono opacity-80 mr-1">
                            {scr.code}
                          </span>
                          {scr.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* CENTER: Live Animated Interactive Phone (iPhone 14 Pro · 393x852 iOS Viewport) */}
          <section className="flex flex-col items-center">
            <div className="w-full max-w-[415px] mb-3 px-1 flex items-center justify-between gap-2 text-[12px]">
              <span className="font-bold text-[#16ada8] truncate min-w-0">
                {currentModule.title}
              </span>
              <span className="font-mono font-bold text-[#ff2442] shrink-0 whitespace-nowrap">
                {currentScreenMeta.code} · {currentScreenMeta.name}
              </span>
            </div>

            {/* iPhone 14 Pro Hardware Chassis (393 x 852 inner screen) */}
            <div className="relative w-full max-w-[415px]">
              {/* Left hardware buttons: Silent switch + Volume +/- */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-[3px] top-[116px] w-[3px] h-7 rounded-l-sm bg-[#2D363A]"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-[3px] top-[164px] w-[3px] h-12 rounded-l-sm bg-[#2D363A]"
              />
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-[3px] top-[224px] w-[3px] h-12 rounded-l-sm bg-[#2D363A]"
              />
              {/* Right hardware button: Side Power */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -right-[3px] top-[186px] w-[3px] h-[72px] rounded-r-sm bg-[#2D363A]"
              />

              {/* Stainless Steel Outer Ring + Black Bezel */}
              <div className="rounded-[56px] p-[3px] bg-gradient-to-b from-[#454D52] via-[#1F272B] to-[#3B4348] shadow-[0_32px_80px_-20px_rgba(23,37,42,0.42)]">
                <div className="rounded-[53px] bg-[#0B0E10] p-[8px] relative">
                  {/* Subtle top speaker slit */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[4px] left-1/2 -translate-x-1/2 w-12 h-[2px] rounded-full bg-[#242B2F]"
                  />

                  {/* True 393 x 852 Super Retina XDR Viewport */}
                  <div className="w-full h-[852px] rounded-[45px] bg-[#f9f9f9] overflow-hidden flex flex-col relative">
                    {/* iPhone 14 Pro Status Bar + Dynamic Island */}
                    <div className="h-[50px] bg-white px-6 flex items-center justify-between text-[#17252A] border-b border-[#EEF6F5] shrink-0 select-none">
                      <span className="text-[13px] font-bold tracking-tight tabular-nums w-12">
                        9:41
                      </span>
                      <div
                        className="w-[120px] h-[32px] rounded-full bg-[#090B0D] flex items-center justify-end pr-3 shadow-inner ring-1 ring-black/25"
                        aria-hidden="true"
                      >
                        <span className="w-3 h-3 rounded-full bg-[#141D2E] ring-1 ring-[#2B3F5E]/70 flex items-center justify-center">
                          <span className="w-1 h-1 rounded-full bg-[#3A68A8]/70" />
                        </span>
                      </div>
                      <div className="flex items-center justify-end gap-2 w-14">
                        {/* Signal bars */}
                        <span className="inline-flex items-end gap-[1.5px] h-2.5" aria-hidden="true">
                          <span className="w-[2px] h-1 rounded-full bg-[#17252A]" />
                          <span className="w-[2px] h-1.5 rounded-full bg-[#17252A]" />
                          <span className="w-[2px] h-2 rounded-full bg-[#17252A]" />
                          <span className="w-[2px] h-2.5 rounded-full bg-[#17252A]" />
                        </span>
                        <span className="text-[10.5px] font-extrabold tracking-tight">5G</span>
                        {/* Battery icon */}
                        <span
                          className="inline-flex items-center w-[20px] h-[10.5px] rounded-[3px] border border-[#17252A]/75 p-[1px]"
                          aria-label="Pin 100%"
                        >
                          <span className="w-full h-full rounded-[1.5px] bg-[#17252A]" />
                        </span>
                      </div>
                    </div>

                    <MobileAppShell
                      currentScreen={currentScreen}
                      appRole={appRole}
                      onSwitchRole={handleSwitchRole}
                      onScreenChange={handleScreenChange}
                      onGoBack={handleGoBack}
                      onToast={showToast}
                      replayLaunchKey={replayLaunchKey}
                      language={language}
                      onChangeLanguage={setLanguage}
                      onStateSummaryChange={setStateSummary}
                    />

                    {/* iPhone 14 Pro Home Indicator */}
                    <div
                      className="h-[20px] bg-white/95 flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <span className="w-[134px] h-[4.5px] rounded-full bg-[#17252A]/85" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] font-semibold text-[#566E74]">
              Khung hiển thị iPhone 14 Pro · 393 × 852 px
            </p>
          </section>

          {/* RIGHT: Live App State & Brand Poster Reference */}
          <aside className="lg:col-span-2 xl:col-span-1 space-y-4">
            {/* Live Synchronized State */}
            <div className="rounded-3xl bg-white border border-[#eeeeee] p-6 space-y-3">
              <div className="flex items-center gap-2 pb-3 border-b border-[#EBF6F5]">
                <Sparkles className="w-4 h-4 text-[#ff2442]" />
                <h2 className="text-[14.5px] font-extrabold text-[#17252A]">
                  Dữ liệu đồng bộ trực tiếp
                </h2>
              </div>

              <div className="space-y-3 text-[12.5px]">
                <div>
                  <p className="text-[#566E74]">Đơn dịch vụ gần nhất</p>
                  <p className="font-bold text-[#17252A] mt-0.5">
                    {stateSummary.selectedPkgName}
                  </p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#566E74]">Hồ sơ Kỹ thuật viên</span>
                  <span className="font-bold text-[#16ada8]">
                    {stateSummary.selectedTechName}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span className="text-[#566E74]">Ca tiếp theo</span>
                  <span className="font-bold text-[#17252A]">
                    {stateSummary.selectedTime}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span className="text-[#566E74]">Tổng đơn trong hệ thống</span>
                  <span className="font-extrabold text-[#ff2442]">
                    {stateSummary.ordersCount} đơn
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#566E74]">Phiên đăng nhập KTV</span>
                  <span
                    className={`font-extrabold ${
                      stateSummary.isLoggedIn ? 'text-[#16ADA8]' : 'text-[#ff2442]'
                    }`}
                  >
                    {stateSummary.isLoggedIn ? 'Đang trực tuyến' : 'Chưa đăng nhập'}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums pt-2 border-t border-[#f9f9f9]">
                  <span className="text-[#566E74]">Ví Thu nhập KTV (SVC)</span>
                  <span className="font-extrabold text-[#16ADA8]">
                    {formatVnd(stateSummary.svcBalance)}
                  </span>
                </div>
                <div className="flex items-center justify-between tabular-nums">
                  <span className="text-[#566E74]">Tin nhắn &amp; thông báo</span>
                  <span className="font-extrabold text-[#ff2442]">
                    {stateSummary.unreadMessages} chưa đọc
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Test Flows */}
            <div className="rounded-3xl bg-white border border-[#eeeeee] p-6 space-y-3">
              <h3 className="text-[14px] font-extrabold text-[#17252A]">
                Kịch bản thử nhanh Kỹ thuật viên
              </h3>
              <button
                type="button"
                onClick={() => {
                  handleSwitchRole('svc', 'S01');
                  setReplayLaunchKey((k) => k + 1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-left text-[12px] font-extrabold shadow-sm cursor-pointer transition-colors"
              >
                ★ Hiệu ứng mở app VAVARise Tech
              </button>
              {[
                {
                  label: '1. Đăng nhập KTV & Captcha trượt (S00)',
                  to: 'S00' as const,
                },
                {
                  label: '2. Nhận đơn, Check-in PIN & Bù đơn (S01 → S02)',
                  to: 'S01' as const,
                },
                {
                  label: '3. Tin nhắn Khách & Hỗ trợ CSKH (S17 → S18)',
                  to: 'S17' as const,
                },
                {
                  label: '4. Cộng đồng, Đăng bài & Mã giảm giá (S20)',
                  to: 'S20' as const,
                },
                {
                  label: '5. Thu nhập, Rút Bank 0đ phí & Hoa hồng (S04)',
                  to: 'S04' as const,
                },
                {
                  label: '6. Của tôi, SOS & Tiếp thị VIP (S09 → S28)',
                  to: 'S09' as const,
                },
              ].map((flow) => (
                <button
                  key={flow.label}
                  type="button"
                  onClick={() => handleScreenChange(flow.to, true)}
                  className="w-full px-3 py-2 rounded-xl bg-white hover:bg-[#effbfb] border border-[#1bd7d2] text-left text-[12px] font-bold text-[#16ada8] transition-colors cursor-pointer"
                >
                  {flow.label}
                </button>
              ))}
            </div>

            {/* Reference Poster (Original Asset + Exact Logo Preserved) */}
            <div className="rounded-3xl bg-white border border-[#eeeeee] p-4 space-y-3">
              <p className="text-[12px] font-extrabold text-[#17252A]">
                Bảng màu gốc từ Poster Vavarise
              </p>
              <div className="rounded-2xl overflow-hidden border border-[#eeeeee]">
                <img
                  src="/assets/aistudio/image_0c3d1e13.png"
                  alt="Poster màu chủ đạo Vavarise"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block"
                />
              </div>
              <p className="text-[11px] text-[#566E74] leading-relaxed">
                Logo gốc được giữ nguyên 100%, áp dụng đúng tỷ lệ 80% Xanh Teal và 20% Cam cho toàn bộ điểm nhấn đặt lịch &amp; ưu đãi.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl bg-[#17252A] text-white text-[13px] font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-4 h-4 text-[#1BD7D2]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
    </LanguageProvider>
  );
}
