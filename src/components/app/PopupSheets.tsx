import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bus,
  Car,
  Check,
  Clock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  APP_LANGUAGES,
  formatVnd,
  SERVICE_CATEGORIES,
} from '../../data/appMockData';
import {
  CategoryKey,
  LanguageCode,
  OrderItem,
  PopupId,
  ServiceOption,
} from '../../types/app';

interface PopupSheetsProps {
  activePopup: PopupId;
  onClose: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  techFilterCategory: CategoryKey | 'all';
  onChangeTechFilterCategory: (cat: CategoryKey | 'all') => void;
  techFilterSlot: string;
  onChangeTechFilterSlot: (slot: string) => void;
  techSort: 'recommended' | 'rating' | 'nearest';
  onChangeTechSort: (sort: 'recommended' | 'rating' | 'nearest') => void;
  quickProduct: ServiceOption;
  onQuickBook: (pkg: ServiceOption, addons: ServiceOption[]) => void;
  travelMethod: 'taxi' | 'bus';
  onSelectTravelMethod: (method: 'taxi' | 'bus') => void;
  activeOrderForAction: OrderItem | null;
  onConfirmCancelOrder: (orderId: string) => void;
  onConfirmAddTime: (orderId: string, minutes: number, fee: number) => void;
  onToast: (msg: string) => void;
}

