import React, { useState } from 'react';
import { LocationFill as MapPin } from '../VavaArt';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Layers,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  formatVnd,
  SERVICE_CATEGORIES,
  TECHNICIANS,
} from '../../../data/appMockData';
import {
  AddressItem,
  CategoryKey,
  PopupId,
  ScreenId,
  ServiceOption,
} from '../../../types/app';
import {
  BookingStepBar,
  MobilePageHeader,
  ServiceArtworkCard,
  TechAvatar,
  VerifiedBadge,
} from '../VavaArt';
import { KtvRankingSection } from '../KtvRankingSection';

interface TechServiceScreensProps {
  screenId:
    | 'C08'
    | 'C09'
    | 'C11'
    | 'C14'
    | 'C18'
    | 'C19'
    | 'C20'
    | 'C21'
    | 'C22'
    | 'C23'
    | 'C24';
  currentAddress: AddressItem;
  selectedTechId: string;
  bookingTime?: string;
  bookingDateFull?: string;
  onSelectTech: (techId: string) => void;
  techFilterCategory: CategoryKey | 'all';
  techFilterSlot: string;
  techSort: 'recommended' | 'rating' | 'nearest';
  selectedProduct: ServiceOption;
  onSelectProduct: (opt: ServiceOption) => void;
  selectedAddons: ServiceOption[];
  onToggleAddon: (opt: ServiceOption) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onOpenPopup: (popup: PopupId) => void;
  onStartBooking: (
    cat: CategoryKey,
    pkg: ServiceOption,
    addons: ServiceOption[],
    techId?: string
  ) => void;
  onOpenChatWithTech: (techId: string) => void;
}

