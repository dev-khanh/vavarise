import React, { useState } from 'react';
import { LocationFill as MapPin } from '../VavaArt';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Banknote,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  MessageCircle,
  Phone,
  PhoneOff,
  QrCode,
  Shield,
  ShieldCheck,
  Star,
  Ticket,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  BOOKING_MONTHS,
  formatVnd,
  TECHNICIANS,
  TIME_PERIODS,
  TODAY_FULL,
  VAVA_PRODUCT_PHOTOS,
} from '../../../data/appMockData';
import {
  AddressItem,
  BookingDraft,
  CouponItem,
  OrderItem,
  PopupId,
  ScreenId,
} from '../../../types/app';
import { BookingStepBar, MobilePageHeader, TechAvatar } from '../VavaArt';
import { getOrderDurationMinutes } from '../../../utils/orderTimelineRules';

interface BookingOrderScreensProps {
  screenId:
    | 'C25'
    | 'C26'
    | 'C27'
    | 'C28'
    | 'C29'
    | 'C31'
    | 'C32'
    | 'C33'
    | 'C34';
  bookingDraft: BookingDraft;
  onUpdateDraft: (patch: Partial<BookingDraft>) => void;
  addresses: AddressItem[];
  coupons: CouponItem[];
  walletBalance: number;
  orders: OrderItem[];
  activeOrderId: string;
  onSelectOrder: (orderId: string) => void;
  reschedulingOrderId?: string | null;
  onStartReschedule?: (orderId: string) => void;
  onConfirmReschedule?: (orderId: string, newDate: string, newTime: string) => void;
  onCompletePayment: (
    channel: 'wallet' | 'full' | 'deposit' | 'cash',
    depositAmount: number,
    grandTotal: number
  ) => void;
  onSubmitOrderReview: (orderId: string, rating: number, comment: string) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onOpenPopup: (popup: PopupId, orderForAction?: OrderItem) => void;
  onOpenChatWithTech: (techId: string) => void;
  onToast: (msg: string) => void;
}