export const PopupSheets: React.FC<PopupSheetsProps> = ({
  activePopup,
  onClose,
  language,
  onChangeLanguage,
  techFilterCategory,
  onChangeTechFilterCategory,
  techFilterSlot,
  onChangeTechFilterSlot,
  techSort,
  onChangeTechSort,
  quickProduct,
  onQuickBook,
  travelMethod,
  onSelectTravelMethod,
  activeOrderForAction,
  onConfirmCancelOrder,
  onConfirmAddTime,
  onToast,
}) => {
  const [selectedSpecIdx, setSelectedSpecIdx] = useState(0);
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>([]);
  const [extraMins, setExtraMins] = useState('30');
  const [extraFee, setExtraFee] = useState('150000');

  useEffect(() => {
    setSelectedSpecIdx(0);
    setSelectedSubIds([]);
  }, [quickProduct.id, activePopup]);

  const inferredCatKey: CategoryKey = quickProduct.id.startsWith('lash-')
    ? 'eyelash'
    : quickProduct.id.startsWith('mu-')
      ? 'makeup'
      : quickProduct.id.startsWith('spa-')
        ? 'spa'
        : 'nails';
  const matchedCat =
    SERVICE_CATEGORIES.find((c) => c.key === inferredCatKey) ??
    SERVICE_CATEGORIES[0];
  const subServices = Object.values(matchedCat.groups)
    .flat()
    .filter((g) => !g.required)
    .flatMap((g) => g.items)
    .filter(
      (item, index, arr) =>
        item.id !== quickProduct.id &&
        arr.findIndex((x) => x.id === item.id) === index
    );
  const selectedSubServices = subServices.filter((s) =>
    selectedSubIds.includes(s.id)
  );
  const quickTotalPrice =
    quickProduct.price +
    selectedSubServices.reduce((sum, item) => sum + item.price, 0);
  const quickTotalDuration =
    quickProduct.durationMin +
    selectedSubServices.reduce((sum, item) => sum + item.durationMin, 0);

  const toggleSubService = (id: string) => {
    setSelectedSubIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const isOpen = activePopup !== 'none';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="popup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute inset-0 z-40 bg-[#17252A]/45 backdrop-blur-[2px] flex items-end justify-center"
          onClick={onClose}
        >
          <motion.div
            key={`popup-${activePopup}`}
            initial={{ y: 42, opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 360 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-[26px] border-t border-[#D8ECEB] shadow-2xl max-h-[82%] flex flex-col overflow-hidden"
          >
            {/* Grab bar */}
            <div className="pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#D0E4E3]" />
            </div>

            {/* P01 & P08: Quick Package + Sub-Service Picker */}
            {(activePopup === 'P01' || activePopup === 'P08') && (
              <div className="px-6 pb-6 pt-2 space-y-4 overflow-y-auto">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {quickProduct.imageUrl && (
                      <img
                        src={quickProduct.imageUrl}
                        alt={quickProduct.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-2xl object-cover border border-[#eeeeee] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#16ADA8]">
                        Chọn liệu trình dịch vụ
                      </p>
                      <h3 className="text-[15.5px] font-extrabold text-[#17252A] mt-0.5 leading-snug">
                        {quickProduct.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#EFFBFB] border border-[#CBECEB] flex items-center justify-between">
                  <div>
                    <p className="text-[12px] text-[#566E74]">Tổng giá tạm tính</p>
                    <p className="text-[20px] font-extrabold text-[#ff2442] tabular-nums">
                      {formatVnd(quickTotalPrice)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[#566E74]">Tổng thời lượng</p>
                    <p className="text-[13.5px] font-bold text-[#16ADA8] tabular-nums">
                      {quickTotalDuration} phút
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[12.5px] font-bold text-[#17252A] mb-2">
                    Tùy chọn thực hiện
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      quickProduct.specLabel,
                      `${quickProduct.specLabel} · Kèm dưỡng chuyên sâu (+0đ)`,
                    ].map((spec, idx) => (
                      <button
                        key={spec}
                        type="button"
                        onClick={() => setSelectedSpecIdx(idx)}
                        className={`px-4 py-3 rounded-xl border text-left text-[12.5px] font-semibold flex items-center justify-between cursor-pointer ${
                          selectedSpecIdx === idx
                            ? 'border-[#16ADA8] bg-[#EFFBFB] text-[#0F7D79]'
                            : 'border-[#eeeeee] bg-white text-[#566E74]'
                        }`}
                      >
                        <span>{spec}</span>
                        {selectedSpecIdx === idx && (
                          <Check className="w-4 h-4 text-[#16ADA8] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {subServices.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-[12.5px] font-bold text-[#17252A]">
                        Dịch vụ con đặt trước ({matchedCat.name})
                      </p>
                      <span className="text-[11px] font-semibold text-[#16ADA8]">
                        {selectedSubServices.length > 0
                          ? `Đã chọn ${selectedSubServices.length}`
                          : 'Chọn thêm nếu cần'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {subServices.slice(0, 4).map((sub) => {
                        const checked = selectedSubIds.includes(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => toggleSubService(sub.id)}
                            className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#16ADA8] bg-[#EFFBFB]'
                                : 'border-[#eeeeee] bg-white hover:border-[#BCE4E2]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p
                                className={`text-[12.5px] font-bold truncate ${
                                  checked ? 'text-[#0F7D79]' : 'text-[#17252A]'
                                }`}
                              >
                                {sub.name}
                              </p>
                              <p className="text-[11px] text-[#566E74] tabular-nums">
                                +{sub.durationMin} phút · +{formatVnd(sub.price)}
                              </p>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                checked
                                  ? 'border-[#16ADA8] bg-[#16ADA8] text-white'
                                  : 'border-[#C5DCDB] bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onQuickBook(quickProduct, selectedSubServices)}
                  className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14px] shadow-md cursor-pointer active:scale-[0.98] transition-all"
                >
                  Đặt lịch ngay · {formatVnd(quickTotalPrice)}
                </button>
              </div>
            )}

            {/* P02: Language Picker */}
            {activePopup === 'P02' && (
              <div className="px-6 pb-6 pt-2 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Chọn ngôn ngữ
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  {APP_LANGUAGES.map((item) => {
                    const active = language === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          onChangeLanguage(item.code);
                          onToast(`Đã chuyển ngôn ngữ: ${item.label}`);
                          onClose();
                        }}
                        className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                          active
                            ? 'border-[#16ADA8] bg-[#EFFBFB]'
                            : 'border-[#E5F2F1] bg-white hover:bg-[#f9f9f9]'
                        }`}
                      >
                        <div className="text-left">
                          <p className="text-[13.5px] font-bold text-[#17252A]">
                            {item.label}
                          </p>
                          <p className="text-[11.5px] text-[#566E74]">
                            {item.region}
                          </p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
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
              </div>
            )}

            {/* P03: Filter Service for Technicians */}
            {activePopup === 'P03' && (
              <div className="px-6 pb-6 pt-2 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Lọc theo dịch vụ
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeTechFilterCategory('all');
                      onClose();
                    }}
                    className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      techFilterCategory === 'all'
                        ? 'border-[#16ADA8] bg-[#EFFBFB]'
                        : 'border-[#E5F2F1]'
                    }`}
                  >
                    <span className="text-[13.5px] font-bold text-[#17252A]">
                      Tất cả dịch vụ
                    </span>
                    {techFilterCategory === 'all' && (
                      <Check className="w-4 h-4 text-[#16ADA8]" />
                    )}
                  </button>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => {
                        onChangeTechFilterCategory(cat.key);
                        onClose();
                      }}
                      className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                        techFilterCategory === cat.key
                          ? 'border-[#16ADA8] bg-[#EFFBFB]'
                          : 'border-[#E5F2F1]'
                      }`}
                    >
                      <span className="text-[13.5px] font-bold text-[#17252A]">
                        {cat.name}
                      </span>
                      {techFilterCategory === cat.key && (
                        <Check className="w-4 h-4 text-[#16ADA8]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* P04: Filter Time Slot */}
            {activePopup === 'P04' && (
              <div className="px-6 pb-6 pt-2 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Lọc theo khung giờ phục vụ
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    'Tất cả',
                    '14:00',
                    '15:30',
                    '16:00',
                    '17:00',
                    '18:30',
                    '19:30',
                  ].map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        onChangeTechFilterSlot(slot);
                        onClose();
                      }}
                      className={`py-3 rounded-xl border text-[13px] font-bold tabular-nums cursor-pointer transition-colors ${
                        techFilterSlot === slot
                          ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                          : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* P05: Sort Techs */}
            {activePopup === 'P05' && (
              <div className="px-6 pb-6 pt-2 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Sắp xếp kỹ thuật viên
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {[
                  { id: 'recommended' as const, label: 'Gợi ý phù hợp nhất' },
                  { id: 'nearest' as const, label: 'Gần vị trí bạn nhất' },
                  { id: 'rating' as const, label: 'Đánh giá cao nhất (4.8★ – 5.0★)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChangeTechSort(opt.id);
                      onClose();
                    }}
                    className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between cursor-pointer ${
                      techSort === opt.id
                        ? 'border-[#16ADA8] bg-[#EFFBFB]'
                        : 'border-[#E5F2F1]'
                    }`}
                  >
                    <span className="text-[13.5px] font-bold text-[#17252A]">
                      {opt.label}
                    </span>
                    {techSort === opt.id && (
                      <Check className="w-4 h-4 text-[#16ADA8]" />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* P06: Travel Method (Taxi vs Bus) */}
            {activePopup === 'P06' && (
              <div className="px-6 pb-6 pt-2 space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Chọn phương thức di chuyển
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTravelMethod('taxi');
                      onClose();
                    }}
                    className={`p-4 rounded-[20px] border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      travelMethod === 'taxi'
                        ? 'border-[#16ADA8] bg-[#EFFBFB]'
                        : 'border-[#eeeeee] bg-white'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white flex items-center justify-center">
                      <Car className="w-5 h-5" />
                    </span>
                    <span className="text-[14px] font-bold text-[#17252A]">
                      Xe ô tô / Taxi
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#ff2442] tabular-nums">
                      24.000 đ (tối ưu giờ hẹn)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectTravelMethod('bus');
                      onClose();
                    }}
                    className={`p-4 rounded-[20px] border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      travelMethod === 'bus'
                        ? 'border-[#16ADA8] bg-[#EFFBFB]'
                        : 'border-[#eeeeee] bg-white'
                    }`}
                  >
                    <span className="w-11 h-11 rounded-xl bg-[#fff1f3] text-[#ff2442] flex items-center justify-center">
                      <Bus className="w-5 h-5" />
                    </span>
                    <span className="text-[14px] font-bold text-[#17252A]">
                      Xe buýt (08:00–18:00)
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#16ADA8] tabular-nums">
                      12.000 đ (tiết kiệm)
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* P07: Service Guarantee (Cam kết dịch vụ - Vietnamese!) */}
            {activePopup === 'P07' && (
              <div className="px-6 pb-6 pt-2 space-y-4 overflow-y-auto">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#fff1f3] text-[#ff2442] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-[16px] font-extrabold text-[#17252A]">
                        Cam kết bảo vệ mọi lịch hẹn
                      </h3>
                      <p className="text-[11.5px] text-[#566E74]">
                        An tâm tuyệt đối khi đặt dịch vụ tại nhà
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      title: 'Không phát sinh phụ phí ngoài lịch hẹn',
                      desc: 'Giá niêm yết công khai, minh bạch toàn bộ phí dịch vụ & di chuyển trước khi xác nhận.',
                    },
                    {
                      title: 'Hoàn 100% nếu chưa phục vụ',
                      desc: 'Kỹ thuật viên không đến hoặc hủy lịch đột xuất sẽ được hoàn tiền ngay về Ví trong 1 ngày làm việc.',
                    },
                    {
                      title: 'Bồi thường trễ giờ vô lý',
                      desc: 'Tặng mã ưu đãi 30.000 đ nếu kỹ thuật viên trễ quá 20 phút mà chưa thông báo trước.',
                    },
                    {
                      title: 'Bảo hành làm lại miễn phí 5 ngày',
                      desc: 'Hỗ trợ chỉnh sửa miễn phí nếu bạn chưa hài lòng về chất lượng dịch vụ.',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="p-3 rounded-xl bg-[#f9f9f9] border border-[#DCF0EF]"
                    >
                      <p className="text-[13px] font-bold text-[#0F7D79]">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-[#566E74] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* P09: Cancel Refund Calculator */}
            {activePopup === 'P09' && activeOrderForAction && (
              <div className="px-6 pb-6 pt-2 space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-extrabold text-[#17252A]">
                    Chi tiết hoàn cọc khi hủy lịch
                  </h3>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-[#D8ECEB] space-y-3 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#566E74]">Mã lịch hẹn</span>
                    <span className="font-mono font-bold text-[#17252A]">
                      #{activeOrderForAction.code}
                    </span>
                  </div>
                  <div className="flex items-center justify-between tabular-nums">
                    <span className="text-[#566E74]">Số tiền đã thanh toán / cọc</span>
                    <span className="font-bold text-[#17252A]">
                      {formatVnd(activeOrderForAction.depositPaid)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between tabular-nums pt-2 border-t border-[#DFEFEF]">
                    <span className="font-bold text-[#17252A]">
                      Số tiền hoàn lại về Ví
                    </span>
                    <span className="text-[16px] font-extrabold text-[#16ADA8]">
                      {formatVnd(activeOrderForAction.depositPaid)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] hover:bg-[#effbfb] text-[13.5px] font-bold text-[#16ada8] cursor-pointer transition-colors"
                  >
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmCancelOrder(activeOrderForAction.id)}
                    className="h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13.5px] font-bold cursor-pointer transition-colors"
                  >
                    Xác nhận hủy lịch
                  </button>
                </div>
              </div>
            )}

            {/* P10: Add Extra Service Time */}
            {activePopup === 'P10' && activeOrderForAction && (
              <div className="px-6 pb-6 pt-2 space-y-4 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#16ADA8]" />
                    <h3 className="text-[16px] font-extrabold text-[#17252A]">
                      Thêm thời gian phục vụ
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-[13px] font-semibold text-[#566E74]">
                      Thời lượng thêm (phút)
                    </label>
                    <input
                      type="number"
                      value={extraMins}
                      onChange={(e) => setExtraMins(e.target.value)}
                      className="w-32 h-10 px-3 rounded-xl border border-[#CFE4E3] text-right font-bold tabular-nums text-[#17252A]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-[13px] font-semibold text-[#566E74]">
                      Phí thêm giờ (đ)
                    </label>
                    <input
                      type="number"
                      value={extraFee}
                      onChange={(e) => setExtraFee(e.target.value)}
                      className="w-32 h-10 px-3 rounded-xl border border-[#CFE4E3] text-right font-bold tabular-nums text-[#ff2442]"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onConfirmAddTime(
                      activeOrderForAction.id,
                      Number(extraMins) || 30,
                      Number(extraFee) || 150000
                    )
                  }
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14px] cursor-pointer transition-colors"
                >
                  Gửi yêu cầu thêm giờ
                </button>
              </div>
            )}

            {/* P11: Intro Modal */}
            {activePopup === 'P11' && (
              <div className="px-6 pb-6 pt-2 space-y-3 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#ff2442]" />
                    <h3 className="text-[16px] font-extrabold text-[#17252A]">
                      Giới thiệu tiêu chuẩn dịch vụ
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center text-[#566E74] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[13px] text-[#566E74] leading-relaxed">
                  Mỗi gói dịch vụ đều bao gồm bộ dụng cụ tiệt trùng UV riêng biệt, bảng màu cập nhật theo xu hướng mới nhất và cam kết đúng giờ của đội ngũ Vavarise.
                </p>
                <div className="pt-1">
                  <p className="text-[12px] font-bold text-[#16ADA8] mb-2">
                    Gợi ý chọn nhanh:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_SERVICE_OPTIONS.slice(0, 3).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onQuickBook(opt, [])}
                        className="px-3 py-2 rounded-xl bg-white border border-[#1bd7d2] text-[12px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer transition-colors"
                      >
                        {opt.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