export const TechServiceScreens: React.FC<TechServiceScreensProps> = ({
  screenId,
  currentAddress,
  selectedTechId,
  bookingTime = '18:00',
  bookingDateFull = '01/12/2026',
  onSelectTech,
  techFilterCategory,
  techFilterSlot,
  techSort,
  selectedProduct,
  onSelectProduct,
  selectedAddons,
  onToggleAddon,
  onNavigate,
  onBack,
  onOpenPopup,
  onStartBooking,
  onOpenChatWithTech,
}) => {
  const [techProfileTab, setTechProfileTab] = useState<'works' | 'reviews'>('works');
  const [serviceSubTab, setServiceSubTab] = useState<string>('');
  const [selectedMainByTab, setSelectedMainByTab] = useState<Record<string, ServiceOption | null>>({});
  const [showAddonSheet, setShowAddonSheet] = useState(false);

  // Filtered technicians for C08 & C11
  const filteredTechs = [...TECHNICIANS]
    .filter((t) =>
      techFilterCategory === 'all' ? true : t.specialty === techFilterCategory
    )
    .filter((t) =>
      techFilterSlot === 'Tất cả' ? true : t.earliestSlot.includes(techFilterSlot)
    )
    .sort((a, b) => {
      if (techSort === 'nearest') return a.distanceKm - b.distanceKm;
      if (techSort === 'rating') return b.rating - a.rating;
      return b.completedOrders - a.completedOrders;
    });

  // C11: Chọn nhân viên phục vụ (trước bước xác nhận thông tin đặt lịch)
  if (screenId === 'C11') {
    const pickableTechs = filteredTechs.length > 0 ? filteredTechs : TECHNICIANS;
    return (
      <div className="flex flex-col h-full bg-[#F6FAFA] overflow-x-hidden">
        <header className="bg-white px-4 pt-3 pb-3 border-b border-[#E8F2F2] shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Quay lại"
              className="w-8 h-8 rounded-[20px] border border-[#1bd7d2]/60 bg-white flex items-center justify-center text-[#16ada8] cursor-pointer hover:bg-[#effbfb]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h1 className="text-[15px] font-extrabold text-[#17252A] text-center truncate">
              Chọn kỹ thuật viên
            </h1>
            <button
              type="button"
              onClick={() => onNavigate('C04')}
              aria-label="Đóng"
              className="w-8 h-8 rounded-[20px] border border-[#1bd7d2]/60 bg-white flex items-center justify-center text-[#16ada8] cursor-pointer hover:bg-[#effbfb]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>
        <BookingStepBar step={3} title="Chọn kỹ thuật viên" />

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {/* Địa chỉ phục vụ */}
          <div className="px-4 py-3 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3 shadow-[0_4px_14px_-10px_rgba(17,28,30,0.12)]">
            <div className="flex items-center gap-3 min-w-0">
              <MapPin className="w-4 h-4 text-[#16ADA8] shrink-0" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#17252A]">
                  Địa chỉ phục vụ
                </p>
                <p className="text-[11.5px] text-[#566E74] truncate">
                  {currentAddress.detail || currentAddress.label}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('C05')}
              className="text-[12.5px] font-extrabold text-[#16ada8] hover:text-[#0E7E7A] shrink-0 cursor-pointer whitespace-nowrap px-2 py-1 rounded-xl border border-[#1bd7d2]/60 bg-white hover:bg-[#effbfb]"
            >
              Đổi
            </button>
          </div>

          <div>
            <h2 className="text-[15px] font-extrabold text-[#17252A] leading-snug">
              Chọn chuyên viên cho buổi hẹn
            </h2>
            <p className="text-[11px] text-[#566E74] mt-1 tabular-nums">
              Chuyên viên còn trống lúc {bookingTime} {bookingDateFull}
            </p>
          </div>

          {/* 2-Column Technician Selection Cards */}
          <div className="grid grid-cols-2 gap-3">
            {pickableTechs.map((tech) => {
              const selected = selectedTechId === tech.id;
              return (
                <div
                  key={tech.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectTech(tech.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTech(tech.id);
                    }
                  }}
                  className={`rounded-2xl bg-white overflow-hidden border transition-all text-left cursor-pointer shadow-[0_6px_18px_-10px_rgba(17,28,30,0.12)] ${
                    selected
                      ? 'border-[#16ADA8] ring-2 ring-[#16ADA8]/20'
                      : 'border-[#E3F1F0] hover:border-[#B5DFDE]'
                  }`}
                >
                  <div className="relative aspect-square bg-[#EEF6F6] overflow-hidden">
                    <img
                      src={tech.avatarUrl}
                      alt={tech.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                    <span
                      className={`absolute top-2.5 left-2.5 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selected
                          ? 'border-[#16ADA8] bg-[#16ADA8] text-white'
                          : 'border-white/95 bg-white/90'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                    </span>

                    <span className="absolute top-2.5 right-2 px-2 py-0.5 rounded-full bg-white/92 backdrop-blur-xs text-[10px] font-extrabold text-[#16ada8] tabular-nums shadow-2xs">
                      Có thể đặt từ {bookingTime}
                    </span>

                    <p className="absolute left-2.5 right-2.5 bottom-2 text-[14px] font-extrabold text-white truncate drop-shadow-xs">
                      {tech.name}
                    </p>
                  </div>

                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] tabular-nums">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#FBBF24] text-[#FBBF24] shrink-0" />
                        <span className="font-extrabold text-[#17252A]">
                          {tech.rating % 1 === 0 ? tech.rating : tech.rating.toFixed(1)}
                        </span>
                        <span className="text-[#7A9095]">({tech.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#566E74]">
                        <MapPin className="w-3 h-3 text-[#16ADA8] shrink-0" />
                        <span>{tech.distanceKm}km</span>
                      </div>
                    </div>

                    {tech.works.length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {tech.works.slice(0, 2).map((wk) => (
                          <div
                            key={wk.id}
                            className="h-12 rounded-xl overflow-hidden bg-[#f9f9f9]"
                          >
                            <img
                              src={wk.imageUrl ?? tech.avatarUrl}
                              alt={wk.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="px-4 py-3 bg-white border-t border-[#eeeeee] shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('C25')}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            Lưu &amp; tiếp tục
          </button>
        </footer>
      </div>
    );
  }

  // C08 (Danh sách KTV)
  if (screenId === 'C08') {
    const isPickForOrder = false;
    return (
      <div className="flex flex-col h-full bg-[#F6FAFA] overflow-x-hidden">
        {isPickForOrder ? (
          <MobilePageHeader title="Chọn kỹ thuật viên" onBack={onBack} />
        ) : (
          <header className="bg-white px-4 pt-2 pb-2 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('C05')}
              className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer group"
            >
              <span className="w-7 h-7 rounded-full bg-[#fff1f3] text-[#ff2442] flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#7A9095]">
                  Khu vực phục vụ
                </p>
                <div className="flex items-center gap-1 min-w-0">
                  <span className="text-[13px] font-bold text-[#111C1E] truncate group-hover:text-[#16ADA8] transition-colors">
                    {currentAddress.label}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#7A9095] shrink-0" />
                </div>
              </div>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate('C14')}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer hover:bg-[#effbfb] transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Bảng xếp hạng</span>
            </motion.button>
          </header>
        )}

        {/* Airy Pill Filter Row */}
        <div className="bg-white px-4 pb-2 pt-0.5 border-b border-[#EDF5F5] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPopup('P03')}
            className={`px-4 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              techFilterCategory !== 'all'
                ? 'bg-[#1bd7d2] text-white shadow-2xs'
                : 'bg-white border border-[#1bd7d2]/65 text-[#16ada8] hover:bg-[#effbfb]'
            }`}
          >
            {techFilterCategory !== 'all' ? 'Dịch vụ · Đã lọc' : 'Dịch vụ ▾'}
          </button>

          <button
            type="button"
            onClick={() => onOpenPopup('P04')}
            className={`px-4 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              techFilterSlot !== 'Tất cả'
                ? 'bg-[#1bd7d2] text-white shadow-2xs'
                : 'bg-white border border-[#1bd7d2]/65 text-[#16ada8] hover:bg-[#effbfb]'
            }`}
          >
            Giờ: {techFilterSlot} ▾
          </button>

          <button
            type="button"
            onClick={() => onOpenPopup('P05')}
            className={`ml-auto inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              techSort !== 'recommended'
                ? 'bg-[#1bd7d2] text-white shadow-2xs'
                : 'bg-white border border-[#1bd7d2]/65 text-[#16ada8] hover:bg-[#effbfb]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Sắp xếp</span>
          </button>
        </div>

        {/* Minimalist Talent List */}
        <div className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-2">
          {filteredTechs.length === 0 ? (
            <div className="py-12 px-4 rounded-3xl bg-white shadow-[0_4px_20px_-6px_rgba(16,40,42,0.06)] text-center space-y-2">
              <p className="text-[14px] font-bold text-[#111C1E]">
                Chưa có kỹ thuật viên phù hợp bộ lọc
              </p>
              <p className="text-[12.5px] text-[#60767B]">
                Thử chọn &quot;Tất cả dịch vụ&quot; hoặc khung giờ khác nhé.
              </p>
            </div>
          ) : (
            (isPickForOrder ? filteredTechs : filteredTechs.slice(0, 3)).map((tech, idx, list) => (
              <motion.article
                key={tech.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  if (isPickForOrder) {
                    onSelectTech(tech.id);
                    onBack();
                  } else {
                    onSelectTech(tech.id);
                    onNavigate('C09');
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isPickForOrder) {
                      onSelectTech(tech.id);
                      onBack();
                    } else {
                      onSelectTech(tech.id);
                      onNavigate('C09');
                    }
                  }
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className={`p-3 rounded-[20px] bg-white border border-transparent hover:border-[#16ADA8] shadow-[0_6px_20px_-8px_rgba(17,28,30,0.08)] flex flex-col justify-between gap-2 cursor-pointer transition-colors ${
                  !isPickForOrder && list.length === 3 ? 'flex-1' : ''
                }`}
              >
                {/* Top: Clean Portrait + Editorial Identity + Inline Rating */}
                <div className="flex items-center gap-3">
                  <TechAvatar
                    initials={tech.initials}
                    imageUrl={tech.avatarUrl}
                    verified={false}
                    size="md"
                    portrait
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <h3 className="text-[14.5px] font-bold text-[#111C1E] truncate">
                          {tech.name}
                        </h3>
                        {tech.verified && (
                          <VerifiedBadge className="w-4 h-4" />
                        )}
                      </div>
                      <span className="text-[11.5px] font-semibold text-[#60767B] tabular-nums whitespace-nowrap shrink-0">
                        {tech.distanceKm} km
                      </span>
                    </div>

                    <p className="text-[11.5px] font-medium text-[#16ada8] truncate">
                      {tech.specialtyLabel}
                      <span className="text-[#7A9095]"> · {tech.completedOrders} lượt đặt</span>
                    </p>

                    <div className="mt-0.5 flex items-center gap-2 text-[11.5px] tabular-nums">
                      <Star className="w-3 h-3 fill-[#FFB300] text-[#FFB300] shrink-0" />
                      <span className="font-bold text-[#111C1E]">
                        {tech.rating.toFixed(1)}
                      </span>
                      <span className="text-[#7A9095]">({tech.reviewCount} đánh giá)</span>
                    </div>
                  </div>
                </div>

                {/* Middle: Seamless 3-Photo Work Showcase */}
                {tech.works.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {tech.works.slice(0, 3).map((wk) => (
                      <div
                        key={wk.id}
                        className="relative h-[54px] rounded-xl overflow-hidden bg-[#f9f9f9]"
                      >
                        <img
                          src={wk.imageUrl ?? tech.avatarUrl}
                          alt={wk.title}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Bottom: Clean Availability + Single Crisp CTA */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#16ADA8] shrink-0" />
                    <span className="text-[11.5px] font-semibold text-[#455C61] truncate">
                      Sớm nhất <span className="text-[#16ada8] font-bold">{tech.earliestSlot}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isPickForOrder) {
                        onSelectTech(tech.id);
                        onBack();
                        return;
                      }
                      const opt =
                        ALL_SERVICE_OPTIONS.find((o) =>
                          tech.specialty === 'nails'
                            ? o.id === 'nail-tip'
                            : tech.specialty === 'spa'
                              ? o.id === 'spa-neck'
                              : tech.specialty === 'eyelash'
                                ? o.id === 'lash-classic'
                                : o.id === 'mu-party'
                        ) ?? ALL_SERVICE_OPTIONS[0];
                      onStartBooking(tech.specialty, opt, [], tech.id);
                    }}
                    className="px-4 h-8 inline-flex items-center rounded-xl bg-[#1bd7d2] hover:bg-[#16ada8] text-white text-[11.5px] font-bold shadow-[0_4px_12px_-3px_rgba(34,213,202,0.5)] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    {isPickForOrder ? 'Chọn KTV' : 'Đặt lịch'}
                  </button>
                </div>
              </motion.article>
            ))
          )}
        </div>
      </div>
    );
  }

  // C09: Hồ sơ Nghệ sĩ / KTV
  if (screenId === 'C09') {
    const tech =
      TECHNICIANS.find((t) => t.id === selectedTechId) ?? TECHNICIANS[0];

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Hồ sơ kỹ thuật viên"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onOpenChatWithTech(tech.id)}
              aria-label="Nhắn tin với KTV"
              className="w-9 h-9 rounded-[20px] bg-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto">
          {/* Top Teal Identity Card */}
          <div className="bg-gradient-to-b from-[#16ADA8] to-[#EFFBFB] px-4 pt-3 pb-6">
            <div className="p-4 rounded-3xl bg-white border border-[#eeeeee] shadow-md space-y-4">
              <div className="flex items-center gap-4">
                <TechAvatar
                  initials={tech.initials}
                  imageUrl={tech.avatarUrl}
                  verified={tech.verified}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-[18px] font-extrabold text-[#17252A]">
                      {tech.name}
                    </h2>
                    <span className="text-[11px] font-bold text-[#16ada8]">
                      Chứng nhận Vavarise
                    </span>
                  </div>
                  <p className="text-[12px] text-[#566E74]">
                    {tech.specialtyLabel}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-[12px] tabular-nums">
                    <span className="font-bold text-[#ff2442]">
                      ★ {tech.rating} ({tech.reviewCount})
                    </span>
                    <span className="text-[#566E74]">
                      Đã phục vụ <strong className="text-[#17252A]">{tech.completedOrders}</strong> lượt
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#EFFBFB] flex items-center justify-between text-[12px] tabular-nums">
                <span className="font-bold text-[#16ada8]">
                  Cách bạn {tech.distanceKm} km
                </span>
                <span className="font-bold text-[#ff2442]">
                  Lịch trống gần nhất: {tech.earliestSlot}
                </span>
              </div>

              <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                {tech.bio}
              </p>
            </div>
          </div>

          {/* Works / Reviews Tabs */}
          <div className="px-4 pb-20 space-y-3">
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#effbfb] border border-[#1bd7d2]/30 gap-1">
              <button
                type="button"
                onClick={() => setTechProfileTab('works')}
                className={`py-2 rounded-xl text-[13px] font-bold cursor-pointer transition-colors ${
                  techProfileTab === 'works'
                    ? 'bg-[#1bd7d2] text-white shadow-sm'
                    : 'bg-white text-[#16ada8] hover:bg-white/80'
                }`}
              >
                Tác phẩm ({tech.works.length})
              </button>
              <button
                type="button"
                onClick={() => setTechProfileTab('reviews')}
                className={`py-2 rounded-xl text-[13px] font-bold cursor-pointer transition-colors ${
                  techProfileTab === 'reviews'
                    ? 'bg-[#1bd7d2] text-white shadow-sm'
                    : 'bg-white text-[#16ada8] hover:bg-white/80'
                }`}
              >
                Đánh giá ({tech.reviews.length})
              </button>
            </div>

            {techProfileTab === 'works' ? (
              <div className="grid grid-cols-2 gap-3">
                {tech.works.map((work) => (
                  <div
                    key={work.id}
                    className="rounded-2xl bg-white border border-[#eeeeee] overflow-hidden"
                  >
                    <ServiceArtworkCard
                      palette={work.palette}
                      label={work.category}
                      imageUrl={work.imageUrl}
                      heightClass="h-28"
                    />
                    <div className="p-3">
                      <p className="text-[12.5px] font-bold text-[#17252A] line-clamp-1">
                        {work.title}
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-[#ff2442] tabular-nums">
                        ♥ {work.likes} lượt thích
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {tech.reviews.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-[#566E74]">
                    Chưa có đánh giá mới trong tháng này.
                  </p>
                ) : (
                  tech.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
                    >
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-bold text-[#17252A]">
                          {rev.author}
                        </span>
                        <span className="text-[#566E74] tabular-nums">
                          {rev.date}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#ff2442]">★★★★★</p>
                      <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                        {rev.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#eeeeee] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenChatWithTech(tech.id)}
            className="px-4 h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-bold text-[13px] cursor-pointer transition-colors"
          >
            Chat ngay
          </button>
          <button
            type="button"
            onClick={() => {
              const cat = tech.specialty;
              const defaultPkg =
                ALL_SERVICE_OPTIONS.find((o) =>
                  cat === 'nails'
                    ? o.id === 'nail-tip'
                    : cat === 'spa'
                      ? o.id === 'spa-neck'
                      : cat === 'eyelash'
                        ? o.id === 'lash-classic'
                        : o.id === 'mu-party'
                ) ?? ALL_SERVICE_OPTIONS[0];
              onStartBooking(cat, defaultPkg, [], tech.id);
            }}
            className="flex-1 h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer transition-colors"
          >
            Đặt lịch với chuyên viên này
          </button>
        </div>
      </div>
    );
  }

  // C14: Bảng xếp hạng KTV
  if (screenId === 'C14') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Bảng xếp hạng KTV" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <KtvRankingSection
            showSearch
            onViewProfile={(techId) => {
              onSelectTech(techId);
              onNavigate('C09');
            }}
            onBookTech={(tech) => {
              const opt =
                ALL_SERVICE_OPTIONS.find((o) =>
                  tech.specialty === 'nails'
                    ? o.id === 'nail-tip'
                    : tech.specialty === 'spa'
                      ? o.id === 'spa-neck'
                      : tech.specialty === 'eyelash'
                        ? o.id === 'lash-classic'
                        : o.id === 'mu-party'
                ) ?? ALL_SERVICE_OPTIONS[0];
              onStartBooking(tech.specialty, opt, [], tech.id);
            }}
          />
        </div>
      </div>
    );
  }

  // C18, C19, C20, C21: Modern Category Service Configurator (No annoying horizontal swipe, prominent multi-tab combine)
  if (
    screenId === 'C18' ||
    screenId === 'C19' ||
    screenId === 'C20' ||
    screenId === 'C21'
  ) {
    const catKey: CategoryKey =
      screenId === 'C18'
        ? 'nails'
        : screenId === 'C19'
          ? 'makeup'
          : screenId === 'C20'
            ? 'spa'
            : 'eyelash';

    const config =
      SERVICE_CATEGORIES.find((c) => c.key === catKey) ?? SERVICE_CATEGORIES[0];
    const currentTab = config.tabs.some((t) => t.id === serviceSubTab)
      ? serviceSubTab
      : config.tabs[0].id;
    const groups = config.groups[currentTab] ?? [];

    const mainKeyFor = (tabId: string) => `${catKey}:${tabId}`;

    // Resolve main package selected per tab (default first tab picks selectedProduct if in tab, else first item; or null if explicitly toggled off)
    const getTabMainSelection = (tabId: string): ServiceOption | null => {
      const k = mainKeyFor(tabId);
      if (Object.prototype.hasOwnProperty.call(selectedMainByTab, k)) {
        return selectedMainByTab[k] ?? null;
      }
      const tabReqGroup = (config.groups[tabId] ?? []).find((g) => g.required);
      if (!tabReqGroup) return null;
      const fromProp = tabReqGroup.items.find((i) => i.id === selectedProduct.id);
      if (fromProp) return fromProp;
      return tabId === config.tabs[0].id ? tabReqGroup.items[0] ?? null : null;
    };

    const getTabAddonCount = (tabId: string): number => {
      const tabAddonIds = new Set(
        (config.groups[tabId] ?? [])
          .filter((g) => !g.required)
          .flatMap((g) => g.items.map((i) => i.id))
      );
      return selectedAddons.filter((a) => tabAddonIds.has(a.id)).length;
    };

    const activeTabMainPkg = getTabMainSelection(currentTab);

    // Combine selected main packages across ALL tabs of this category + selected add-ons
    const combinedMainPackages = config.tabs
      .map((t) => ({ tab: t, pkg: getTabMainSelection(t.id) }))
      .filter((x): x is { tab: { id: string; label: string }; pkg: ServiceOption } => Boolean(x.pkg));

    const categoryItemIds = new Set(
      Object.values(config.groups)
        .flat()
        .flatMap((g) => g.items.map((i) => i.id))
    );
    const activeCategoryAddons = selectedAddons.filter((a) => categoryItemIds.has(a.id));

    const totalMinutes =
      combinedMainPackages.reduce((s, x) => s + x.pkg.durationMin, 0) +
      activeCategoryAddons.reduce((s, a) => s + a.durationMin, 0);
    const totalPrice =
      combinedMainPackages.reduce((s, x) => s + x.pkg.price, 0) +
      activeCategoryAddons.reduce((s, a) => s + a.price, 0);
    const totalPickedCount = combinedMainPackages.length + activeCategoryAddons.length;

    // Step 1 only lists main packages; add-ons are offered in a sheet after "Tiếp tục"
    const visibleGroups = groups.filter((g) => g.required);
    const addonGroups = combinedMainPackages.flatMap((x) =>
      (config.groups[x.tab.id] ?? []).filter((g) => !g.required)
    );
    const proceedToBooking = (withAddons: boolean) => {
      const primaryPkg = combinedMainPackages[0]?.pkg;
      if (!primaryPkg) return;
      const extraMain = combinedMainPackages.slice(1).map((x) => x.pkg);
      const addons = withAddons
        ? activeCategoryAddons.filter((a) => a.id !== primaryPkg.id)
        : [];
      setShowAddonSheet(false);
      onStartBooking(catKey, primaryPkg, [...extraMain, ...addons]);
    };

    const toggleTabMainPkg = (tabId: string, item: ServiceOption) => {
      const enriched: ServiceOption = {
        ...item,
        imageUrl: item.imageUrl ?? config.coverImageUrl,
      };
      const current = getTabMainSelection(tabId);
      const isAlready = current?.id === item.id;
      setSelectedMainByTab((prev) => ({
        ...prev,
        [mainKeyFor(tabId)]: isAlready ? null : enriched,
      }));
      if (!isAlready) {
        onSelectProduct(enriched);
      }
    };

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9] overflow-x-hidden">
        <MobilePageHeader
          title={config.name}
          onBack={onBack}
          rightSlot={
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => onOpenPopup('P07')}
              aria-label="Cam kết dịch vụ"
              className="w-9 h-9 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ShieldCheck className="w-4.5 h-4.5" />
            </motion.button>
          }
        />

        {/* Scannable Modern Bento Grid + Add-on Cards (Zero horizontal swipe friction) */}
        <BookingStepBar step={1} title="Chọn gói dịch vụ" hint="Chạm chọn 1 chạm · Không cần vuốt" />

        <div className="flex-1 overflow-y-auto">
        {/* Hero Heading + Tabs */}
        <div className="bg-white px-4 pt-3 pb-3 border-b border-[#E3F1F0] space-y-3">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#17252A] tracking-tight leading-snug">
              Chọn gói dành riêng cho bạn
            </h2>
            <p className="text-[11.5px] text-[#566E74] mt-0.5">
              Xem toàn bộ gói trực quan, chọn &amp; kết hợp nhiều nhóm trong 1 lịch hẹn.
            </p>
          </div>

          {/* PROMINENT MULTI-COMBINE TAB BAR (Directly upgrades the highlighted area) */}
          <div className="p-2 rounded-2xl bg-[#E3F6F5] border-2 border-[#B3E7E4] shadow-inner">
            <div
              className={`grid gap-2 ${
                config.tabs.length >= 3 ? 'grid-cols-3' : 'grid-cols-2'
              }`}
            >
              {config.tabs.map((tab) => {
                const active = currentTab === tab.id;
                const tabMain = getTabMainSelection(tab.id);
                const tabAddons = getTabAddonCount(tab.id);
                const tabCount = (tabMain ? 1 : 0) + tabAddons;

                return (
                  <motion.button
                    key={tab.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setServiceSubTab(tab.id);
                    }}
                    className={`relative py-3 px-3 rounded-xl flex items-center justify-between gap-2 cursor-pointer transition-all min-w-0 ${
                      active
                        ? 'text-white shadow-[0_6px_16px_-4px_rgba(34,213,202,0.55)]'
                        : 'bg-white text-[#16ada8] border border-[#1bd7d2]/65 hover:border-[#1bd7d2] hover:bg-[#effbfb]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`service-tab-bg-${catKey}`}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#1bd7d2]"
                      />
                    )}
                    <span className="relative z-10 text-[12.5px] font-extrabold truncate">
                      {tab.label}
                    </span>
                    {tabCount > 0 ? (
                      <span
                        className={`relative z-10 px-2 py-0.5 rounded-lg text-[10px] font-extrabold tabular-nums shrink-0 whitespace-nowrap ${
                          active
                            ? 'bg-white/25 text-white'
                            : 'bg-[#1bd7d2] text-white'
                        }`}
                      >
                        ✓ {tabCount}
                      </span>
                    ) : (
                      <span
                        className={`relative z-10 px-2 py-0.5 rounded-lg text-[9.5px] font-bold shrink-0 whitespace-nowrap ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#effbfb] text-[#16ada8]'
                        }`}
                      >
                        + Gộp
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Interactive Multi-Tab Combine Callout Strip */}
          <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#effbfb] via-white to-[#EFFBFB] border border-[#1bd7d2]/35 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-[#1bd7d2] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <p className="text-[11px] font-bold text-[#17252A] leading-tight truncate">
                {combinedMainPackages.length > 1
                  ? `Đang gộp ${combinedMainPackages.map((x) => x.tab.label).join(' + ')} (chung 1 lịch)`
                  : 'Chạm tab bên trên để kết hợp nhiều nhóm dịch vụ cùng lúc'}
              </p>
            </div>
            {config.tabs.length > 1 && combinedMainPackages.length <= 1 && (
              <button
                type="button"
                onClick={() => {
                  const otherTab = config.tabs.find((t) => t.id !== currentTab) ?? config.tabs[0];
                  setServiceSubTab(otherTab.id);
                }}
                className="px-2 py-1 rounded-xl bg-white border border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[10.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                + {config.tabs.find((t) => t.id !== currentTab)?.label}
              </button>
            )}
          </div>
        </div>

<div className="p-4 space-y-4">
          {visibleGroups.map((grp, gIdx) => {
            const isMainGrid = Boolean(grp.required);
            return (
              <section key={grp.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <Layers className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                    <h3 className="text-[13px] font-extrabold text-[#17252A] truncate">
                      {grp.title}
                    </h3>
                  </div>
                  <span
                    className={`text-[10.5px] font-bold px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0 ${
                      isMainGrid
                        ? 'bg-[#EFFBFB] text-[#16ada8]'
                        : 'bg-[#fff1f3] text-[#ff2442]'
                    }`}
                  >
                    {isMainGrid ? 'Chọn 1 gói' : 'Chọn nhiều'}
                  </span>
                </div>

                {isMainGrid ? (
                  <div className="grid grid-cols-2 gap-3">
                    {grp.items.map((item, idx) => {
                      const isSelected = activeTabMainPkg?.id === item.id;
                      const thumbUrl = item.imageUrl ?? config.coverImageUrl;

                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.22, delay: idx * 0.04 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => toggleTabMainPkg(currentTab, item)}
                          className={`group relative rounded-2xl overflow-hidden border-2 flex flex-col cursor-pointer transition-all ${
                            isSelected
                              ? 'border-[#16ADA8] bg-[#EFFBFB] shadow-[0_10px_24px_-10px_rgba(22,173,168,0.45)]'
                              : 'border-[#eeeeee] bg-white hover:border-[#16ADA8]/55'
                          }`}
                        >
                          {/* Top Photo with Duration + Popularity Badge + Check Circle */}
                          <div className="relative h-24 w-full bg-[#E8F6F5] overflow-hidden shrink-0">
                            {thumbUrl && (
                              <img
                                src={thumbUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                              />
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#102E32]/65 via-transparent to-black/15" />

                            {item.tag && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#ff2442] text-white text-[9.5px] font-extrabold shadow-xs whitespace-nowrap">
                                {item.tag}
                              </span>
                            )}

                            <span
                              aria-hidden="true"
                              className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all shadow-xs ${
                                isSelected
                                  ? 'bg-[#16ADA8] text-white ring-2 ring-white scale-105'
                                  : 'bg-white/85 border border-[#eeeeee] text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </span>

                            <span className="absolute bottom-1.5 left-2 px-2 py-0.5 rounded-md bg-white/92 backdrop-blur-xs text-[#17252A] text-[10px] font-bold flex items-center gap-1 tabular-nums">
                              <Clock className="w-2.5 h-2.5 text-[#16ADA8]" />
                              {item.durationMin}p
                            </span>
                          </div>

                          {/* Card Content */}
                          <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-extrabold text-[#17252A] leading-snug line-clamp-2">
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-[10.5px] text-[#566E74] line-clamp-1">
                                {item.specLabel}
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#E6F4F3]">
                              <span className="text-[13.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap">
                                {formatVnd(item.price)}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectProduct({
                                    ...item,
                                    imageUrl: thumbUrl,
                                  });
                                  onNavigate('C23');
                                }}
                                aria-label="Xem chi tiết gói"
                                className="w-7 h-7 rounded-[20px] bg-white border border-[#1bd7d2]/70 hover:bg-[#effbfb] text-[#16ada8] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {grp.items.map((item, idx) => {
                      const isSelected = selectedAddons.some((a) => a.id === item.id);
                      const thumbUrl = item.imageUrl ?? config.coverImageUrl;

                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: (gIdx + idx) * 0.03 }}
                          onClick={() =>
                            onToggleAddon({
                              ...item,
                              imageUrl: thumbUrl,
                            })
                          }
                          className={`p-3 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? 'border-[#16ADA8] bg-[#EFFBFB] shadow-xs'
                              : 'border-[#eeeeee] bg-white hover:border-[#16ADA8]/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {thumbUrl && (
                              <img
                                src={thumbUrl}
                                alt={item.name}
                                referrerPolicy="no-referrer"
                                className="w-11 h-11 rounded-xl object-cover border border-[#eeeeee] shrink-0"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[12.5px] font-extrabold text-[#17252A] leading-snug truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#566E74] truncate mt-0.5">
                                +{item.durationMin} phút · {item.specLabel}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right">
                              <p className="text-[12.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap">
                                +{formatVnd(item.price)}
                              </p>
                              <span
                                className={`inline-block mt-0.5 px-2 py-0.5 rounded-lg text-[10px] font-extrabold whitespace-nowrap ${
                                  isSelected
                                    ? 'bg-[#16ADA8] text-white'
                                    : 'bg-[#EFFBFB] text-[#16ada8]'
                                }`}
                              >
                                {isSelected ? '✓ Đã thêm' : '+ Thêm'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProduct({
                                  ...item,
                                  imageUrl: thumbUrl,
                                });
                                onNavigate('C23');
                              }}
                              aria-label="Xem chi tiết dịch vụ thêm"
                              className="w-7 h-7 rounded-[20px] bg-white border border-[#1bd7d2]/70 hover:bg-[#effbfb] text-[#16ada8] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                            >
                              <Info className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
        </div>
        <footer className="bg-white border-t border-[#eeeeee] shadow-[0_-8px_24px_-12px_rgba(23,37,42,0.12)] shrink-0">
          {totalPickedCount > 0 && (
            <div className="px-4 pt-2 pb-1 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#F0F8F7]">
              {combinedMainPackages.map(({ tab, pkg }) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => toggleTabMainPkg(tab.id, pkg)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-[#1bd7d2]/70 text-[10.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {tab.label}: {pkg.name}
                  </span>
                  <X className="w-3 h-3 text-[#16ada8]" />
                </button>
              ))}
              {activeCategoryAddons.map((ad) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => onToggleAddon(ad)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-white border border-[#1bd7d2]/70 text-[10.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>+{ad.name}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}

          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#566E74] tabular-nums truncate">
                Tạm tính · {totalPickedCount} mục · {totalMinutes} phút
              </p>
              <p className="text-[18px] font-extrabold text-[#16ada8] tabular-nums leading-tight">
                {formatVnd(totalPrice)}
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                if (combinedMainPackages.length === 0) return;
                if (addonGroups.length > 0) setShowAddonSheet(true);
                else proceedToBooking(false);
              }}
              disabled={combinedMainPackages.length === 0}
              className="px-6 disabled:bg-[#D5E6E5] disabled:cursor-not-allowed shrink-0 flex items-center gap-2 whitespace-nowrap h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
            >
              <span>Tiếp tục</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </footer>

        {/* Add-on popup: shown after the main package is chosen */}
        <AnimatePresence>
          {showAddonSheet && (
            <motion.div
              className="absolute inset-0 z-40 flex items-end bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddonSheet(false)}
            >
              <motion.div
                className="w-full max-h-[80%] flex flex-col rounded-t-[24px] bg-white"
                initial={{ y: 80 }}
                animate={{ y: 0 }}
                exit={{ y: 80 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-extrabold text-[#17252A]">
                      Thêm dịch vụ đi kèm?
                    </h3>
                    <p className="text-[12px] text-[#566E74] mt-0.5">
                      Chọn thêm hoặc bỏ qua để tiếp tục đặt lịch.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddonSheet(false)}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-[20px] border border-[#eeeeee] flex items-center justify-center text-[#566E74] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 pb-2 space-y-4">
                  {addonGroups.map((grp) => (
                    <section key={grp.id} className="space-y-2">
                      <h4 className="text-[12.5px] font-extrabold text-[#17252A]">
                        {grp.title}
                      </h4>
                      {grp.items.map((item) => {
                        const isSelected = selectedAddons.some((a) => a.id === item.id);
                        const thumbUrl = item.imageUrl ?? config.coverImageUrl;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onToggleAddon({ ...item, imageUrl: thumbUrl })}
                            className={`w-full p-3 rounded-2xl border-2 flex items-center justify-between gap-3 text-left cursor-pointer transition-all ${
                              isSelected
                                ? 'border-[#16ADA8] bg-[#EFFBFB]'
                                : 'border-[#eeeeee] bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              {thumbUrl && (
                                <img
                                  src={thumbUrl}
                                  alt={item.name}
                                  referrerPolicy="no-referrer"
                                  className="w-11 h-11 rounded-xl object-cover shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-[12.5px] font-extrabold text-[#17252A] truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-[#566E74] truncate mt-0.5">
                                  +{item.durationMin} phút · {item.specLabel}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[12.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap">
                                +{formatVnd(item.price)}
                              </p>
                              <span
                                className={`inline-block mt-0.5 px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                                  isSelected
                                    ? 'bg-[#16ADA8] text-white'
                                    : 'bg-[#EFFBFB] text-[#16ada8]'
                                }`}
                              >
                                {isSelected ? '✓ Đã thêm' : '+ Thêm'}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </section>
                  ))}
                </div>

                <div className="p-4 flex flex-col gap-2 border-t border-[#eeeeee]">
                  <button
                    type="button"
                    onClick={() => proceedToBooking(false)}
                    className="w-full h-12 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] font-extrabold text-[15px] cursor-pointer hover:bg-[#effbfb] transition-colors"
                  >
                    Bỏ qua &amp; tiếp tục
                  </button>
                  <button
                    type="button"
                    onClick={() => proceedToBooking(true)}
                    disabled={activeCategoryAddons.length === 0}
                    className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] disabled:bg-[#D5E6E5] disabled:cursor-not-allowed text-white font-extrabold text-[15px] cursor-pointer transition-colors"
                  >
                    Thêm dịch vụ &amp; tiếp tục
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // C22: Danh sách gói dịch vụ
  if (screenId === 'C22') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Tất cả gói dịch vụ" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {ALL_SERVICE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSelectProduct(opt);
                onNavigate('C23');
              }}
              className="w-full p-3 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#16ADA8]"
            >
              <div className="flex items-center gap-3 min-w-0">
                {opt.imageUrl && (
                  <img
                    src={opt.imageUrl}
                    alt={opt.name}
                    referrerPolicy="no-referrer"
                    className="w-13 h-13 rounded-xl object-cover border border-[#eeeeee] shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold text-[#17252A] truncate">
                    {opt.name}
                  </p>
                  <p className="text-[11.5px] text-[#566E74] truncate">
                    {opt.specLabel} · {opt.durationMin} phút
                  </p>
                </div>
              </div>
              <span className="text-[13.5px] font-extrabold text-[#ff2442] tabular-nums shrink-0">
                {formatVnd(opt.price)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // C23: Chi tiết gói
  if (screenId === 'C23') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Chi tiết gói" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <ServiceArtworkCard
            palette="duo"
            label={selectedProduct.name}
            imageUrl={selectedProduct.imageUrl ?? ALL_SERVICE_OPTIONS[0].imageUrl}
            heightClass="h-48"
          />

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[17px] font-extrabold text-[#17252A] leading-snug">
                {selectedProduct.name}
              </h2>
              <span className="text-[18px] font-extrabold text-[#ff2442] tabular-nums shrink-0">
                {formatVnd(selectedProduct.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenPopup('P08')}
              className="w-full px-4 py-3 rounded-xl bg-white border border-[#1bd7d2]/70 hover:bg-[#effbfb] flex items-center justify-between text-[12.5px] cursor-pointer transition-colors"
            >
              <span className="font-semibold text-[#16ada8] truncate">
                Liệu trình: {selectedProduct.specLabel}
              </span>
              <ChevronRight className="w-4 h-4 text-[#1bd7d2] shrink-0" />
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenPopup('P07')}
                className="py-2 px-3 rounded-xl bg-white border border-[#1bd7d2]/70 hover:bg-[#effbfb] flex items-center gap-2 text-[11.5px] font-bold text-[#16ada8] cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Xác thực danh tính</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenPopup('P07')}
                className="py-2 px-3 rounded-xl bg-white border border-[#1bd7d2]/70 hover:bg-[#effbfb] flex items-center gap-2 text-[11.5px] font-bold text-[#16ada8] cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Chứng nhận tay nghề</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2">
            <h3 className="text-[14px] font-extrabold text-[#17252A]">
              Mô tả dịch vụ
            </h3>
            <p className="text-[13px] text-[#566E74] leading-relaxed">
              {selectedProduct.desc}
            </p>
            <button
              type="button"
              onClick={() => onOpenPopup('P11')}
              className="text-[12px] font-bold text-[#16ada8] hover:underline cursor-pointer"
            >
              Xem tiêu chuẩn dụng cụ &amp; vệ sinh ›
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('C24')}
            className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between cursor-pointer"
          >
            <div>
              <p className="text-[14px] font-extrabold text-[#17252A] text-left">
                Đánh giá từ khách hàng
              </p>
              <p className="text-[12px] text-[#ff2442] font-bold mt-0.5">
                ★ 4.9/5 · 128 nhận xét thực tế
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[#566E74]" />
          </button>
        </div>

        <footer className="bg-white border-t border-[#eeeeee] px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[18px] font-extrabold text-[#ff2442] tabular-nums">
            {formatVnd(selectedProduct.price)}
          </span>
          <button
            type="button"
            onClick={() => {
              const inferredCat: CategoryKey = selectedProduct.id.startsWith('lash-')
                ? 'eyelash'
                : selectedProduct.id.startsWith('mu-')
                  ? 'makeup'
                  : selectedProduct.id.startsWith('spa-')
                    ? 'spa'
                    : 'nails';
              onStartBooking(inferredCat, selectedProduct, selectedAddons);
            }}
            className="px-6 h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer transition-colors"
          >
            Đặt lịch ngay
          </button>
        </footer>
      </div>
    );
  }

  // C24: Đánh giá dịch vụ
  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader title="Đánh giá từ khách hàng" onBack={onBack} />
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {TECHNICIANS.flatMap((t) => t.reviews).map((rev) => (
          <div
            key={rev.id}
            className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
          >
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-extrabold text-[#17252A]">{rev.author}</span>
              <span className="text-[#566E74] tabular-nums">{rev.date}</span>
            </div>
            <p className="text-[12px] text-[#ff2442]">★★★★★</p>
            <p className="text-[13px] text-[#566E74] leading-relaxed">
              {rev.comment}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
