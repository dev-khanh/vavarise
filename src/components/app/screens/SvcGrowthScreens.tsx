import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Globe,
  HelpCircle,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  APP_LANGUAGES,
  FAQ_ITEMS,
  formatVnd,
  GOONG_PLACE_SUGGESTIONS,
  SVC_RANKING_LIST,
  SVC_RULES_ITEMS,
  VAVA_PRODUCT_PHOTOS,
} from '../../../data/appMockData';
import {
  AddressItem,
  CategoryKey,
  LanguageCode,
  ScreenId,
  SvcServiceItem,
  SvcTeamMember,
} from '../../../types/app';
import { MobilePageHeader, VavaBrandLogo } from '../VavaArt';

interface SvcGrowthScreensProps {
  screenId: 'S23' | 'S24' | 'S25' | 'S26' | 'S27' | 'S28';
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  svcServices: SvcServiceItem[];
  onToggleSvcService: (id: string) => void;
  onAddSvcService: (srv: Omit<SvcServiceItem, 'id' | 'enabled'>) => void;
  addresses: AddressItem[];
  onAddAddress: (addr: Omit<AddressItem, 'id'>) => void;
  svcBalance: number;
  commissionBalance: number;
  svcRechargeHistory: { id: string; amount: number; time: string; status: string }[];
  onRechargeSvcWallet: (amount: number) => void;
  svcTeam: SvcTeamMember[];
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onToast: (msg: string) => void;
}