export const BookingOrderScreens: React.FC<BookingOrderScreensProps> = ({
  screenId,
  bookingDraft,
  onUpdateDraft,
  addresses,
  coupons,
  walletBalance,
  orders,
  activeOrderId,
  onSelectOrder,
  reschedulingOrderId,
  onStartReschedule,
  onConfirmReschedule,
  onCompletePayment,
  onSubmitOrderReview,
  onNavigate,
  onBack,
  onOpenPopup,
  onOpenChatWithTech,
  onToast,
}) => {
  const [orderFilter, setOrderFilter] = useState<
    'all' | 'pending' | 'active' | 'review' | 'done' | 'cancelled'
  >('all');
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [anonymousReview, setAnonymousReview] = useState(false);
  const [showOrderTermsPopup, setShowOrderTermsPopup] = useState(false);
  const [weekPage, setWeekPage] = useState(0);

  const selectedTech =
    TECHNICIANS.find((t) => t.id === bookingDraft.techId) ?? TECHNICIANS[0];
  const activeMonthIndex = Math.min(
    Math.max(0, bookingDraft.selectedMonthIndex ?? 0),
    BOOKING_MONTHS.length - 1
  );
  const activeMonth = BOOKING_MONTHS[activeMonthIndex] ?? BOOKING_MONTHS[0];
  const safeDateIndex = Math.min(
    Math.max(0, bookingDraft.selectedDateIndex),
    activeMonth.days.length - 1
  );
  const selectedDay = activeMonth.days[safeDateIndex] ?? activeMonth.days[0];
  const selectedAddr =
    addresses.find((a) => a.id === bookingDraft.addressId) ?? addresses[0];
  const selectedCoupon =
    coupons.find((c) => c.id === bookingDraft.couponId) ?? null;

  const packageSubtotal =
    bookingDraft.selectedPackage.price +
    bookingDraft.selectedAddons.reduce((s, a) => s + a.price, 0);
  const isPeakSlot = (time: string) => {
    const hour = parseInt(time.split(':')[0] ?? '12', 10);
    return hour >= 18 || hour < 6;
  };
  const peakSurcharge = isPeakSlot(bookingDraft.selectedTime)
    ? Math.round(packageSubtotal * 0.1)
    : 0;
  const travelFee = bookingDraft.travelMethod === 'taxi' ? 24000 : 12000;
  const isCouponEligible = selectedCoupon
    ? packageSubtotal >= selectedCoupon.minOrder
    : false;
  const discountAmount =
    selectedCoupon && isCouponEligible ? selectedCoupon.discountAmount : 0;
  const grandTotal = Math.max(
    0,
    packageSubtotal + peakSurcharge - discountAmount + travelFee
  );
  const depositAmount = Math.min(100000, grandTotal);
  // Only same-day bookings may pay cash; any other day must pay by transfer (SePay).
  const cashDisabled = selectedDay.full !== TODAY_FULL;
  const payChannel: 'full' | 'deposit' | 'cash' =
    bookingDraft.paymentChannel === 'full' ||
    (bookingDraft.paymentChannel === 'cash' && !cashDisabled)
      ? bookingDraft.paymentChannel
      : 'deposit';
  // Amount charged now: full transfer = total, deposit = part, cash = pay after service
  const payNow =
    payChannel === 'full' ? grandTotal : payChannel === 'cash' ? 0 : depositAmount;

  const activeOrder =
    orders.find((o) => o.id === activeOrderId) ?? orders[0] ?? null;

  // C26: Chọn thời gian dịch vụ
  if (screenId === 'C26') {
    const activePeriod =
      TIME_PERIODS.find((p) => p.id === bookingDraft.selectedPeriod) ??
      TIME_PERIODS[2];
    const selectedItems = [
      bookingDraft.selectedPackage,
      ...bookingDraft.selectedAddons,
    ];
    const totalDurationMin = selectedItems.reduce(
      (sum, item) => sum + item.durationMin,
      0
    );

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Chọn thời gian dịch vụ" onBack={onBack} />
        <BookingStepBar step={2} title="Chọn thời gian" />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Địa chỉ phục vụ */}
          <div className="px-4 py-3 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3 shadow-[0_6px_16px_-12px_rgba(23,37,42,0.14)]">
            <div className="flex items-center gap-3 min-w-0">
              <MapPin className="w-4.5 h-4.5 text-[#16ADA8] shrink-0" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#17252A]">
                  Địa chỉ phục vụ
                </p>
                <p className="text-[11.5px] text-[#566E74] truncate">
                  {selectedAddr.detail || selectedAddr.label}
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
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-4">
          {/* Month & Week/Date Picker */}
          {(() => {
            const totalDays = activeMonth.days.length;
            const maxWeekPage = Math.max(0, Math.ceil(totalDays / 7) - 1);
            const safeWeekPage = Math.min(weekPage, maxWeekPage);
            const rawStart = safeWeekPage * 7;
            const windowStart =
              rawStart + 7 > totalDays ? Math.max(0, totalDays - 7) : rawStart;
            const visibleDays = activeMonth.days.slice(
              windowStart,
              windowStart + 7
            );
            const canGoPrev = safeWeekPage > 0 || activeMonthIndex > 0;
            const canGoNext =
              safeWeekPage < maxWeekPage ||
              activeMonthIndex < BOOKING_MONTHS.length - 1;

            const handlePrevWeek = () => {
              if (safeWeekPage > 0) {
                const nextPage = safeWeekPage - 1;
                setWeekPage(nextPage);
                onUpdateDraft({ selectedDateIndex: nextPage * 7 });
              } else if (activeMonthIndex > 0) {
                const prevMonthIdx = activeMonthIndex - 1;
                const prevMonth = BOOKING_MONTHS[prevMonthIdx];
                const prevLastPage = Math.max(
                  0,
                  Math.ceil(prevMonth.days.length / 7) - 1
                );
                setWeekPage(prevLastPage);
                onUpdateDraft({
                  selectedMonthIndex: prevMonthIdx,
                  selectedDateIndex: prevLastPage * 7,
                });
              }
            };

            const handleNextWeek = () => {
              if (safeWeekPage < maxWeekPage) {
                const nextPage = safeWeekPage + 1;
                setWeekPage(nextPage);
                onUpdateDraft({
                  selectedDateIndex: Math.min(
                    nextPage * 7,
                    totalDays - 1
                  ),
                });
              } else if (activeMonthIndex < BOOKING_MONTHS.length - 1) {
                setWeekPage(0);
                onUpdateDraft({
                  selectedMonthIndex: activeMonthIndex + 1,
                  selectedDateIndex: 0,
                });
              }
            };

            return (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label="Tuần trước"
                    onClick={handlePrevWeek}
                    disabled={!canGoPrev}
                    className={`w-7 h-7 rounded-[20px] border flex items-center justify-center transition-colors ${
                      !canGoPrev
                        ? 'border-[#EEEEEE] text-[#999999]/50 cursor-not-allowed'
                        : 'border-[#EEEEEE] bg-[#F5F5F5] text-[#999999] hover:bg-[#EEEEEE] cursor-pointer'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-2 min-w-0">
                    <p className="text-[13px] font-extrabold text-[#333333] whitespace-nowrap">
                      {activeMonth.label}
                    </p>
                    <span className="px-2 py-0.5 rounded-full bg-[#EEEEEE] text-[10.5px] font-bold text-[#333333] tabular-nums whitespace-nowrap">
                      {visibleDays[0]?.dayNum}–
                      {visibleDays[visibleDays.length - 1]?.dayNum}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Tuần sau"
                    onClick={handleNextWeek}
                    disabled={!canGoNext}
                    className={`w-7 h-7 rounded-[20px] border flex items-center justify-center transition-colors ${
                      !canGoNext
                        ? 'border-[#EEEEEE] text-[#999999]/50 cursor-not-allowed'
                        : 'border-[#EEEEEE] bg-[#F5F5F5] text-[#999999] hover:bg-[#EEEEEE] cursor-pointer'
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {BOOKING_MONTHS.map((m, mIdx) => {
                    const isCurrentMonth = mIdx === activeMonthIndex;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setWeekPage(0);
                          onUpdateDraft({
                            selectedMonthIndex: mIdx,
                            selectedDateIndex: 0,
                          });
                        }}
                        className={`py-2 px-2 rounded-xl text-[11.5px] font-bold whitespace-nowrap cursor-pointer transition-colors ${
                          isCurrentMonth
                            ? 'bg-[#333333] text-white shadow-2xs'
                            : 'bg-[#F5F5F5] text-[#999999] border border-[#EEEEEE] hover:bg-[#EEEEEE]'
                        }`}
                      >
                        {m.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {visibleDays.map((d, offset) => {
                    const realIdx = windowStart + offset;
                    const active = safeDateIndex === realIdx;
                    return (
                      <button
                        key={`${activeMonth.id}-${d.dayNum}`}
                        type="button"
                        onClick={() =>
                          onUpdateDraft({ selectedDateIndex: realIdx })
                        }
                        className={`py-2 rounded-xl flex flex-col items-center min-w-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#333333] text-white shadow-sm'
                            : 'bg-[#F5F5F5] border border-[#EEEEEE] text-[#999999] hover:bg-[#EEEEEE]'
                        }`}
                      >
                        <span className="text-[11px] font-semibold opacity-85">
                          {d.label}
                        </span>
                        <span className="text-[16px] font-extrabold tabular-nums">
                          {d.dayNum}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-1 w-1.5 h-1.5 rounded-full ${
                            active ? 'bg-white' : 'bg-[#1BD7D2]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#999999]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1BD7D2]" />
                  <span>Còn giờ trống</span>
                </div>
              </div>
            );
          })()}

          {/* Time Period + Slot Grid + Peak Hour Surcharge */}
          <div className="space-y-3">
            <div className="grid grid-cols-4 gap-2">
              {TIME_PERIODS.map((p) => {
                const active = bookingDraft.selectedPeriod === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      onUpdateDraft({
                        selectedPeriod: p.id,
                        selectedTime: p.slots[0],
                      })
                    }
                    className={`py-2 px-1 rounded-xl text-center cursor-pointer border transition-colors ${
                      active
                        ? 'border-[#1BD7D2] bg-[#1BD7D2] text-white shadow-2xs'
                        : 'border-[#EEEEEE] bg-[#F5F5F5] text-[#999999] hover:bg-[#EEEEEE]'
                    }`}
                  >
                    <p className="text-[12px] font-extrabold">{p.label}</p>
                    <p className="text-[9.5px] font-mono tabular-nums mt-0.5">
                      {p.range}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {activePeriod.slots.map((slot) => {
                const active = bookingDraft.selectedTime === slot;
                const peak = isPeakSlot(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onUpdateDraft({ selectedTime: slot })}
                    className={`min-h-[48px] py-2 rounded-xl border flex flex-col items-center justify-center tabular-nums cursor-pointer transition-all ${
                      active
                        ? 'border-[#1BD7D2] bg-[#1BD7D2] text-white shadow-sm'
                        : 'border-[#EEEEEE] bg-[#F5F5F5] text-[#999999] hover:bg-[#EEEEEE]'
                    }`}
                  >
                    <span className="text-[13.5px] font-bold leading-tight">
                      {slot}
                    </span>
                    {peak && (
                      <span
                        className={`text-[10px] font-extrabold leading-tight mt-0.5 ${
                          active ? 'text-white/95' : 'text-[#B45309]'
                        }`}
                      >
                        +10%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-[#6B8288] pt-0.5 leading-tight">
              *Giá dịch vụ có thể thay đổi theo ngày lễ hoặc khung giờ đã chọn
            </p>

            {/* Peak Hour Surcharge Banner */}
            <div className="px-3 py-3 rounded-xl bg-[#FFF1F3] border border-[#FFD0D7] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <Flame className="w-4 h-4 text-[#FF2442] fill-[#FF2442] shrink-0" />
                <span className="text-[12px] font-bold text-[#FF2442] whitespace-nowrap">
                  Phụ phí giờ cao điểm
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-[12.5px] font-extrabold text-[#FF2442]">
                  +10%
                </span>
                <span className="text-[12.5px] font-extrabold text-[#FF2442] text-right whitespace-nowrap">
                  {peakSurcharge > 0 ? `+${formatVnd(peakSurcharge)}` : '--'}
                </span>
              </div>
            </div>
          </div>

          </div>

          {/* DỊCH VỤ ĐÃ CHỌN */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#566E74]">
                DỊCH VỤ ĐÃ CHỌN
              </p>
              <span className="text-[11.5px] font-semibold text-[#566E74] tabular-nums">
                Thời lượng dự kiến {totalDurationMin} phút
              </span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              {selectedItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-white border border-[#eeeeee] px-3 py-2 flex items-center gap-3 shrink-0 shadow-[0_6px_16px_-12px_rgba(23,37,42,0.16)]"
                >
                  <img
                    src={item.imageUrl ?? VAVA_PRODUCT_PHOTOS.nails}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover shrink-0 bg-[#EFFBFB]"
                  />
                  <div className="pr-1">
                    <p className="text-[12.5px] font-bold text-[#17252A] whitespace-nowrap">
                      {item.name}
                    </p>
                    <p className="text-[13px] font-extrabold text-[#17252A] tabular-nums mt-0.5">
                      {formatVnd(item.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="px-4 py-3 bg-white border-t border-[#eeeeee] shrink-0">
          {reschedulingOrderId && onConfirmReschedule ? (
            <button
              type="button"
              onClick={() => {
                onConfirmReschedule(
                  reschedulingOrderId,
                  selectedDay.full,
                  bookingDraft.selectedTime
                );
              }}
              className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
            >
              Xác nhận đổi lịch · {bookingDraft.selectedTime}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('C11')}
              className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
            >
              Bước tiếp theo · {bookingDraft.selectedTime}
            </button>
          )}
        </footer>
      </div>
    );
  }

  const renderOrderTermsPopup = (onConfirm: () => void) => {
    if (!showOrderTermsPopup) return null;

    const summaryRows = [
      {
        icon: CalendarClock,
        label: 'Thời gian',
        value: `${bookingDraft.selectedTime} • ${selectedDay.full}`,
      },
      { icon: User, label: 'Kỹ thuật viên', value: selectedTech.name },
      {
        icon: MapPin,
        label: 'Địa chỉ',
        value: selectedAddr.detail || selectedAddr.label,
      },
      { icon: Phone, label: 'SĐT liên hệ', value: '+84559152153' },
    ];

    const termSections = [
      {
        num: '01',
        title: 'Yêu cầu trao đổi',
        items: [
          'Trước khi dịch vụ bắt đầu, vui lòng trao đổi đầy đủ nhu cầu và mong muốn của bạn với kỹ thuật viên.',
          'Tình trạng sức khỏe: vui lòng báo trước cho kỹ thuật viên về vùng bị thương hoặc vết thương để có phương án dịch vụ phù hợp.',
          'Chuẩn bị không gian: vui lòng chuẩn bị không gian phù hợp cho trải nghiệm dịch vụ.',
          'Phản hồi kịp thời: trong quá trình trải nghiệm dịch vụ, nếu cảm thấy đau hoặc khó chịu, vui lòng chủ động phản hồi.',
          'Tôn trọng lẫn nhau: vui lòng tôn trọng phạm vi dịch vụ, cùng duy trì môi trường chuyên nghiệp.',
        ],
      },
      {
        num: '02',
        title: 'Sản phẩm',
        items: [
          'Sản phẩm nguồn gốc rõ ràng & Tinh dầu hữu cơ',
          'Thành phần thân thiện và an toàn',
          'Dụng cụ được vệ sinh sát khuẩn đạt chuẩn',
        ],
      },
      {
        num: '03',
        title: 'Đội ngũ Kỹ thuật viên',
        items: [
          'Hệ thống tuyển dụng Kỹ thuật viên được đào tạo bài bản',
          'Thẩm định tay nghề & hồ sơ chặt chẽ',
          'Thái độ phục vụ gần gũi, nhiệt tình',
        ],
      },
      {
        num: '04',
        title: 'Quy trình phục vụ',
        items: [
          'Giới thiệu & Chào hỏi tinh tế',
          'Kiểm tra tình trạng và xác nhận gói dịch vụ trước khi thực hiện',
          'Dọn dẹp gọn gàng & hướng dẫn chăm sóc sau dịch vụ',
        ],
      },
    ];

    return (
      <div
        onClick={() => setShowOrderTermsPopup(false)}
        className="absolute inset-0 z-50 bg-[#17252A]/45 backdrop-blur-[2px] flex items-end justify-center"
      >
        <motion.div
          initial={{ y: 48, opacity: 0.75 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 28, stiffness: 360 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-h-[92%] bg-[#f9f9f9] rounded-t-[28px] flex flex-col overflow-hidden shadow-[0_-14px_40px_-10px_rgba(23,37,42,0.3)]"
        >
          {/* Header */}
          <div className="bg-white pt-2 pb-3 px-4 shrink-0">
            <div className="flex justify-center mb-3">
              <span className="w-10 h-1 rounded-full bg-[#EEEEEE]" />
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-[17px] font-extrabold text-[#17252A]">
                  Thông tin đơn hàng
                </h2>
                <p className="text-[12px] text-[#999999] mt-0.5">
                  Kiểm tra chi tiết &amp; điều khoản trước khi thanh toán
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setShowOrderTermsPopup(false)}
                className="w-9 h-9 rounded-[20px] bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE] cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Order summary */}
            <div className="rounded-2xl bg-white overflow-hidden shadow-[0_6px_20px_-12px_rgba(23,37,42,0.18)]">
              <div className="p-4 flex items-center gap-3 border-b border-[#F5F5F5]">
                <img
                  src={bookingDraft.selectedPackage.imageUrl ?? VAVA_PRODUCT_PHOTOS.nails}
                  alt={bookingDraft.selectedPackage.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover bg-[#EFFBFB] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-[#16ADA8]">Gói dịch vụ</p>
                  <p className="text-[14px] font-extrabold text-[#17252A] leading-snug">
                    {bookingDraft.selectedPackage.name}
                  </p>
                  {bookingDraft.selectedAddons.length > 0 && (
                    <p className="text-[11.5px] text-[#999999] mt-0.5 truncate">
                      + {bookingDraft.selectedAddons.map((a) => a.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 space-y-3">
                {summaryRows.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl bg-[#EFFBFB] text-[#16ADA8] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#999999]">{label}</p>
                      <p className="text-[13px] font-bold text-[#17252A] leading-snug tabular-nums">
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-4 py-3 bg-[#F9F9F9] space-y-2 text-[12.5px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#999999]">Tổng tiền</span>
                  <span className="font-extrabold text-[#17252A] tabular-nums">
                    {formatVnd(grandTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#17252A]">
                    {payChannel === 'cash' ? 'Trả tiền mặt sau dịch vụ' : 'Thanh toán ngay'}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#1BD7D2] text-white text-[14px] font-extrabold tabular-nums">
                    {formatVnd(payChannel === 'cash' ? grandTotal : payNow)}
                  </span>
                </div>
              </div>
            </div>

            {/* Important notice */}
            <div className="p-4 rounded-2xl bg-[#FFF1F3] flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#FF2442] text-white flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-[#FF2442]">
                  Về việc đổi lịch &amp; hủy dịch vụ
                </p>
                <p className="text-[12px] text-[#666666] leading-relaxed mt-1">
                  Bạn có thể đổi lịch hoặc hủy dịch vụ, nhưng điều này có thể phát sinh thêm phí, hoặc khiến bạn mất toàn bộ tiền đặt cọc dịch vụ đã thanh toán trước đó.
                </p>
              </div>
            </div>

            {/* Terms accordion */}
            <div className="rounded-2xl bg-white divide-y divide-[#F5F5F5] overflow-hidden shadow-[0_6px_20px_-12px_rgba(23,37,42,0.12)]">
              {termSections.map((sec, i) => (
                <details key={sec.num} open={i === 0} className="group">
                  <summary className="flex items-center justify-between gap-3 px-4 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-[#EFFBFB] text-[#16ADA8] text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        {sec.num}
                      </span>
                      <span className="text-[13.5px] font-extrabold text-[#17252A]">
                        {sec.title}
                      </span>
                    </span>
                    <ChevronDown className="w-4 h-4 text-[#999999] transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="px-4 pb-4 space-y-2">
                    {sec.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-[12px] text-[#666666] leading-relaxed"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#16ADA8] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>

          <footer className="px-4 pt-3 pb-4 bg-white border-t border-[#EEEEEE] shrink-0 space-y-2">
            <button
              type="button"
              onClick={() => {
                setShowOrderTermsPopup(false);
                onConfirm();
              }}
              className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
            >
              {payNow > 0
                ? `Xác nhận & thanh toán · ${formatVnd(payNow)}`
                : 'Xác nhận đặt lịch'}
            </button>
            <p className="text-center text-[11px] text-[#999999]">
              Bằng việc thanh toán, bạn đồng ý với điều khoản dịch vụ của Vavarise.
            </p>
          </footer>
        </motion.div>
      </div>
    );
  };

  // C25: Đặt lịch
  if (screenId === 'C25') {
    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thông tin đặt lịch" onBack={onBack} />
        <BookingStepBar step={4} title="Xác nhận đơn" />

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Top notice banner */}
          <div className="px-4 py-3 rounded-2xl bg-[#fff1f3] border border-[#FFD6BE] text-[12px] font-semibold text-[#C24A08] leading-snug">
            Sau khi đặt và thanh toán, kỹ thuật viên sẽ liên hệ xác nhận trong 5 phút. Bạn vui lòng giữ máy nhé!
          </div>

          {/* Address Card */}
          <button
            type="button"
            onClick={() => onNavigate('C05')}
            className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              <MapPin className="w-4.5 h-4.5 text-[#16ADA8] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[13.5px] font-extrabold text-[#17252A] truncate">
                  {selectedAddr.label}
                </p>
                <p className="text-[12px] text-[#566E74] truncate">
                  {selectedAddr.detail}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#566E74] shrink-0" />
          </button>

          {/* Service Package & Selected Technician */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {bookingDraft.selectedPackage.imageUrl && (
                  <img
                    src={bookingDraft.selectedPackage.imageUrl}
                    alt={bookingDraft.selectedPackage.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-[#eeeeee] shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#16ADA8]">
                    Gói dịch vụ đã chọn
                  </p>
                  <p className="text-[14px] font-extrabold text-[#17252A] mt-0.5 leading-snug">
                    {bookingDraft.selectedPackage.name}
                  </p>
                  {bookingDraft.selectedAddons.length > 0 && (
                    <p className="text-[11.5px] text-[#566E74] mt-0.5">
                      + {bookingDraft.selectedAddons.map((a) => a.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>
              <span className="text-[15px] font-extrabold text-[#ff2442] tabular-nums shrink-0">
                {formatVnd(packageSubtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('C11')}
              className="w-full pt-3 border-t border-[#f9f9f9] flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <TechAvatar
                  initials={selectedTech.initials}
                  imageUrl={selectedTech.avatarUrl}
                  size="sm"
                />
                <div className="text-left">
                  <p className="text-[11px] text-[#566E74]">Kỹ thuật viên</p>
                  <p className="text-[13.5px] font-extrabold text-[#17252A]">
                    {selectedTech.name} · {selectedTech.distanceKm} km
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#566E74]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('C26')}
              className="w-full pt-3 border-t border-[#f9f9f9] flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-start gap-3 min-w-0">
                <Clock className="w-4 h-4 text-[#16ADA8] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#566E74]">Thời gian phục vụ</p>
                  <p className="text-[13.5px] font-extrabold text-[#17252A] tabular-nums">
                    {selectedDay.full} · {bookingDraft.selectedTime}
                  </p>
                  {peakSurcharge > 0 && (
                    <p className="text-[11.5px] font-semibold text-[#B45309] tabular-nums mt-0.5">
                      +{formatVnd(peakSurcharge)} phụ phí giờ cao điểm
                    </p>
                  )}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#566E74] shrink-0" />
            </button>
          </div>

          {/* Coupon (C62) */}
          <div className="rounded-2xl bg-white border border-[#eeeeee]">
            <button
              type="button"
              onClick={() => onNavigate('C62')}
              className="w-full p-4 flex items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-2 text-left">
                <Ticket className="w-4 h-4 text-[#ff2442]" />
                <div>
                  <p className="text-[13px] font-bold text-[#17252A]">
                    Mã ưu đãi
                  </p>
                  <p className="text-[11.5px] text-[#ff2442] font-semibold">
                    {selectedCoupon
                      ? isCouponEligible
                        ? `${selectedCoupon.code} (-${formatVnd(selectedCoupon.discountAmount)})`
                        : `${selectedCoupon.code} · Cần đơn tối thiểu ${formatVnd(selectedCoupon.minOrder)}`
                      : 'Chọn mã ưu đãi hiện có'}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#566E74]" />
            </button>
          </div>

          {/* CHI PHÍ */}
          <div className="space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#7A9095] px-0.5">
              CHI PHÍ
            </p>
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 text-[13px] tabular-nums">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#17252A]">Phụ phí</span>
                <span className="font-extrabold text-[#16ADA8]">
                  {formatVnd(peakSurcharge)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#f9f9f9] flex items-center justify-between">
                <span className="font-semibold text-[#17252A]">Phí di chuyển</span>
                <span className="font-extrabold text-[#16ADA8]">
                  {formatVnd(travelFee)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#f9f9f9] flex items-center justify-between">
                <span className="font-bold text-[#17252A]">Tổng giá gói</span>
                <span className="text-[15px] font-extrabold text-[#16ADA8]">
                  {formatVnd(grandTotal)}
                </span>
              </div>
              <p className="text-[11px] text-[#7A9095] text-right pt-0.5">
                Số tiền cuối cùng do hệ thống tính.
              </p>
            </div>
          </div>

          {/* Note */}
          <div className="space-y-2">
            <label className="block text-[12.5px] font-bold text-[#7A9095] px-0.5">
              Ghi chú đơn hàng
            </label>
            <textarea
              rows={3}
              value={bookingDraft.note}
              onChange={(e) => onUpdateDraft({ note: e.target.value })}
              placeholder="Bạn có thể để lại ghi chú để KTV nắm được thông tin về nhu cầu của bạn."
              className="w-full bg-white rounded-2xl p-4 text-[12.5px] text-[#17252A] outline-none border border-[#eeeeee] focus:border-[#16ADA8]"
            />
          </div>
        </div>

        <footer className="bg-white border-t border-[#eeeeee] px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div>
            <p className="text-[11px] font-semibold text-[#566E74]">
              Tổng cộng
            </p>
            <p className="text-[18px] font-extrabold text-[#ff2442] tabular-nums leading-tight">
              {formatVnd(grandTotal)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('C28')}
            className="px-6 h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            Tiếp tục xác nhận
          </button>
        </footer>
      </div>
    );
  }

  // C27: Xác nhận đặt lịch
  if (screenId === 'C27') {
    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Xác nhận đặt lịch" onBack={onBack} />
        <BookingStepBar step={4} title="Xác nhận đơn" />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 text-[13px]">
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Thời gian phục vụ</span>
              <span className="font-bold text-[#17252A] tabular-nums">
                {selectedDay.full} · {bookingDraft.selectedTime}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Kỹ thuật viên</span>
              <span className="font-bold text-[#16ada8]">
                {selectedTech.name} (★ {selectedTech.rating})
              </span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="text-[#566E74] shrink-0">Địa điểm</span>
              <span className="font-semibold text-[#17252A] text-right">
                {selectedAddr.label}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 text-[13px] tabular-nums">
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Phí dịch vụ</span>
              <span className="font-bold text-[#17252A]">
                {formatVnd(packageSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Phụ phí</span>
              <span className="font-bold text-[#17252A]">
                {formatVnd(peakSurcharge)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Phí di chuyển</span>
              <span className="font-bold text-[#17252A]">
                +{formatVnd(travelFee)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Mã ưu đãi</span>
              <span className="font-bold text-[#16ADA8]">
                -{formatVnd(discountAmount)}
              </span>
            </div>
            <div className="pt-3 border-t border-[#f9f9f9] flex items-center justify-between">
              <span className="font-extrabold text-[#17252A]">
                Tiền cọc giữ lịch
              </span>
              <span className="text-[18px] font-extrabold text-[#ff2442]">
                {formatVnd(depositAmount)}
              </span>
            </div>
            <p className="text-[11.5px] text-[#566E74]">
              Phần còn lại ({formatVnd(Math.max(0, grandTotal - depositAmount))}) thanh toán trực tiếp cho KTV sau khi hoàn thành dịch vụ.
            </p>
          </div>
        </div>

        <footer className="px-4 py-3 bg-white border-t border-[#eeeeee] shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('C28')}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            Xác nhận đặt lịch · Cọc {formatVnd(depositAmount)}
          </button>
        </footer>
      </div>
    );
  }

  // C28: Thanh toán (bỏ Ví Vavarise, thiết kế hiện đại & đầy đủ thông tin)
  if (screenId === 'C28') {
    const activeChannel = payChannel;
    const remainingAmount = Math.max(0, grandTotal - payNow);
    const selectedServiceCount = 1 + bookingDraft.selectedAddons.length;

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thanh toán" onBack={onBack} />
        <BookingStepBar step={5} title="Thanh toán" />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Amount due now */}
          <div className="rounded-3xl bg-white border border-[#eeeeee] shadow-[0_10px_28px_-14px_rgba(22,173,168,0.28)] overflow-hidden">
            <div className="px-4 py-2 bg-[#EFFBFB] border-b border-[#E5F2F2] flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[11px] font-bold text-[#16ada8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#16ADA8]" />
                {activeChannel === 'full'
                  ? 'Thanh toán trọn gói'
                  : activeChannel === 'deposit'
                    ? 'Cọc giữ lịch ưu tiên'
                    : 'Thanh toán sau dịch vụ'}
              </span>
              <span className="text-[11px] font-bold text-[#ff2442]">
                Hoàn 100% trước 2 giờ
              </span>
            </div>

            <div className="p-4 text-center space-y-1">
              <p className="text-[12px] font-semibold text-[#566E74]">
                {activeChannel === 'cash' ? 'Số tiền trả khi hoàn thành' : 'Số tiền thanh toán ngay'}
              </p>
              <p className="text-[32px] font-extrabold text-[#ff2442] tabular-nums tracking-tight leading-none py-0.5">
                {formatVnd(activeChannel === 'cash' ? grandTotal : payNow)}
              </p>
              <p className="text-[11.5px] text-[#566E74]">
                Tổng đơn {formatVnd(grandTotal)}
                {activeChannel === 'deposit' && (
                  <>
                    {' '}· Còn lại{' '}
                    <span className="font-bold text-[#17252A]">{formatVnd(remainingAmount)}</span>{' '}
                    trả sau khi xong
                  </>
                )}
                {activeChannel === 'full' && ' · Không còn khoản phải trả thêm'}
                {activeChannel === 'cash' && ' · Trả trực tiếp cho kỹ thuật viên'}
              </p>
            </div>
          </div>

          {/* Compact Booking Info Strip */}
          <div className="px-4 py-3 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TechAvatar
                initials={selectedTech.initials}
                imageUrl={selectedTech.avatarUrl}
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#17252A] truncate">
                  {selectedTech.name} · {selectedServiceCount} dịch vụ
                </p>
                <p className="text-[11px] text-[#566E74] flex items-center gap-1 truncate">
                  <Clock className="w-3 h-3 text-[#16ADA8] shrink-0" />
                  <span>
                    {bookingDraft.selectedTime} · {selectedDay.full}
                  </span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2]/65 text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] shrink-0 cursor-pointer transition-colors"
            >
              Xem lại
            </button>
          </div>

          {/* Payment Channels */}
          <div className="space-y-3">
            <p className="text-[13px] font-extrabold text-[#17252A]">
              Chọn phương thức thanh toán
            </p>

            {[
              {
                id: 'full' as const,
                title: 'Chuyển khoản',
                sub: 'Thanh toán toàn bộ đơn qua VietQR, không phải trả thêm',
                badge: 'Ưu tiên',
                icon: QrCode,
                iconBg: 'bg-[#E6FAF9] text-[#16ada8]',
              },
              {
                id: 'cash' as const,
                title: 'Tiền mặt',
                sub: 'Tiền mặt thanh toán cho kỹ thuật viên sau khi hoàn thành dịch vụ',
                badge: '',
                icon: Banknote,
                iconBg: 'bg-[#F5F5F5] text-[#666666]',
              },
              {
                id: 'deposit' as const,
                title: 'Đặt cọc một phần',
                sub: `Chuyển khoản ${formatVnd(depositAmount)} giữ lịch, còn lại trả sau`,
                badge: 'Khuyên dùng',
                icon: ShieldCheck,
                iconBg: 'bg-[#E6FAF9] text-[#16ada8]',
              },
            ].map((ch) => {
              const active = activeChannel === ch.id;
              const IconComp = ch.icon;
              const disabled = ch.id === 'cash' && cashDisabled;
              return (
                <button
                  key={ch.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onUpdateDraft({ paymentChannel: ch.id })}
                  className={`w-full p-4 rounded-[20px] border flex items-center justify-between gap-3 text-left transition-all ${
                    disabled
                      ? 'opacity-50 cursor-not-allowed border-[#eeeeee] bg-[#F5F5F5]'
                      : 'cursor-pointer'
                  } ${
                    active
                      ? 'border-[#16ADA8] bg-[#EFFBFB] ring-2 ring-[#16ADA8]/25 shadow-[0_10px_24px_-12px_rgba(22,173,168,0.5)]'
                      : 'border-[#eeeeee] bg-white/85 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${ch.iconBg}`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[13.5px] font-extrabold text-[#17252A]">
                          {ch.title}
                        </p>
                        {ch.badge && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E6FAF9] text-[#16ada8]">
                            {ch.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11.5px] text-[#566E74] mt-0.5">
                        {disabled
                          ? 'Đơn đặt sang ngày khác bắt buộc thanh toán chuyển khoản'
                          : ch.sub}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? 'border-[#16ADA8] bg-[#16ADA8] text-white'
                        : 'border-[#C5DCDB]'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dynamic Channel Preview Card */}
          {activeChannel !== 'cash' ? (
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-[#EFFBFB] border border-[#CFECEC] flex items-center justify-center shrink-0 text-[#16ada8]">
                <QrCode className="w-8 h-8" />
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-[12.5px] font-extrabold text-[#17252A]">
                  Mã VietQR tạo riêng cho đơn này
                </p>
                <p className="text-[11px] text-[#566E74] leading-relaxed">
                  Hỗ trợ tất cả ứng dụng ngân hàng &amp; ví điện tử. Hệ thống tự
                  đối soát và giữ lịch ngay sau khi quét.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#FFF1F3] flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#FF2442] text-white flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#FF2442]">
                  Lưu ý khi thanh toán tiền mặt
                </p>
                <p className="text-[11.5px] text-[#666666] leading-relaxed mt-1">
                  Bạn không cần trả trước. Vui lòng chuẩn bị đủ tiền mặt để thanh toán
                  cho kỹ thuật viên khi dịch vụ hoàn thành.
                </p>
              </div>
            </div>
          )}

          {/* Trust & Protection Guarantee Card */}
          <div className="p-4 rounded-2xl bg-white/80 border border-[#eeeeee] space-y-2">
            <p className="text-[11.5px] font-extrabold text-[#16ada8] uppercase tracking-wide flex items-center gap-2">
              <Lock className="w-3.5 h-3.5" />
              Cam kết bảo vệ từ Vavarise
            </p>
            <div className="space-y-2 text-[11.5px] text-[#566E74]">
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0 mt-0.5" />
                <span>Hoàn cọc 100% nếu bạn hủy hoặc dời lịch trước giờ hẹn 2 tiếng.</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0 mt-0.5" />
                <span>Không phát sinh phụ phí ngoài bảng giá đã xác nhận.</span>
              </p>
            </div>
          </div>
        </div>

        <footer className="px-4 py-3 bg-white border-t border-[#eeeeee] shrink-0">
          <button
            type="button"
            onClick={() => setShowOrderTermsPopup(true)}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            {payNow > 0 ? `Xác nhận thanh toán · ${formatVnd(payNow)}` : 'Xác nhận đặt lịch'}
          </button>
        </footer>
        {renderOrderTermsPopup(() =>
          onCompletePayment(activeChannel, payNow, grandTotal)
        )}
      </div>
    );
  }

  // C29: Kết quả thanh toán
  if (screenId === 'C29') {
    return (
      <div className="flex flex-col h-full bg-white justify-between p-6 text-center">
        <div className="pt-10 space-y-4">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="w-20 h-20 rounded-full bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white flex items-center justify-center mx-auto shadow-lg"
          >
            <CheckCircle2 className="w-10 h-10" />
          </motion.div>

          <div>
            <h2 className="text-[22px] font-extrabold text-[#17252A]">
              Đặt lịch thành công!
            </h2>
            <p className="mt-1 text-[24px] font-extrabold text-[#ff2442] tabular-nums">
              {formatVnd(depositAmount)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] text-[#566E74] leading-relaxed">
            Số tiền còn lại sẽ được thanh toán trực tiếp sau khi kỹ thuật viên{' '}
            <strong className="text-[#16ada8]">{selectedTech.name}</strong> hoàn
            thành dịch vụ. Lịch hẹn của bạn luôn được bảo vệ bởi Vavarise.
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('C32')}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            Xem chi tiết lịch hẹn
          </button>
          <button
            type="button"
            onClick={() => onNavigate('C04')}
            className="w-full h-12 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-bold text-[14.5px] cursor-pointer transition-colors"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  // C31: Lịch hẹn của tôi
  if (screenId === 'C31') {
    const filteredOrders = orders.filter((o) =>
      orderFilter === 'all' ? true : o.status === orderFilter
    );

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Lịch hẹn của tôi" onBack={onBack} />
        <div className="bg-white border-b border-[#eeeeee] px-3 flex items-center gap-3 overflow-x-auto no-scrollbar shrink-0">
          {[
            { id: 'all' as const, label: 'Tất cả' },
            { id: 'pending' as const, label: 'Chờ phục vụ' },
            { id: 'active' as const, label: 'Đang làm' },
            { id: 'review' as const, label: 'Đánh giá' },
            { id: 'done' as const, label: 'Hoàn thành' },
            { id: 'cancelled' as const, label: 'Đã hủy' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOrderFilter(tab.id)}
              className={`relative py-3 px-2 text-[12.5px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                orderFilter === tab.id ? 'text-[#16ADA8]' : 'text-[#566E74]'
              }`}
            >
              {tab.label}
              {orderFilter === tab.id && (
                <span className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-[#16ADA8]" />
              )}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="py-12 text-center text-[13px] text-[#566E74]">
              Chưa có lịch hẹn nào ở trạng thái này.
            </div>
          ) : (
            filteredOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectOrder(ord.id);
                    onNavigate('C32');
                  }}
                  className="w-full text-left cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11.5px] font-bold text-[#16ada8]">
                      #{ord.code}
                    </span>
                    <span
                      className={`text-[12px] font-extrabold ${
                        ord.status === 'cancelled'
                          ? 'text-[#8BA3A8]'
                          : ord.status === 'pending'
                            ? 'text-[#ff2442]'
                            : 'text-[#16ADA8]'
                      }`}
                    >
                      {ord.statusLabel}
                    </span>
                  </div>
                  <p className="text-[14px] font-extrabold text-[#17252A]">
                    {ord.serviceName}
                  </p>
                  <p className="text-[12px] text-[#566E74] tabular-nums">
                    KTV {ord.techName} · {ord.scheduleDate} ({ord.scheduleTime})
                  </p>
                </button>

                <div className="pt-3 border-t border-[#f9f9f9] flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-extrabold text-[#ff2442] tabular-nums">
                    {formatVnd(ord.depositPaid + ord.remainingCash)}
                  </span>

                  <div className="flex items-center gap-2">
                    {ord.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onStartReschedule
                              ? onStartReschedule(ord.id)
                              : onNavigate('C26')
                          }
                          className="px-3 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold cursor-pointer transition-colors"
                        >
                          Đổi lịch
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPopup('P09', ord)}
                          className="px-3 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[12px] font-bold cursor-pointer transition-colors"
                        >
                          Hủy
                        </button>
                      </>
                    )}
                    {ord.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => onOpenPopup('P10', ord)}
                        className="px-3 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[12px] font-bold cursor-pointer transition-colors"
                      >
                        + Thêm giờ
                      </button>
                    )}
                    {ord.status === 'review' && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectOrder(ord.id);
                          onNavigate('C33');
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold cursor-pointer transition-colors"
                      >
                        Đánh giá
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // C32: Chi tiết lịch hẹn
  if (screenId === 'C32' && activeOrder) {
    const isCompleted = activeOrder.status === 'review' || activeOrder.status === 'done';
    const orderTech = TECHNICIANS.find((t) => t.id === activeOrder.techId);
    const durationMin = getOrderDurationMinutes(activeOrder);
    const hm = (t?: string) => (t ? t.slice(0, 5) : '--:--');
    const timeline = [
      { label: 'Đã nhận', at: activeOrder.movingAt },
      { label: 'Đã đến', at: activeOrder.arrivedAt },
      { label: 'Đang phục vụ', at: activeOrder.startedAt },
      { label: 'Hoàn thành', at: activeOrder.endedAt },
    ];
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title={isCompleted ? 'Chi tiết đơn hàng' : 'Chi tiết lịch hẹn'} onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {isCompleted ? (
            <div className="p-4 rounded-[24px] border border-[#d6efeb] bg-gradient-to-br from-white to-[#effbf8]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#dff3ec] text-[#14735f] text-[12px] font-bold">
                    <Check className="w-3.5 h-3.5" /> Đã hoàn thành
                  </span>
                  <p className="mt-3 text-[20px] font-extrabold text-[#17252A] leading-tight">
                    Dịch vụ đã hoàn thành
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#566E74] leading-snug">
                    {activeOrder.endedAt ? `Hoàn tất lúc ${hm(activeOrder.endedAt)}` : 'Đã hoàn tất'}
                    <br />
                    Cảm ơn bạn đã tin dùng
                  </p>
                </div>
                <div className="shrink-0 w-[74px] h-[74px] rounded-full border-[7px] border-[#3ed6cb] flex flex-col items-center justify-center bg-white">
                  <span className="text-[18px] font-extrabold text-[#17252A] leading-none">{durationMin}′</span>
                  <span className="text-[9px] text-[#566E74] mt-0.5">/ {durationMin} phút</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-4 gap-2">
                {timeline.map((st, i) => (
                  <div key={st.label}>
                    <p className="text-[10.5px] text-[#9aa8ab] tabular-nums">{hm(st.at)}</p>
                    <div className="mt-1 h-[3px] rounded-full bg-[#3ed6cb]" />
                    <p
                      className={`mt-1.5 text-[10.5px] leading-tight ${
                        i === timeline.length - 1 ? 'font-extrabold text-[#17252A]' : 'text-[#566E74]'
                      }`}
                    >
                      {st.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-dashed border-[#cfe9e5] flex items-center gap-3">
                <TechAvatar
                  initials={orderTech?.initials ?? activeOrder.techName.slice(0, 2)}
                  imageUrl={orderTech?.avatarUrl}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="text-[15px] font-extrabold text-[#17252A]">{activeOrder.techName}</p>
                  <p className="text-[11.5px] text-[#566E74]">
                    Kỹ thuật viên · <Star className="inline w-3 h-3 -mt-0.5 fill-[#566E74] text-[#566E74]" />{' '}
                    {orderTech?.rating.toFixed(1) ?? '—'} · {orderTech?.reviewCount ?? 0} đánh giá
                  </p>
                </div>
              </div>
            </div>
          ) : (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] text-white flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold opacity-85">
                Trạng thái lịch hẹn
              </p>
              <p className="text-[17px] font-extrabold mt-0.5">
                {activeOrder.statusLabel}
              </p>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-right">
              <p className="text-[10.5px] opacity-90">Mã xác minh an toàn</p>
              <p className="font-mono text-[18px] font-extrabold tracking-widest tabular-nums">
                {activeOrder.safetyPin}
              </p>
            </div>
          </div>
          )}

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12.5px] tabular-nums">
            <div className="flex items-center gap-3 pb-3 mb-1 border-b border-[#f0f0f0]">
              <img
                src={VAVA_PRODUCT_PHOTOS[activeOrder.category] ?? VAVA_PRODUCT_PHOTOS.spa}
                alt=""
                className="w-14 h-14 rounded-2xl object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-extrabold text-[#17252A] leading-snug">{activeOrder.serviceName}</p>
                <p className="text-[11.5px] text-[#566E74]">{durationMin} phút · x1</p>
              </div>
              <span className="text-[14px] font-extrabold text-[#17252A]">{formatVnd(activeOrder.packageTotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Mã lịch hẹn</span>
              <span className="font-mono font-bold text-[#17252A]">
                #{activeOrder.code}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Dịch vụ</span>
              <span className="font-bold text-[#17252A] text-right max-w-[60%]">
                {activeOrder.serviceName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Phí dịch vụ</span>
              <span className="font-bold text-[#17252A]">
                {formatVnd(activeOrder.packageTotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Phí di chuyển</span>
              <span className="font-bold text-[#17252A]">
                +{formatVnd(activeOrder.travelFee)}
              </span>
            </div>
            {activeOrder.extraFee > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#566E74]">
                  Thêm giờ (+{activeOrder.extraMinutes} phút)
                </span>
                <span className="font-bold text-[#ff2442]">
                  +{formatVnd(activeOrder.extraFee)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Mã ưu đãi</span>
              <span className="font-bold text-[#16ADA8]">
                -{formatVnd(activeOrder.discount)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#566E74]">Đã đặt cọc</span>
              <span className="font-bold text-[#17252A]">
                {formatVnd(activeOrder.depositPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#f9f9f9]">
              <span className="font-bold text-[#17252A]">Thanh toán khi hoàn tất</span>
              <span className="font-extrabold text-[#ff2442] text-[15px]">
                {formatVnd(activeOrder.remainingCash)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12.5px]">
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#566E74] shrink-0">Thời gian</span>
              <span className="font-bold text-[#17252A] tabular-nums">
                {activeOrder.scheduleTime} · {activeOrder.scheduleDate}
              </span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#566E74] shrink-0">Địa chỉ</span>
              <span className="font-bold text-[#17252A] text-right">{activeOrder.addressLabel}</span>
            </div>
            <div className="flex items-start justify-between gap-4">
              <span className="text-[#566E74] shrink-0">Mã đơn</span>
              <span className="font-bold text-[#17252A] tabular-nums">{activeOrder.code}</span>
            </div>
          </div>

          {isCompleted && (
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12.5px]">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-extrabold text-[#17252A]">Hóa đơn điện tử</p>
                <span className="px-2.5 py-1 rounded-full bg-[#dff3ec] text-[#14735f] text-[11px] font-bold">Đã xuất</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#566E74]">Số hóa đơn</span>
                {/* mock: derived from the order code until a real invoice service exists */}
                <span className="font-extrabold text-[#17252A] tabular-nums">
                  {activeOrder.code.replace(/\D/g, '').slice(-8).padStart(8, '0')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#566E74]">Email nhận</span>
                <span className="font-bold text-[#17252A]">ops.vavarise@gmail.com</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#566E74]">Gửi email</span>
                <span className="font-bold text-[#17252A]">Đã gửi</span>
              </div>
              <p className="text-[11.5px] text-[#566E74] pt-1">Hóa đơn đã được gửi tới email của bạn.</p>
            </div>
          )}
        </div>

        <footer className="bg-white border-t border-[#eeeeee] px-4 py-3 flex items-center gap-3 shrink-0">
          {isCompleted ? (
            <>
              <button
                type="button"
                onClick={() => onToast('Đã ghi nhận! Vavarise sẽ liên hệ bạn sớm nhất.')}
                className="flex-1 h-11 rounded-[20px] bg-white border-[1.5px] border-[#d6e6e5] text-[#17252A] font-bold text-[13px] cursor-pointer hover:bg-[#f9f9f9] transition-colors"
              >
                Góp ý / Khiếu nại
              </button>
              <button
                type="button"
                disabled={activeOrder.reviewed}
                onClick={() => onNavigate('C33')}
                className="flex-1 h-11 rounded-[20px] bg-[#1bd7d2] disabled:bg-[#cfeeed] disabled:text-[#566E74] text-[#17252A] font-bold text-[13px] cursor-pointer transition-colors"
              >
                {activeOrder.reviewed ? 'Đã đánh giá' : 'Đánh giá'}
              </button>
            </>
          ) : (
          <>
          <button
            type="button"
            onClick={() => onOpenChatWithTech(activeOrder.techId)}
            className="flex-1 h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-bold text-[13px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat tư vấn</span>
          </button>
          {activeOrder.status === 'pending' && (
            <button
              type="button"
              onClick={() => onOpenPopup('P09', activeOrder)}
              className="px-4 h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-bold text-[13px] cursor-pointer transition-colors"
            >
              Hủy lịch
            </button>
          )}
          {activeOrder.status === 'review' && (
            <button
              type="button"
              onClick={() => onNavigate('C33')}
              className="flex-1 h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[13px] cursor-pointer transition-colors"
            >
              Đánh giá ngay
            </button>
          )}
          </>
          )}
        </footer>
      </div>
    );
  }

  // C33: Đánh giá dịch vụ
  if (screenId === 'C33' && activeOrder) {
    return (
      <div className="flex flex-col h-full bg-white">
        <MobilePageHeader title="Đánh giá dịch vụ" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-[13px] font-bold text-[#16ada8]">
              Kỹ thuật viên {activeOrder.techName}
            </p>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewStars(star)}
                  aria-label={`${star} sao`}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= reviewStars
                        ? 'fill-[#FFB300] text-[#FFB300]'
                        : 'text-[#D6E6E5]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-[13px] font-extrabold text-[#ff2442]">
              {reviewStars === 5
                ? 'Tuyệt vời'
                : reviewStars === 4
                  ? 'Rất hài lòng'
                  : reviewStars === 3
                    ? 'Bình thường'
                    : reviewStars === 2
                      ? 'Chưa hài lòng'
                      : 'Cần cải thiện'}{' '}
              ({reviewStars}.0 / 5.0)
            </p>
          </div>

          <textarea
            rows={4}
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Kỹ thuật viên có đáp ứng mong đợi của bạn không? Chia sẻ cảm nhận của bạn nhé..."
            className="w-full p-4 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] outline-none text-[13px] text-[#17252A]"
          />

          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#566E74]">
              Bình luận ẩn danh
            </span>
            <button
              type="button"
              onClick={() => setAnonymousReview((v) => !v)}
              className={`w-11 h-6 rounded-[20px] p-0.5 transition-colors cursor-pointer ${
                anonymousReview ? 'bg-[#1bd7d2]' : 'bg-[#CBD8DB]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  anonymousReview ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <footer className="p-4 border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => {
              onSubmitOrderReview(
                activeOrder.id,
                reviewStars,
                reviewText || 'Rất hài lòng với chất lượng dịch vụ!'
              );
              onToast('Cảm ơn bạn đã đánh giá! +50 điểm thưởng');
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-extrabold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer active:scale-[0.98] transition-all"
          >
            Gửi đánh giá
          </button>
        </footer>
      </div>
    );
  }

  // C34: Bảo vệ số điện thoại
  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader title="Bảo vệ số điện thoại" onBack={onBack} tealMode />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white text-center space-y-2">
          <span className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto">
            <PhoneOff className="w-7 h-7" />
          </span>
          <h2 className="text-[18px] font-extrabold">
            Ẩn số điện thoại &amp; Bảo vệ quyền riêng tư
          </h2>
          <p className="text-[12.5px] opacity-90">
            Mọi cuộc gọi kết nối qua tổng đài mã hóa, tuyệt đối không lộ số thật của bạn.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 text-[12.5px] text-[#566E74] leading-relaxed">
          <div className="flex items-center gap-2 text-[#16ada8] font-bold">
            <Lock className="w-4 h-4" />
            <span>Quy chuẩn an toàn cuộc gọi Vavarise</span>
          </div>
          <p>
            1. Với các lịch hẹn kích hoạt bảo vệ, cuộc gọi giữa khách hàng và kỹ thuật viên sử dụng số ảo tạm thời có hiệu lực đến khi hoàn tất buổi phục vụ.
          </p>
          <p>
            2. Nội dung ghi âm được mã hóa và tự động xóa vĩnh viễn sau 7 ngày khi lịch hẹn kết thúc không có khiếu nại.
          </p>
          <p>
            3. Tuyệt đối không chia sẻ dữ liệu cá nhân cho bên thứ ba dưới mọi hình thức.
          </p>
        </div>
      </div>
    </div>
  );
};