export const SvcGrowthScreens: React.FC<SvcGrowthScreensProps> = ({
  screenId,
  language,
  onChangeLanguage,
  svcServices,
  onToggleSvcService,
  onAddSvcService,
  addresses,
  onAddAddress,
  svcBalance,
  commissionBalance,
  svcRechargeHistory,
  onRechargeSvcWallet,
  svcTeam,
  onNavigate,
  onBack,
  onToast,
}) => {
  // S23 Verification & Merchant Upgrade
  const [s23Tab, setS23Tab] = useState<'authState' | 'shopAuth'>('authState');
  const [authStatusSim, setAuthStatusSim] = useState<'approved' | 'pending' | 'rejected'>('approved');
  const [shopName, setShopName] = useState('');
  const [shopOwner, setShopOwner] = useState('Trần Mỹ Linh');
  const [shopAddress, setShopAddress] = useState('174/14 Lý Tự Trọng, Quận 1, TP.HCM');
  const [shopSubmitted, setShopSubmitted] = useState(false);

  // S24 Individuality Tags
  const [tags, setTags] = useState([
    { id: 'height', label: 'Chiều cao', value: '162 cm', enabled: true },
    { id: 'weight', label: 'Cân nặng', value: '50 kg', enabled: true },
    { id: 'age', label: 'Tuổi', value: '26 tuổi', enabled: true },
    { id: 'zodiac', label: 'Cung hoàng đạo', value: 'Kim Ngưu', enabled: true },
    { id: 'animal', label: 'Con giáp', value: 'Tuổi Tý', enabled: false },
  ]);

  // S25 Services & Addresses
  const [s25Tab, setS25Tab] = useState<'services' | 'addresses'>('services');
  const [addSrvOpen, setAddSrvOpen] = useState(false);
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvCat, setNewSrvCat] = useState<CategoryKey>('nails');
  const [newSrvPrice, setNewSrvPrice] = useState('350000');
  const [newSrvDur, setNewSrvDur] = useState('60');
  const [mapOpen, setMapOpen] = useState(false);
  const [pickedPlaceId, setPickedPlaceId] = useState(GOONG_PLACE_SUGGESTIONS[0].id);

  // S26 Rules, FAQ, About, Language
  const [s26Tab, setS26Tab] = useState<'rules' | 'faq' | 'about' | 'lang'>('rules');

  // S27 Commission Wallet & Recharge
  const [s27Tab, setS27Tab] = useState<'wallet' | 'recharge' | 'logs'>('wallet');
  const [rechargeAmt, setRechargeAmt] = useState('500000');
  const [rechargeSuccessAmt, setRechargeSuccessAmt] = useState<number | null>(null);

  // S28 Marketing, Distribution, VIP, Ranking
  const [s28Tab, setS28Tab] = useState<'marketing' | 'team' | 'vip' | 'ranking'>('marketing');
  const [teamTier, setTeamTier] = useState<'direct' | 'indirect'>('direct');
  const [activeVipPlan, setActiveVipPlan] = useState<string | null>(null);

  // S23: Trạng thái duyệt & Nâng cấp Nhà cung cấp
  if (screenId === 'S23') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9] overflow-x-hidden">
        <MobilePageHeader title="Xác minh & Nâng cấp NCC" onBack={onBack} tealMode />
        <div className="bg-white border-b border-[#eeeeee] px-3 py-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setS23Tab('authState')}
            className={`py-2 px-2 rounded-xl text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap truncate ${
              s23Tab === 'authState'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Hồ sơ KTV
          </button>
          <button
            type="button"
            onClick={() => setS23Tab('shopAuth')}
            className={`py-2 px-2 rounded-xl text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap truncate ${
              s23Tab === 'shopAuth'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Nâng cấp NCC
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {s23Tab === 'authState' ? (
            <>
              <div className="p-2 rounded-xl bg-white border border-[#eeeeee] grid grid-cols-3 gap-1">
                {[
                  { id: 'approved' as const, label: 'Đã duyệt' },
                  { id: 'pending' as const, label: 'Đang chờ' },
                  { id: 'rejected' as const, label: 'Từ chối' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAuthStatusSim(s.id)}
                    className={`py-2 rounded-xl text-[11.5px] font-bold cursor-pointer ${
                      authStatusSim === s.id
                        ? 'bg-[#1bd7d2] text-white'
                        : 'bg-white text-[#16ada8]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="p-6 rounded-3xl bg-white border border-[#eeeeee] flex flex-col items-center text-center space-y-3">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                    authStatusSim === 'approved'
                      ? 'bg-[#EFFBFB] text-[#16ADA8]'
                      : authStatusSim === 'pending'
                        ? 'bg-[#FEF3C7] text-[#D97706]'
                        : 'bg-[#fff1f3] text-[#ff2442]'
                  }`}
                >
                  {authStatusSim === 'approved' ? (
                    <ShieldCheck className="w-8 h-8" />
                  ) : authStatusSim === 'pending' ? (
                    <Clock className="w-8 h-8" />
                  ) : (
                    <X className="w-8 h-8" />
                  )}
                </div>

                <h3 className="text-[16px] font-extrabold text-[#17252A]">
                  {authStatusSim === 'approved'
                    ? 'Hồ sơ Kỹ thuật viên đã xác minh'
                    : authStatusSim === 'pending'
                      ? 'Nền tảng đang duyệt thông tin của bạn'
                      : 'Hồ sơ cần bổ sung thông tin'}
                </h3>
                <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                  {authStatusSim === 'approved'
                    ? 'Tài khoản KTV đã mở khóa đầy đủ tính năng nhận lịch, cài đặt bán kính phục vụ và rút thu nhập về Ngân hàng.'
                    : authStatusSim === 'pending'
                      ? 'Bộ phận kiểm duyệt Vavarise đang xác thực CCCD và chứng chỉ nghề trong vòng 2–4 giờ làm việc.'
                      : 'Ảnh mặt trước CCCD bị mờ góc phải. Vui lòng cập nhật lại hồ sơ để được duyệt nhanh chóng.'}
                </p>

                <button
                  type="button"
                  onClick={() => onNavigate(authStatusSim === 'rejected' ? 'S12' : 'S01')}
                  className="w-full h-11 rounded-[20px] bg-[#16ADA8] text-white font-extrabold text-[13px] cursor-pointer"
                >
                  {authStatusSim === 'rejected' ? 'Chỉnh sửa hồ sơ ngay' : 'Về Trang chủ Đơn đặt'}
                </button>
              </div>
            </>
          ) : shopSubmitted ? (
            <div className="p-6 rounded-3xl bg-white border border-[#eeeeee] flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-[16px] font-extrabold text-[#17252A]">
                Đã gửi hồ sơ Nhà cung cấp
              </h3>
              <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                Nền tảng đang kiểm tra thông tin cửa hàng "{shopName || 'Studio Vavarise'}" và giấy phép kinh doanh.
              </p>
              <button
                type="button"
                onClick={() => setShopSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-[#EFFBFB] text-[#16ada8] text-[12px] font-bold cursor-pointer"
              >
                Chỉnh sửa lại hồ sơ
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
              <p className="text-[12.5px] text-[#566E74]">
                Chuyển đổi từ KTV cá nhân lên Nhà cung cấp / Chủ tiệm để quản lý đội ngũ nhiều KTV.
              </p>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Tên cửa hàng / Studio</label>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="VD: Vavarise Beauty Studio Quận 1"
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Tên chủ cửa hàng</label>
                <input
                  type="text"
                  value={shopOwner}
                  onChange={(e) => setShopOwner(e.target.value)}
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Địa chỉ chi tiết</label>
                <input
                  type="text"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-dashed border-[#16ADA8]/50 bg-[#f9f9f9] flex flex-col items-center gap-1 text-[#16ada8]">
                  <Camera className="w-5 h-5" />
                  <span className="text-[11px] font-bold">Ảnh mặt tiền (Đã chọn)</span>
                </div>
                <div className="p-3 rounded-xl border border-dashed border-[#16ADA8]/50 bg-[#f9f9f9] flex flex-col items-center gap-1 text-[#16ada8]">
                  <Building2 className="w-5 h-5" />
                  <span className="text-[11px] font-bold">Giấy phép KD (Đã chọn)</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShopSubmitted(true);
                  onToast('Đã gửi hồ sơ đăng ký Nhà cung cấp!');
                }}
                className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
              >
                Gửi hồ sơ nâng cấp Nhà cung cấp
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // S24: Nhãn cá tính KTV (individualityTag)
  if (screenId === 'S24') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Nhãn cá tính KTV" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#fff1f3] border border-[#FFCEB0] text-[12px] text-[#A93E06] leading-relaxed">
            Bật hiển thị các thông tin cá tính giúp khách hàng dễ dàng lựa chọn KTV phù hợp sở thích và tăng 25% tỷ lệ đặt lịch.
          </div>

          <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
            {tags.map((t) => (
              <div key={t.id} className="px-4 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-extrabold text-[#17252A]">{t.label}</p>
                  <p className="text-[12px] text-[#16ada8] font-bold mt-0.5">{t.value}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={t.enabled}
                  onClick={() =>
                    setTags((prev) =>
                      prev.map((x) => (x.id === t.id ? { ...x, enabled: !x.enabled } : x))
                    )
                  }
                  className={`w-12 h-7 rounded-[20px] p-1 transition-colors cursor-pointer ${
                    t.enabled ? 'bg-[#1bd7d2]' : 'bg-[#eeeeee]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      t.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => {
              onToast('Đã lưu cài đặt Nhãn cá tính!');
              onBack();
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            Lưu thay đổi
          </button>
        </footer>
      </div>
    );
  }

  // S25: Dịch vụ KTV & Địa chỉ hoạt động (serviceProjectList + serviceProjectAdd + addressList)
  if (screenId === 'S25') {
    const pickedPlace =
      GOONG_PLACE_SUGGESTIONS.find((g) => g.id === pickedPlaceId) ?? GOONG_PLACE_SUGGESTIONS[0];

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Dịch vụ & Khu vực KTV"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => (s25Tab === 'services' ? setAddSrvOpen(true) : setMapOpen(true))}
              className="px-3 py-1 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-[11px] font-extrabold text-white cursor-pointer"
            >
              + Thêm mới
            </button>
          }
        />

        <div className="bg-white border-b border-[#eeeeee] px-4 py-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setS25Tab('services')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              s25Tab === 'services'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Dịch vụ KTV ({svcServices.length})
          </button>
          <button
            type="button"
            onClick={() => setS25Tab('addresses')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              s25Tab === 'addresses'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Địa chỉ xuất phát ({addresses.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {s25Tab === 'services' ? (
            svcServices.map((srv, idx) => (
              <motion.div
                key={srv.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className="p-3 rounded-2xl bg-white border border-[#eeeeee] flex items-center gap-3"
              >
                <img
                  src={srv.imageUrl || VAVA_PRODUCT_PHOTOS.nails}
                  alt={srv.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#eeeeee]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold text-[#16ADA8] truncate">{srv.categoryLabel}</p>
                  <p className="text-[13px] font-extrabold text-[#17252A] truncate">{srv.name}</p>
                  <p className="text-[12px] font-bold text-[#ff2442] tabular-nums truncate">
                    {formatVnd(srv.price)} · {srv.durationMin} phút
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSvcService(srv.id)}
                  className={`px-3 py-2 rounded-xl text-[11px] font-extrabold cursor-pointer whitespace-nowrap shrink-0 border ${
                    srv.enabled
                      ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                      : 'bg-white border-[#1bd7d2] text-[#16ada8]'
                  }`}
                >
                  {srv.enabled ? 'Đang bật' : 'Tạm ẩn'}
                </button>
              </motion.div>
            ))
          ) : (
            addresses.map((addr) => (
              <div key={addr.id} className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-extrabold text-[#17252A]">{addr.label}</span>
                  <span className="text-[11px] font-bold text-[#ff2442]">
                    {addr.isDefault ? 'Điểm xuất phát mặc định' : addr.tag}
                  </span>
                </div>
                <p className="text-[12px] text-[#566E74]">{addr.detail}</p>
                <p className="text-[11.5px] text-[#748C92] tabular-nums">
                  {addr.contactName} · {addr.phone}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Add Service Sheet */}
        <AnimatePresence>
          {addSrvOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 flex items-end"
              onClick={() => setAddSrvOpen(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-3xl bg-white p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-extrabold text-[#17252A]">Thêm dịch vụ nhận lịch</h3>
                  <button type="button" onClick={() => setAddSrvOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5 text-[#566E74]" />
                  </button>
                </div>
                <select
                  value={newSrvCat}
                  onChange={(e) => setNewSrvCat(e.target.value as CategoryKey)}
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold"
                >
                  <option value="nails">Làm móng</option>
                  <option value="eyelash">Nối mi</option>
                  <option value="makeup">Trang điểm &amp; Làm tóc</option>
                  <option value="spa">Spa &amp; Massage</option>
                </select>
                <input
                  type="text"
                  value={newSrvName}
                  onChange={(e) => setNewSrvName(e.target.value)}
                  placeholder="Tên gói dịch vụ (VD: Sơn gel mắt mèo đá quý)"
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={newSrvPrice}
                    onChange={(e) => setNewSrvPrice(e.target.value.replace(/\D/g, ''))}
                    placeholder="Giá (VND)"
                    className="h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold tabular-nums"
                  />
                  <input
                    type="text"
                    value={newSrvDur}
                    onChange={(e) => setNewSrvDur(e.target.value.replace(/\D/g, ''))}
                    placeholder="Thời lượng (phút)"
                    className="h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const labels: Record<CategoryKey, string> = {
                      nails: 'Làm móng',
                      eyelash: 'Nối mi',
                      makeup: 'Trang điểm & Làm tóc',
                      spa: 'Spa & Thư giãn',
                    };
                    onAddSvcService({
                      category: newSrvCat,
                      categoryLabel: labels[newSrvCat],
                      name: newSrvName.trim() || 'Dịch vụ chăm sóc mới',
                      durationMin: Number(newSrvDur) || 60,
                      price: Number(newSrvPrice) || 350000,
                      imageUrl: VAVA_PRODUCT_PHOTOS[newSrvCat === 'eyelash' ? 'eyelash' : newSrvCat === 'makeup' ? 'makeup' : newSrvCat === 'spa' ? 'spa' : 'nails'],
                    });
                    setNewSrvName('');
                    setAddSrvOpen(false);
                  }}
                  className="w-full h-11 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] cursor-pointer"
                >
                  Thêm dịch vụ vào hồ sơ
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Goong Map Picker Sheet */}
        <AnimatePresence>
          {mapOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 flex items-end"
              onClick={() => setMapOpen(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-3xl bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[14.5px] font-extrabold text-[#17252A]">Chọn vị trí Goong Map</h3>
                  <button type="button" onClick={() => setMapOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5 text-[#566E74]" />
                  </button>
                </div>
                <div className="relative h-36 rounded-2xl bg-[#E8F7F6] border border-[#eeeeee] overflow-hidden">
                  {GOONG_PLACE_SUGGESTIONS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setPickedPlaceId(g.id)}
                      style={{ left: `${g.xPercent}%`, top: `${g.yPercent}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-xl text-[10px] font-extrabold shadow cursor-pointer ${
                        pickedPlaceId === g.id
                          ? 'bg-[#1bd7d2] text-white scale-110'
                          : 'bg-white border border-[#1bd7d2] text-[#16ada8]'
                      }`}
                    >
                      {g.district}
                    </button>
                  ))}
                </div>
                <div className="p-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee]">
                  <p className="text-[12.5px] font-extrabold text-[#17252A]">{pickedPlace.label}</p>
                  <p className="text-[11px] text-[#566E74]">{pickedPlace.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddAddress({
                      label: pickedPlace.label,
                      tag: 'Nhà',
                      city: 'Hồ Chí Minh',
                      detail: pickedPlace.detail,
                      contactName: 'KTV Linhlinh',
                      phone: '0901 234 567',
                      isDefault: false,
                    });
                    setMapOpen(false);
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13px] cursor-pointer"
                >
                  Lưu điểm xuất phát này
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S26: Quy tắc KTV, FAQ, Về Vavarise & Đổi ngôn ngữ
  if (screenId === 'S26') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Quy định, FAQ & Hỗ trợ" onBack={onBack} tealMode />
        <div className="bg-white border-b border-[#eeeeee] px-3 py-2 grid grid-cols-4 gap-1 shrink-0">
          {[
            { id: 'rules' as const, label: 'Quy tắc' },
            { id: 'faq' as const, label: 'FAQ' },
            { id: 'about' as const, label: 'Về Vava' },
            { id: 'lang' as const, label: 'Ngôn ngữ' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setS26Tab(t.id)}
              className={`py-2 px-1 rounded-xl text-[11px] font-extrabold cursor-pointer whitespace-nowrap truncate transition-colors ${
                s26Tab === t.id
                  ? 'bg-[#1bd7d2] text-white'
                  : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {s26Tab === 'rules' &&
            SVC_RULES_ITEMS.map((r) => (
              <div key={r.num} className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2">
                <p className="text-[13.5px] font-extrabold text-[#16ada8]">
                  {r.num}. {r.title}
                </p>
                <p className="text-[12.5px] text-[#566E74] leading-relaxed">{r.desc}</p>
              </div>
            ))}

          {s26Tab === 'faq' &&
            FAQ_ITEMS.map((f) => (
              <div key={f.q} className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2">
                <p className="text-[13px] font-extrabold text-[#16ada8]">{f.q}</p>
                <p className="text-[12px] text-[#566E74] leading-relaxed">{f.a}</p>
              </div>
            ))}

          {s26Tab === 'about' && (
            <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] space-y-3 text-center">
              <VavaBrandLogo variant="long" className="h-8 w-auto mx-auto" />
              <p className="text-[12.5px] text-[#566E74] leading-relaxed text-left">
                VAVARISE là nền tảng đặt lịch làm đẹp &amp; chăm sóc sức khỏe tại nhà chuẩn chuyên viên, giúp Kỹ thuật viên chủ động thời gian và tăng thu nhập bền vững.
              </p>
              <div className="p-3 rounded-xl bg-[#f9f9f9] text-left text-[12px] text-[#566E74] space-y-1">
                <p className="font-extrabold text-[#17252A]">CÔNG TY TNHH POLARIS INNOVATION VIỆT NAM</p>
                <p>Mã số DN: 0319022238 · TP. Thủ Đức, TP.HCM</p>
                <p>Email: support@vavarise.com</p>
              </div>
            </div>
          )}

          {s26Tab === 'lang' && (
            <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
              {APP_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    onChangeLanguage(l.code);
                    onToast(`Đã chuyển ngôn ngữ: ${l.label}`);
                  }}
                  className="w-full px-4 py-4 flex items-center justify-between cursor-pointer hover:bg-[#f9f9f9]"
                >
                  <div className="text-left">
                    <p className="text-[13.5px] font-bold text-[#17252A]">{l.label}</p>
                    <p className="text-[11px] text-[#748C92]">{l.region}</p>
                  </div>
                  {language === l.code && <Check className="w-4 h-4 text-[#16ADA8]" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // S27: Ví Hoa hồng & Nạp tiền KTV (wallet + recharge + recharge-log)
  if (screenId === 'S27') {
    const parsedRecharge = Math.max(0, Number(rechargeAmt.replace(/\D/g, '')) || 0);

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Ví Hoa hồng & Nạp tiền" onBack={onBack} tealMode />
        <div className="bg-white border-b border-[#eeeeee] px-3 py-2 grid grid-cols-3 gap-2 shrink-0">
          {[
            { id: 'wallet' as const, label: 'Hoa hồng' },
            { id: 'recharge' as const, label: 'Nạp tiền KTV' },
            { id: 'logs' as const, label: 'Lịch sử nạp' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setS27Tab(t.id);
                setRechargeSuccessAmt(null);
              }}
              className={`py-2 rounded-xl text-[11.5px] font-extrabold cursor-pointer ${
                s27Tab === t.id
                  ? 'bg-[#1bd7d2] text-white'
                  : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {s27Tab === 'wallet' && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-[#ff2442] to-[#ff2442] text-white space-y-3 shadow-md"
              >
                <div className="animate-vava-shimmer absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
                <div className="flex items-center justify-between gap-2 relative z-10">
                  <span className="text-[11.5px] font-bold uppercase text-white/85 truncate">
                    Số dư Ví Hoa hồng KTV
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onNavigate('S04')}
                    className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2] text-[#16ada8] text-[11px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Rút Bank
                  </motion.button>
                </div>
                <p className="relative z-10 text-[27px] font-extrabold tabular-nums">
                  {formatVnd(commissionBalance)}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/20 text-[11.5px] relative z-10">
                  <div>
                    <p className="text-white/80">Ví thu nhập chính</p>
                    <p className="font-extrabold tabular-nums">{formatVnd(svcBalance)}</p>
                  </div>
                  <div>
                    <p className="text-white/80">Hoa hồng đang chờ</p>
                    <p className="font-extrabold tabular-nums">245.000 đ</p>
                  </div>
                </div>
              </motion.div>

              <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
                <p className="text-[13px] font-extrabold text-[#17252A]">Biến động hoa hồng</p>
                {[
                  { label: 'Thưởng giới thiệu KTV Thảo Vy', val: '+180.000 đ', time: 'Hôm nay · 10:15' },
                  { label: 'Hoa hồng đơn phân phối #VAVA9281', val: '+95.000 đ', time: 'Hôm qua · 19:30' },
                  { label: 'Thưởng đạt mốc 100 đơn tháng', val: '+500.000 đ', time: '15/11/2026' },
                ].map((r, i) => (
                  <div
                    key={i}
                    className="py-2 border-t border-[#f9f9f9] first:border-t-0 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[12.5px] font-bold text-[#17252A]">{r.label}</p>
                      <p className="text-[11px] text-[#748C92]">{r.time}</p>
                    </div>
                    <span className="text-[13px] font-extrabold text-[#16ADA8] tabular-nums">
                      {r.val}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {s27Tab === 'recharge' && (
            rechargeSuccessAmt ? (
              <div className="p-6 rounded-3xl bg-white border border-[#eeeeee] text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-[#EFFBFB] text-[#16ADA8] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <p className="text-[16px] font-extrabold text-[#17252A]">Nạp tiền thành công</p>
                <p className="text-[22px] font-extrabold text-[#ff2442] tabular-nums">
                  +{formatVnd(rechargeSuccessAmt)}
                </p>
                <p className="text-[12px] text-[#566E74]">Số dư đã được cộng vào Ví KTV qua Chuyển khoản QR.</p>
                <button
                  type="button"
                  onClick={() => {
                    setRechargeSuccessAmt(null);
                    setS27Tab('logs');
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13px] cursor-pointer"
                >
                  Xem lịch sử nạp tiền
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-4">
                <p className="text-[13px] font-extrabold text-[#17252A]">Chọn hoặc nhập số tiền nạp</p>
                <input
                  type="text"
                  inputMode="numeric"
                  value={rechargeAmt}
                  onChange={(e) => setRechargeAmt(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-12 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[20px] font-extrabold text-[#16ADA8] tabular-nums outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  {[100000, 200000, 500000, 1000000, 2000000, 5000000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setRechargeAmt(String(v))}
                      className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer tabular-nums ${
                        parsedRecharge === v
                          ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                          : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                      }`}
                    >
                      {formatVnd(v)}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={parsedRecharge < 50000}
                  onClick={() => {
                    onRechargeSvcWallet(parsedRecharge);
                    setRechargeSuccessAmt(parsedRecharge);
                  }}
                  className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[13.5px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
                >
                  Xác nhận nạp tiền (Chuyển khoản QR)
                </button>
              </div>
            )
          )}

          {s27Tab === 'logs' &&
            svcRechargeHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between"
              >
                <div>
                  <p className="text-[13px] font-extrabold text-[#17252A]">Nạp tiền Ví KTV</p>
                  <p className="text-[11px] text-[#748C92]">{item.time}</p>
                </div>
                <div className="text-right">
                  <p className="text-[14px] font-extrabold text-[#16ADA8] tabular-nums">
                    +{formatVnd(item.amount)}
                  </p>
                  <p className="text-[11px] font-semibold text-[#566E74]">{item.status}</p>
                </div>
              </div>
            ))}
        </div>
      </div>
    );
  }

  // S28: Tiếp thị, Phân phối, Đội ngũ, Mua VIP & Bảng xếp hạng
  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader title="Tiếp thị, Phân phối & VIP" onBack={onBack} tealMode />
      <div className="bg-white border-b border-[#eeeeee] px-3 py-2 grid grid-cols-4 gap-1 shrink-0">
        {[
          { id: 'marketing' as const, label: 'Tiếp thị' },
          { id: 'team' as const, label: 'Đội ngũ' },
          { id: 'vip' as const, label: 'Gói VIP' },
          { id: 'ranking' as const, label: 'Xếp hạng' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setS28Tab(t.id)}
            className={`py-2 px-1 rounded-xl text-[11px] font-extrabold cursor-pointer whitespace-nowrap truncate transition-colors ${
              s28Tab === t.id
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {s28Tab === 'marketing' && (
          <>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white space-y-3">
              <p className="text-[12px] font-bold uppercase text-white/85">Hiệu quả tiếp thị tháng 11</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-xl bg-white/15">
                  <p className="text-[17px] font-extrabold tabular-nums">1.280</p>
                  <p className="text-[10.5px]">Lượt xem</p>
                </div>
                <div className="p-2 rounded-xl bg-white/15">
                  <p className="text-[17px] font-extrabold tabular-nums">44</p>
                  <p className="text-[10.5px]">Đơn đặt</p>
                </div>
                <div className="p-2 rounded-xl bg-white/15">
                  <p className="text-[17px] font-extrabold tabular-nums">18.4M</p>
                  <p className="text-[10.5px]">Doanh thu</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
              <p className="text-[13px] font-extrabold text-[#17252A]">Công cụ tăng đơn nhanh</p>
              {[
                { label: 'Phát hành Mã giảm giá KTV', desc: 'Tăng 35% tỷ lệ khách đặt mới', to: 'S21' as const },
                { label: 'Đăng bài Moment tác phẩm', desc: 'Hiển thị trên Bảng tin Khám phá', to: 'S20' as const },
                { label: 'Mở rộng cự ly nhận đơn', desc: 'Tiếp cận thêm khách ở quận lân cận', to: 'S08' as const },
              ].map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => onNavigate(tool.to)}
                  className="w-full p-3 rounded-[20px] bg-[#f9f9f9] border border-[#eeeeee] flex items-center justify-between text-left cursor-pointer hover:border-[#16ADA8]"
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-[12.5px] font-extrabold text-[#16ada8] truncate">{tool.label}</p>
                    <p className="text-[11px] text-[#566E74] truncate">{tool.desc}</p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-[#1bd7d2] text-white text-[11px] font-extrabold whitespace-nowrap shrink-0">
                    Mở ›
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {s28Tab === 'team' && (
          <>
            <div className="p-4 rounded-2xl bg-gradient-to-r from-[#ff2442] to-[#ff2442] text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-white/85">Trung tâm phân phối</p>
                <p className="text-[20px] font-extrabold tabular-nums">
                  {svcTeam.length} thành viên đội ngũ
                </p>
                <p className="text-[11.5px] text-white/90">
                  Hoa hồng tích lũy: {formatVnd(commissionBalance)}
                </p>
              </div>
              <Users className="w-8 h-8 text-white/85" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'direct' as const, label: 'Trực tiếp (F1)' },
                { id: 'indirect' as const, label: 'Gián tiếp (F2)' },
              ].map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => setTeamTier(tr.id)}
                  className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
                    teamTier === tr.id
                      ? 'bg-[#1bd7d2] text-white'
                      : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
                  }`}
                >
                  {tr.label}
                </button>
              ))}
            </div>

            {svcTeam
              .filter((m) => m.tier === teamTier)
              .map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between"
                >
                  <div>
                    <p className="text-[13px] font-extrabold text-[#17252A]">{m.name}</p>
                    <p className="text-[11px] text-[#748C92]">
                      Tham gia {m.joinedAt} · {m.ordersCount} đơn
                    </p>
                  </div>
                  <span className="text-[13px] font-extrabold text-[#16ADA8] tabular-nums">
                    +{formatVnd(m.commissionEarned)}
                  </span>
                </div>
              ))}
          </>
        )}

        {s28Tab === 'vip' && (
          <div className="space-y-3">
            {[
              { id: 'vip-1m', title: 'Gói KTV Ưu tiên 1 Tháng', price: 299000, desc: 'Hiển thị top đầu khu vực + huy hiệu KTV Nổi bật' },
              { id: 'vip-3m', title: 'Gói KTV Chuyên nghiệp 3 Tháng', price: 790000, desc: 'Ưu tiên ghép đơn giờ vàng + giảm 2% phí nền tảng' },
              { id: 'vip-1y', title: 'Gói Đối tác Vàng 1 Năm', price: 2490000, desc: 'Toàn bộ quyền lợi VIP + banner quảng bá miễn phí' },
            ].map((plan, idx) => {
              const owned = activeVipPlan === plan.id;
              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.05 }}
                  className={`p-4 rounded-2xl bg-white border space-y-2 ${
                    owned ? 'border-[#ff2442] bg-[#FFF8F4]' : 'border-[#eeeeee]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13.5px] font-extrabold text-[#17252A] leading-snug min-w-0">
                      {plan.title}
                    </p>
                    <p className="text-[14.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap shrink-0">
                      {formatVnd(plan.price)}
                    </p>
                  </div>
                  <p className="text-[12px] text-[#566E74]">{plan.desc}</p>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      setActiveVipPlan(plan.id);
                      onToast(`Đã kích hoạt ${plan.title}!`);
                    }}
                    className={`w-full h-10 rounded-xl font-extrabold text-[12.5px] cursor-pointer ${
                      owned
                        ? 'bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8]'
                        : 'bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white'
                    }`}
                  >
                    {owned ? '✓ Đang kích hoạt' : 'Kích hoạt gói VIP'}
                  </motion.button>
                </motion.div>
              );
            })}
          </div>
        )}

        {s28Tab === 'ranking' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#ff2442] to-[#ff2442] text-white flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase text-white/85">Bảng xếp hạng tháng 11</p>
                <p className="text-[16.5px] font-extrabold truncate">Top Kỹ thuật viên xuất sắc</p>
              </div>
              <Award className="w-8 h-8 text-white shrink-0" />
            </div>

            {SVC_RANKING_LIST.map((r, idx) => (
              <motion.div
                key={r.rank}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.04 }}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    className={`w-8 h-8 rounded-xl font-extrabold text-[13px] flex items-center justify-center shrink-0 ${
                      r.rank === 1
                        ? 'bg-[#ff2442] text-white'
                        : r.rank === 2
                          ? 'bg-[#16ADA8] text-white'
                          : 'bg-[#EFFBFB] text-[#16ada8]'
                    }`}
                  >
                    #{r.rank}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold text-[#17252A] truncate">{r.name}</p>
                    <p className="text-[11px] text-[#566E74] truncate">
                      {r.specialty} · {r.orders} đơn
                    </p>
                  </div>
                </div>
                <p className="text-[12.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap shrink-0">
                  {formatVnd(r.revenue)}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
