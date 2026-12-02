import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Ban,
  Bell,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Hash,
  Heart,
  Image as ImageIcon,
  Lock,
  LogOut,
  MapPin,
  MessageCircle,
  Play,
  Plus,
  ReceiptText,
  SendHorizontal,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Tag,
  Ticket,
  Trash2,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import {
  COUNTRY_DIAL_CODES,
  formatVnd,
  maskReviewerName,
  TECHNICIANS,
  VAVA_PRODUCT_PHOTOS,
} from '../../../data/appMockData';
import {
  AppNotification,
  CategoryKey,
  ChatConversation,
  OrderItem,
  ScreenId,
  SvcBlacklistGuest,
  SvcCouponItem,
  SvcMomentPost,
} from '../../../types/app';
import { MobilePageHeader, TechAvatar, VavaBrandLogo } from '../VavaArt';

interface SvcExtendedScreensProps {
  screenId:
    | 'S00'
    | 'S11'
    | 'S12'
    | 'S13'
    | 'S14'
    | 'S15'
    | 'S16'
    | 'S17'
    | 'S18'
    | 'S19'
    | 'S20'
    | 'S21'
    | 'S22';
  svcProfile: {
    realName: string;
    nickname: string;
    phone: string;
    gender: 'Nam' | 'Nữ';
    birthday: string;
    idNumber: string;
    categories: CategoryKey[];
    startYear: string;
    city: string;
    address: string;
  };
  onUpdateSvcProfile: (
    patch: Partial<{
      realName: string;
      nickname: string;
      phone: string;
      gender: 'Nam' | 'Nữ';
      birthday: string;
      idNumber: string;
      categories: CategoryKey[];
      startYear: string;
      city: string;
      address: string;
    }>
  ) => void;
  orders: OrderItem[];
  onReplenishOrder: (orderId: string, extraMinutes: number, extraFee: number) => void;
  chats: ChatConversation[];
  onSelectChatTech: (techId: string) => void;
  notifications: AppNotification[];
  svcCoupons: SvcCouponItem[];
  onAddSvcCoupon: (coupon: Omit<SvcCouponItem, 'id' | 'claimedQty'>) => void;
  svcMoments: SvcMomentPost[];
  onToggleLikeMoment: (id: string) => void;
  onAddMomentComment: (id: string, text: string) => void;
  onCreateMoment: (post: { topic: string; content: string; tags: string[]; imageUrl?: string }) => void;
  blacklist: SvcBlacklistGuest[];
  onRemoveBlacklist: (id: string) => void;
  onAddBlacklist: (guest: Omit<SvcBlacklistGuest, 'id' | 'date'>) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onSwitchToCus: () => void;
  onSvcLoginSuccess?: () => void;
  onSvcLogout?: () => void;
  onToast: (msg: string) => void;
}

export const SvcExtendedScreens: React.FC<SvcExtendedScreensProps> = ({
  screenId,
  svcProfile,
  onUpdateSvcProfile,
  orders,
  onReplenishOrder,
  chats,
  onSelectChatTech,
  notifications,
  svcCoupons,
  onAddSvcCoupon,
  svcMoments,
  onToggleLikeMoment,
  onAddMomentComment,
  onCreateMoment,
  blacklist,
  onRemoveBlacklist,
  onAddBlacklist,
  onNavigate,
  onBack,
  onSwitchToCus,
  onSvcLoginSuccess,
  onSvcLogout,
  onToast,
}) => {
  // S00 Login states (matching s1 Figma + staging 990001002 / Abc@123456)
  const [loginRoleType, setLoginRoleType] = useState<'ktv' | 'ncc'>('ktv');
  const [loginDialCode, setLoginDialCode] = useState('+84');
  const [loginPhone, setLoginPhone] = useState('990001002');
  const [loginPass, setLoginPass] = useState('Abc@123456');
  const [loginShowPass, setLoginShowPass] = useState(false);
  const [loginAgree, setLoginAgree] = useState(true);
  const [dialPickerOpen, setDialPickerOpen] = useState(false);
  const [dialQuery, setDialQuery] = useState('');
  const [captchaOpen, setCaptchaOpen] = useState(false);
  const [captchaSlider, setCaptchaSlider] = useState(14);
  const CAPTCHA_TARGET = 72;

  // S11 Register states
  const [dialCode, setDialCode] = useState('+84');
  const [regPhone, setRegPhone] = useState('');
  const [regOtp, setRegOtp] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regInvite, setRegInvite] = useState('');
  const [regAgeOk, setRegAgeOk] = useState(true);
  const [regTermsOk, setRegTermsOk] = useState(true);
  const [showPass, setShowPass] = useState(false);

  // S12 Verify states
  const [vRealName, setVRealName] = useState(svcProfile.realName);
  const [vNickname, setVNickname] = useState(svcProfile.nickname);
  const [vIdNum, setVIdNum] = useState(svcProfile.idNumber);
  const [vGender, setVGender] = useState<'Nam' | 'Nữ'>(svcProfile.gender);
  const [vBirth, setVBirth] = useState(svcProfile.birthday);
  const [vCats, setVCats] = useState<CategoryKey[]>(svcProfile.categories);
  const [vStartYear, setVStartYear] = useState(svcProfile.startYear);

  // S13 Settings states
  const [cacheMb, setCacheMb] = useState(18);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  // S14 Info & Avatar
  const [infoNick, setInfoNick] = useState(svcProfile.nickname);
  const [infoGender, setInfoGender] = useState<'Nam' | 'Nữ'>(svcProfile.gender);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  // S15 Change / Forgot Password
  const [pwdMode, setPwdMode] = useState<'change' | 'forgot'>('change');
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');

  // S16 Replenish order
  const [repOrderId, setRepOrderId] = useState(orders[0]?.id ?? '');
  const [repAmount, setRepAmount] = useState('150000');
  const [repMinutes, setRepMinutes] = useState('30');

  // S17 Inbox tabs
  const [inboxTab, setInboxTab] = useState<'chat' | 'notify'>('chat');

  // S18 Support chat
  const [supportDraft, setSupportDraft] = useState('');
  const [supportPanel, setSupportPanel] = useState<'none' | 'emoji' | 'tools'>('none');
  const [supportMsgs, setSupportMsgs] = useState<
    { id: string; sender: 'svc' | 'support'; text: string; time: string }[]
  >([
    {
      id: 'sup-1',
      sender: 'support',
      text: 'Chào KTV! Đội hỗ trợ Vavarise trực 08:00–22:00. Bạn cần hỗ trợ đơn hàng, cự ly hay đối soát ví ạ?',
      time: '14:20',
    },
    {
      id: 'sup-2',
      sender: 'svc',
      text: 'Mình muốn kiểm tra trạng thái hoàn tất đơn #VAVA26112001.',
      time: '14:21',
    },
    {
      id: 'sup-3',
      sender: 'support',
      text: 'Hệ thống đã xác nhận cọc 100.000đ cho đơn #VAVA26112001. Khi hoàn tất chụp ảnh check-in, tiền thu nhập sẽ cộng tự động vào Ví KTV nhé!',
      time: '14:22',
    },
  ]);

  // S19 Evaluations
  const [evalTab, setEvalTab] = useState<'fromGuest' | 'toGuest'>('fromGuest');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Lịch sự', 'Đúng giờ', 'Thân thiện']);
  const [guestNote, setGuestNote] = useState('');

  // S20 Community Moments
  const [momentTab, setMomentTab] = useState<'feed' | 'reels' | 'post' | 'notify'>('feed');
  const [activeMomentId, setActiveMomentId] = useState<string | null>(null);
  const [momentTopicFilter, setMomentTopicFilter] = useState<string>('all');
  const [storyAuthorName, setStoryAuthorName] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState('');
  const [postMediaType, setPostMediaType] = useState<'image' | 'video'>('image');
  const [postContent, setPostContent] = useState('');
  const [postTopic, setPostTopic] = useState('#MóngĐẹpTạiNhà');
  const [postPhotoKey, setPostPhotoKey] = useState<keyof typeof VAVA_PRODUCT_PHOTOS>('nails');
  const [postServiceTag, setPostServiceTag] = useState('Sơn gel mắt mèo · 380K');
  const [savedMoments, setSavedMoments] = useState<Record<string, boolean>>({});

  // S21 Coupons
  const [couponTab, setCouponTab] = useState<'active' | 'pending' | 'expired'>('active');
  const [addCouponOpen, setAddCouponOpen] = useState(false);
  const [cpTitle, setCpTitle] = useState('');
  const [cpMin, setCpMin] = useState('300000');
  const [cpDiscount, setCpDiscount] = useState('50000');
  const [cpQty, setCpQty] = useState('50');

  // S22 Blacklist
  const [newBlName, setNewBlName] = useState('');
  const [newBlPhone, setNewBlPhone] = useState('');
  const [newBlReason, setNewBlReason] = useState('Hủy sát giờ nhiều lần');

  // S00: Đăng nhập Kỹ thuật viên / Nhà cung cấp (s1 Figma)
  if (screenId === 'S00') {
    const cleanPhone = loginPhone.replace(/\D/g, '');
    const filteredDials = COUNTRY_DIAL_CODES.filter(
      (c) =>
        c.country.toLowerCase().includes(dialQuery.toLowerCase()) ||
        c.code.includes(dialQuery) ||
        c.iso.toLowerCase().includes(dialQuery.toLowerCase())
    );
    const captchaMatched = Math.abs(captchaSlider - CAPTCHA_TARGET) <= 6;

    const handleTriggerLogin = () => {
      if (cleanPhone.length < 9) {
        onToast('Vui lòng nhập số điện thoại hợp lệ (tối thiểu 9 số)');
        return;
      }
      if (loginPass.length < 6) {
        onToast('Mật khẩu phải có ít nhất 6 ký tự');
        return;
      }
      if (!loginAgree) {
        onToast('Vui lòng đồng ý Thỏa thuận người dùng & Chính sách bảo mật');
        return;
      }
      setCaptchaSlider(14);
      setCaptchaOpen(true);
    };

    const handleCompleteCaptcha = () => {
      setCaptchaOpen(false);
      onSvcLoginSuccess?.();
      onToast(
        loginRoleType === 'ktv'
          ? `Đăng nhập KTV (${loginDialCode} ${cleanPhone}) thành công!`
          : `Đăng nhập Nhà cung cấp (${loginDialCode} ${cleanPhone}) thành công!`
      );
      onNavigate('S01');
    };

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9] overflow-hidden">
        {/* Top Teal Curve Hero */}
        <div className="bg-gradient-to-br from-[#1bd7d2] via-[#16ada8] to-[#0f9591] px-6 pt-4 pb-8 text-white rounded-b-[32px] shadow-sm relative">
          <div className="flex items-center justify-between mb-3">
            <div className="px-3 py-1 rounded-xl bg-white/95 shadow-xs">
              <VavaBrandLogo variant="long" className="h-5 w-auto" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('S26')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-white/20 text-[11px] font-bold text-white cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Tiếng Việt</span>
            </button>
          </div>
          <h2 className="text-[20px] font-extrabold tracking-tight">Đăng nhập tài khoản</h2>
          <p className="text-[11.5px] text-white/90 mt-0.5">
            Cổng Kỹ thuật viên &amp; Nhà cung cấp VAVARise Tech
          </p>
        </div>

        {/* Main Form Card */}
        <div className="flex-1 overflow-y-auto px-4 -mt-4 pb-6 space-y-4">
          <div className="p-4 rounded-3xl bg-white border border-[#eeeeee] shadow-sm space-y-4">
            {/* Avatar Role Toggle: Kỹ thuật viên vs Nhà cung cấp */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#EFFBFB] border border-[#eeeeee]">
              {[
                { key: 'ktv' as const, label: 'Kỹ thuật viên', sub: 'Nhận đơn tận nơi' },
                { key: 'ncc' as const, label: 'Nhà cung cấp', sub: 'Quản lý chi nhánh' },
              ].map((role) => {
                const active = loginRoleType === role.key;
                return (
                  <button
                    key={role.key}
                    type="button"
                    onClick={() => setLoginRoleType(role.key)}
                    className={`py-2 px-3 rounded-xl text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1bd7d2] text-white shadow-xs'
                        : 'bg-white border border-[#1bd7d2]/55 text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    <p className="text-[12.5px] font-extrabold leading-tight">{role.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-white/90' : 'text-[#16ada8]/80'
                      }`}
                    >
                      {role.sub}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Phone + Country Dial Code */}
            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Số điện thoại
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDialPickerOpen(true)}
                  className="h-11 px-3 rounded-[20px] bg-white border border-[#1bd7d2]/65 text-[13px] font-extrabold text-[#16ada8] flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[#effbfb]"
                >
                  <span className="tabular-nums">{loginDialCode}</span>
                  <span className="text-[10px]">▾</span>
                </button>
                <input
                  type="tel"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Vui lòng nhập số điện thoại"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold text-[#17252A] outline-none focus:border-[#16ADA8] tabular-nums"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  type={loginShowPass ? 'text' : 'password'}
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Vui lòng nhập mật khẩu"
                  className="w-full h-11 pl-3 pr-10 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold text-[#17252A] outline-none focus:border-[#16ADA8]"
                />
                <button
                  type="button"
                  onClick={() => setLoginShowPass((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566E74] cursor-pointer"
                >
                  {loginShowPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Utility links: Đổi ngôn ngữ & Quên mật khẩu */}
            <div className="flex items-center justify-between text-[12px] font-bold">
              <button
                type="button"
                onClick={() => onNavigate('S11')}
                className="text-[#16ada8] cursor-pointer"
              >
                Đăng ký tài khoản KTV
              </button>
              <button
                type="button"
                onClick={() => {
                  setPwdMode('forgot');
                  onNavigate('S15');
                }}
                className="text-[#16ada8] cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>

            {/* Primary Login Button */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={handleTriggerLogin}
              className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14.5px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer"
            >
              Đăng nhập
            </motion.button>

            {/* Agreement Checkbox (clean link, no broken https://https://) */}
            <label className="flex items-start gap-2 text-[11.5px] text-[#566E74] cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={loginAgree}
                onChange={(e) => setLoginAgree(e.target.checked)}
                className="mt-0.5 accent-[#16ADA8]"
              />
              <span className="leading-relaxed">
                Tôi đã đọc và đồng ý với{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('S26')}
                  className="text-[#16ADA8] font-bold underline cursor-pointer"
                >
                  Thỏa thuận người dùng
                </button>{' '}
                và{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('S26')}
                  className="text-[#16ADA8] font-bold underline cursor-pointer"
                >
                  Chính sách bảo mật
                </button>
              </span>
            </label>
          </div>

          {/* Demo Hint Strip */}
          <div className="p-3 rounded-2xl bg-[#EFFBFB] border border-[#eeeeee] flex items-center justify-between gap-2 text-[11.5px]">
            <div>
              <p className="font-extrabold text-[#16ada8]">Tài khoản KTV Staging sẵn dùng</p>
              <p className="text-[#566E74] font-mono text-[11px]">990001002 · Abc@123456</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginPhone('990001002');
                setLoginPass('Abc@123456');
                onToast('Đã điền tài khoản KTV demo');
              }}
              className="px-3 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-extrabold text-[11px] shrink-0 cursor-pointer"
            >
              Điền nhanh
            </button>
          </div>
        </div>

        {/* Country Dial Code Modal (Biến thể s1 - Popup chọn mã vùng) */}
        <AnimatePresence>
          {dialPickerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/50 backdrop-blur-[2px] flex flex-col justify-end"
              onClick={() => setDialPickerOpen(false)}
            >
              <motion.div
                initial={{ y: 240 }}
                animate={{ y: 0 }}
                exit={{ y: 240 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-t-3xl p-4 space-y-3 max-h-[70%] flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[14.5px] font-extrabold text-[#17252A]">Chọn mã vùng quốc gia</p>
                  <button
                    type="button"
                    onClick={() => setDialPickerOpen(false)}
                    className="w-7 h-7 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4 text-[#566E74]" />
                  </button>
                </div>
                <input
                  type="text"
                  value={dialQuery}
                  onChange={(e) => setDialQuery(e.target.value)}
                  placeholder="Tìm quốc gia hoặc mã vùng (+84, VN...)"
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none focus:border-[#16ADA8]"
                />
                <div className="overflow-y-auto divide-y divide-[#f9f9f9]">
                  {filteredDials.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setLoginDialCode(c.code);
                        setDialPickerOpen(false);
                      }}
                      className="w-full py-3 px-2 flex items-center justify-between hover:bg-[#f9f9f9] cursor-pointer text-[13px]"
                    >
                      <span className="font-semibold text-[#17252A]">
                        {c.country} ({c.iso})
                      </span>
                      <span className="font-mono font-extrabold text-[#16ADA8]">{c.code}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Slide Captcha Verification Modal (Biến thể s1 - Popup captcha trượt) */}
        <AnimatePresence>
          {captchaOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-center justify-center p-6"
              onClick={() => setCaptchaOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-4 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[14px] font-extrabold text-[#17252A]">
                    Xác minh bảo mật KTV
                  </p>
                  <button
                    type="button"
                    onClick={() => setCaptchaOpen(false)}
                    className="w-7 h-7 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4 text-[#566E74]" />
                  </button>
                </div>

                {/* Puzzle Image Area */}
                <div className="relative h-32 rounded-2xl overflow-hidden border border-[#eeeeee] bg-[#123A38]">
                  <img
                    src={VAVA_PRODUCT_PHOTOS.nails}
                    alt="Xác minh bảo mật"
                    className="w-full h-full object-cover opacity-80"
                  />
                  {/* Target cutout */}
                  <div
                    style={{ left: `${CAPTCHA_TARGET}%` }}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-lg border-2 border-dashed border-white bg-[#17252A]/60"
                  />
                  {/* Moving piece */}
                  <div
                    style={{ left: `${captchaSlider}%` }}
                    className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-lg border-2 shadow-lg flex items-center justify-center transition-colors ${
                      captchaMatched
                        ? 'border-[#1BD7D2] bg-[#16ADA8]/90 text-white'
                        : 'border-[#ff2442] bg-[#ff2442]/90 text-white'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={captchaSlider}
                    onChange={(e) => setCaptchaSlider(Number(e.target.value))}
                    className="w-full accent-[#16ADA8] cursor-pointer"
                  />
                  <p className="text-center text-[11.5px] font-bold text-[#566E74]">
                    {captchaMatched
                      ? 'Đã khớp vị trí! Bấm Xác nhận để đăng nhập.'
                      : 'Kéo thanh trượt để ghép mảnh vào ô nét đứt'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!captchaMatched}
                  onClick={handleCompleteCaptcha}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] disabled:opacity-45 cursor-pointer"
                >
                  Xác nhận &amp; Vào đơn hàng
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S11: Đăng ký KTV mới
  if (screenId === 'S11') {
    const cleanPhone = regPhone.replace(/\D/g, '');
    const canSubmit =
      cleanPhone.length >= 9 &&
      regOtp.length >= 4 &&
      regPass.length >= 6 &&
      regPass === regConfirm &&
      regAgeOk &&
      regTermsOk;

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Đăng ký Kỹ thuật viên" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white p-2 shrink-0">
              <VavaBrandLogo variant="square" className="w-full h-full" />
            </div>
            <div>
              <p className="text-[14.5px] font-extrabold">Gia nhập đội ngũ Vavarise</p>
              <p className="text-[11.5px] text-white/90">
                Chủ động khung giờ · Thu nhập minh bạch · Rút tiền Ngân hàng 0đ phí
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Số điện thoại
              </label>
              <div className="flex items-center gap-2">
                <select
                  value={dialCode}
                  onChange={(e) => setDialCode(e.target.value)}
                  className="h-11 max-w-[104px] px-2 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12px] font-bold text-[#16ada8] outline-none shrink-0"
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} {c.iso}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="961 234 002"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold outline-none focus:border-[#16ADA8] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mã xác minh OTP
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={regOtp}
                  onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập mã 6 số"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13.5px] font-bold outline-none focus:border-[#16ADA8]"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    setRegOtp('261088');
                    onToast('Đã gửi mã OTP 261088 về SĐT của bạn');
                  }}
                  className="px-3 h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[11.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lấy mã OTP
                </motion.button>
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mật khẩu (tối thiểu 6 ký tự)
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="Vui lòng nhập mật khẩu"
                  className="w-full h-11 pl-3 pr-10 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] outline-none focus:border-[#16ADA8]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#748C92] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Xác nhận mật khẩu
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={regConfirm}
                onChange={(e) => setRegConfirm(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] outline-none focus:border-[#16ADA8]"
              />
              {regConfirm && regConfirm !== regPass && (
                <p className="mt-1 text-[11px] font-semibold text-[#ff2442]">
                  Mật khẩu xác nhận chưa trùng khớp
                </p>
              )}
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mã giới thiệu (không bắt buộc)
              </label>
              <input
                type="text"
                value={regInvite}
                onChange={(e) => setRegInvite(e.target.value.toUpperCase())}
                placeholder="VD: VAVA2026"
                className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13px] outline-none"
              />
            </div>

            <div className="space-y-2 pt-1 text-[11.5px] text-[#566E74]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regAgeOk}
                  onChange={(e) => setRegAgeOk(e.target.checked)}
                  className="accent-[#16ADA8] w-4 h-4"
                />
                <span>Tôi xác nhận đã đủ 18 tuổi trở lên</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regTermsOk}
                  onChange={(e) => setRegTermsOk(e.target.checked)}
                  className="accent-[#16ADA8] w-4 h-4"
                />
                <span>
                  Tôi đồng ý{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('S26')}
                    className="text-[#16ADA8] font-bold underline cursor-pointer"
                  >
                    Thỏa thuận người dùng &amp; Quy chế KTV
                  </button>
                </span>
              </label>
            </div>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => {
                onUpdateSvcProfile({ phone: `${dialCode} ${cleanPhone}` });
                onToast('Đăng ký tài khoản KTV thành công! Tiếp tục xác minh hồ sơ.');
                onNavigate('S12');
              }}
              className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
            >
              Đăng ký &amp; Tiếp tục xác minh
            </button>
          </div>
        </div>
      </div>
    );
  }

  // S12: Kỹ thuật viên xác minh (masterAuth)
  if (screenId === 'S12') {
    const toggleCat = (cat: CategoryKey) => {
      setVCats((prev) =>
        prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
      );
    };

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Kỹ thuật viên xác minh" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Họ và tên</label>
                <input
                  type="text"
                  value={vRealName}
                  onChange={(e) => setVRealName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold outline-none focus:border-[#16ADA8]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Biệt danh</label>
                <input
                  type="text"
                  value={vNickname}
                  onChange={(e) => setVNickname(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold outline-none focus:border-[#16ADA8]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#566E74] mb-1">
                Số CCCD / CMND định danh
              </label>
              <input
                type="text"
                value={vIdNum}
                onChange={(e) => setVIdNum(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13px] font-bold outline-none focus:border-[#16ADA8]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Giới tính</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Nữ', 'Nam'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setVGender(g)}
                      className={`h-10 rounded-xl text-[12.5px] font-bold border cursor-pointer ${
                        vGender === g
                          ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                          : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">Ngày sinh</label>
                <input
                  type="text"
                  value={vBirth}
                  onChange={(e) => setVBirth(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] font-bold tabular-nums outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#566E74] mb-2">
                Chọn danh mục dịch vụ hành nghề
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'nails' as const, label: 'Làm móng' },
                  { id: 'makeup' as const, label: 'Trang điểm & Làm tóc' },
                  { id: 'spa' as const, label: 'Spa & Massage' },
                  { id: 'eyelash' as const, label: 'Nối mi' },
                ].map((cat) => {
                  const active = vCats.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCat(cat.id)}
                      className={`py-2 px-3 rounded-xl border text-[12px] font-bold cursor-pointer transition-colors ${
                        active
                          ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                          : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">
                  Năm bắt đầu nghề
                </label>
                <input
                  type="text"
                  value={vStartYear}
                  onChange={(e) => setVStartYear(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold tabular-nums outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#566E74] mb-1">
                  Địa chỉ hoạt động
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('S25')}
                  className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12px] font-bold text-[#16ada8] text-left truncate cursor-pointer"
                >
                  {svcProfile.city} · Chỉnh sửa ›
                </button>
              </div>
            </div>
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => {
              onUpdateSvcProfile({
                realName: vRealName.trim() || svcProfile.realName,
                nickname: vNickname.trim() || svcProfile.nickname,
                idNumber: vIdNum.trim(),
                gender: vGender,
                birthday: vBirth,
                categories: vCats,
                startYear: vStartYear,
              });
              onToast('Đã gửi hồ sơ xác minh KTV! Đang kiểm tra trạng thái duyệt.');
              onNavigate('S23');
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            Gửi hồ sơ xác minh
          </button>
        </footer>
      </div>
    );
  }

  // S13: Cài đặt hệ thống KTV (setting)
  if (screenId === 'S13') {
    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Cài đặt hệ thống" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] flex flex-col items-center text-center gap-2">
            <VavaBrandLogo variant="long" className="h-7 w-auto" />
            <p className="text-[13px] font-extrabold text-[#17252A]">VAVARise Tech Portal</p>
            <p className="text-[11.5px] text-[#566E74]">Phiên bản ứng dụng KTV · v1.0.2</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setCacheMb(0);
                onToast('Đã dọn dẹp 18 MB bộ nhớ đệm cục bộ');
              }}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#f9f9f9] cursor-pointer"
            >
              <span className="text-[13px] font-semibold text-[#17252A]">Bộ nhớ đệm cục bộ</span>
              <span className="text-[12px] font-bold text-[#16ADA8] tabular-nums">
                {cacheMb} MB · Xóa
              </span>
            </button>
            {[
              { label: 'Về chúng tôi (Vavarise)', to: 'S26' as const },
              { label: 'Đổi ngôn ngữ hiển thị', to: 'S26' as const },
              { label: 'Đổi mật khẩu đăng nhập', to: 'S15' as const },
              { label: 'Thỏa thuận & Chính sách bảo mật', to: 'S26' as const },
              { label: 'Hủy tài khoản vĩnh viễn', to: 'C40' as const },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={() => onNavigate(row.to)}
                className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#f9f9f9] cursor-pointer"
              >
                <span className="text-[13px] font-semibold text-[#17252A]">{row.label}</span>
                <ChevronRight className="w-4 h-4 text-[#8BA3A8]" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] flex items-center justify-center gap-2 cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất tài khoản KTV</span>
          </button>

          <p className="text-center text-[11px] text-[#748C92]">
            VAVARise Tech · Copyright 2026
          </p>
        </div>

        <AnimatePresence>
          {logoutConfirmOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-center justify-center p-6"
              onClick={() => setLogoutConfirmOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-6 space-y-4 text-center shadow-2xl"
              >
                <p className="text-[15.5px] font-extrabold text-[#17252A]">Xác nhận đăng xuất?</p>
                <p className="text-[12.5px] text-[#566E74]">
                  Bạn có chắc muốn thoát phiên làm việc Kỹ thuật viên hiện tại không?
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(false)}
                    className="h-10.5 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[13px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLogoutConfirmOpen(false);
                      onSvcLogout?.();
                      onNavigate('S00');
                      onToast('Đã đăng xuất tài khoản KTV');
                    }}
                    className="h-10.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-extrabold cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S14: Thông tin người dùng KTV & Đổi ảnh đại diện
  if (screenId === 'S14') {
    const svcTech = TECHNICIANS[0];
    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thông tin Kỹ thuật viên" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] flex flex-col items-center gap-3">
            <div className="relative">
              <TechAvatar initials={svcTech.initials} imageUrl={svcTech.avatarUrl} size="lg" />
              <button
                type="button"
                onClick={() => setAvatarPickerOpen(true)}
                aria-label="Đổi ảnh đại diện"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white flex items-center justify-center shadow cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[12px] font-bold text-[#16ada8]">Nhấn biểu tượng máy ảnh để thay đổi</p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">Biệt danh hiển thị</label>
              <input
                type="text"
                value={infoNick}
                onChange={(e) => setInfoNick(e.target.value)}
                className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold outline-none focus:border-[#16ADA8]"
              />
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="text-[13px] font-bold text-[#17252A]">Giới tính</span>
              <div className="flex items-center gap-2">
                {(['Nam', 'Nữ'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setInfoGender(g)}
                    className={`px-4 py-2 rounded-xl text-[12px] font-bold border cursor-pointer ${
                      infoGender === g
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-[#f9f9f9]">
              <span className="text-[13px] text-[#566E74]">Số điện thoại</span>
              <span className="text-[13px] font-bold text-[#17252A] tabular-nums">
                {svcProfile.phone}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('S15')}
              className="w-full py-2 border-t border-[#f9f9f9] flex items-center justify-between cursor-pointer"
            >
              <span className="text-[13px] text-[#566E74]">Mật khẩu đăng nhập</span>
              <span className="text-[12.5px] font-bold text-[#16ada8]">Cập nhật mật khẩu ›</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('S25')}
              className="w-full py-2 border-t border-[#f9f9f9] flex items-center justify-between cursor-pointer"
            >
              <span className="text-[13px] text-[#566E74]">Quản lý địa chỉ hoạt động</span>
              <span className="text-[12.5px] font-bold text-[#16ada8]">Xem địa chỉ ›</span>
            </button>
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => {
              onUpdateSvcProfile({ nickname: infoNick.trim() || svcProfile.nickname, gender: infoGender });
              onToast('Đã lưu thông tin Kỹ thuật viên');
              onBack();
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            Lưu thay đổi
          </button>
        </footer>

        <AnimatePresence>
          {avatarPickerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/85 flex flex-col justify-between p-6 text-white"
            >
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-extrabold">Đổi ảnh đại diện</p>
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(false)}
                  className="p-2 rounded-[20px] bg-white/15 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="w-52 h-52 rounded-2xl border-2 border-[#1BD7D2] overflow-hidden bg-black/40 flex items-center justify-center">
                  <img
                    src={svcTech.avatarUrl || VAVA_PRODUCT_PHOTOS.partner}
                    alt="Xem trước ảnh đại diện"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[12px] text-white/80">Kéo để căn chỉnh tỷ lệ vuông 1:1 rõ khuôn mặt</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setAvatarPickerOpen(false)}
                  className="h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] font-bold text-[13px] cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarPickerOpen(false);
                    onToast('Đã tải lên ảnh đại diện mới!');
                  }}
                  className="h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13px] cursor-pointer"
                >
                  Tải lên
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S15: Đổi mật khẩu & Quên mật khẩu KTV
  if (screenId === 'S15') {
    const valid =
      pwdMode === 'change'
        ? oldPwd.length >= 6 && newPwd.length >= 6 && newPwd === confirmPwd
        : forgotOtp.length >= 4 && newPwd.length >= 6 && newPwd === confirmPwd;

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title={pwdMode === 'change' ? 'Đổi mật khẩu KTV' : 'Quên mật khẩu KTV'}
          onBack={onBack}
          tealMode
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-white border border-[#eeeeee]">
            <button
              type="button"
              onClick={() => setPwdMode('change')}
              className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
                pwdMode === 'change' ? 'bg-[#1bd7d2] text-white' : 'bg-white text-[#16ada8]'
              }`}
            >
              Đổi mật khẩu
            </button>
            <button
              type="button"
              onClick={() => setPwdMode('forgot')}
              className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
                pwdMode === 'forgot' ? 'bg-[#1bd7d2] text-white' : 'bg-white text-[#16ada8]'
              }`}
            >
              Quên mật khẩu
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            {pwdMode === 'change' ? (
              <div>
                <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                  Mật khẩu hiện tại
                </label>
                <input
                  type="password"
                  value={oldPwd}
                  onChange={(e) => setOldPwd(e.target.value)}
                  placeholder="Nhập mật khẩu cũ"
                  className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none focus:border-[#16ADA8]"
                />
              </div>
            ) : (
              <div>
                <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                  Mã OTP gửi tới {svcProfile.phone}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Nhập mã OTP"
                    className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13px] font-bold outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOtp('884422');
                      onToast('Đã gửi mã OTP 884422 về SĐT KTV');
                    }}
                    className="px-3 h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[12px] font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Lấy mã
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mật khẩu mới (tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Nhập mật khẩu mới"
                className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none focus:border-[#16ADA8]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none focus:border-[#16ADA8]"
              />
              {confirmPwd && confirmPwd !== newPwd && (
                <p className="mt-1 text-[11px] font-semibold text-[#ff2442]">
                  Mật khẩu xác nhận chưa trùng khớp
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={!valid}
              onClick={() => {
                setOldPwd('');
                setNewPwd('');
                setConfirmPwd('');
                onToast('Cập nhật mật khẩu KTV thành công!');
                onBack();
              }}
              className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[13.5px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
            >
              Xác nhận
            </button>
          </div>
        </div>
      </div>
    );
  }

  // S16: Bù đơn (replenishOrder)
  if (screenId === 'S16') {
    const activeOrd = orders.find((o) => o.id === repOrderId) ?? orders[0];
    const amt = Math.max(0, Number(repAmount.replace(/\D/g, '')) || 0);
    const mins = Math.max(0, Number(repMinutes.replace(/\D/g, '')) || 0);

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Bù đơn & Thêm dịch vụ" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Mã đơn áp dụng
              </label>
              <select
                value={activeOrd?.id ?? ''}
                onChange={(e) => setRepOrderId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] font-bold text-[#17252A] outline-none"
              >
                {orders
                  .filter((o) => o.status !== 'cancelled')
                  .map((o) => (
                    <option key={o.id} value={o.id}>
                      #{o.code} · {o.serviceName}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Số tiền bù đơn phát sinh (VND)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={repAmount}
                onChange={(e) => setRepAmount(e.target.value.replace(/\D/g, ''))}
                placeholder="VD: 150000"
                className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[15px] font-extrabold text-[#16ADA8] tabular-nums outline-none"
              />
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[100000, 150000, 250000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setRepAmount(String(v))}
                    className={`py-2 rounded-xl border text-[11.5px] font-bold cursor-pointer tabular-nums ${
                      amt === v
                        ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                        : 'bg-white border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    +{formatVnd(v)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-bold text-[#566E74] mb-1">
                Thời lượng dịch vụ bổ sung (phút)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[15, 30, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setRepMinutes(String(m))}
                    className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer tabular-nums ${
                      Number(repMinutes) === m
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    +{m} phút
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#f9f9f9] flex items-center justify-between text-[13px]">
              <span className="text-[#566E74] font-semibold">Tổng bổ sung vào đơn</span>
              <span className="font-extrabold text-[#ff2442] tabular-nums">
                {formatVnd(amt)} · +{mins} phút
              </span>
            </div>
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            disabled={!activeOrd || amt <= 0}
            onClick={() => {
              if (!activeOrd) return;
              onReplenishOrder(activeOrd.id, mins, amt);
              onNavigate('S02');
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            Xác nhận bù đơn
          </button>
        </footer>
      </div>
    );
  }

  // S17: Hộp thư khách & Thông báo chung (messageList + systemNotify)
  if (screenId === 'S17') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Giao tiếp & Thông báo"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('S18')}
              className="px-3 py-1 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-[11px] font-extrabold text-white cursor-pointer"
            >
              CSKH
            </button>
          }
        />

        <div className="bg-white border-b border-[#eeeeee] px-4 py-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setInboxTab('chat')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              inboxTab === 'chat'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Tin nhắn khách ({chats.length})
          </button>
          <button
            type="button"
            onClick={() => setInboxTab('notify')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              inboxTab === 'notify'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Thông báo chung ({notifications.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {inboxTab === 'chat' ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('S18')}
                className="w-full p-4 rounded-[20px] bg-[#fff1f3] border border-[#FFCEB0] flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#ff2442] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </span>
                  <div className="text-left">
                    <p className="text-[13px] font-extrabold text-[#A93E06]">
                      Đội kết nối hỗ trợ Vavarise
                    </p>
                    <p className="text-[11.5px] text-[#7D411E]">
                      Hỗ trợ sự cố đơn, rút tiền &amp; CSKH 24/7
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#ff2442]" />
              </button>

              {chats.map((c) => {
                const last = c.messages[c.messages.length - 1];
                return (
                  <button
                    key={c.techId}
                    type="button"
                    onClick={() => {
                      onSelectChatTech(c.techId);
                      onNavigate('S10');
                    }}
                    className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center gap-3 text-left cursor-pointer hover:border-[#16ADA8]/50"
                  >
                    <TechAvatar initials="NL" size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-[13px] font-extrabold text-[#17252A]">
                          Khách hàng · Chị Ngọc Lan
                        </p>
                        <span className="text-[10.5px] text-[#748C92]">{c.lastTime}</span>
                      </div>
                      <p className="text-[12px] text-[#566E74] truncate mt-0.5">
                        {last?.text || last?.metaPrimary || 'Trao đổi lịch hẹn'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-1"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-extrabold text-[#16ada8]">{n.title}</p>
                  <span className="text-[10.5px] text-[#748C92]">{n.time}</span>
                </div>
                <p className="text-[12px] text-[#566E74] leading-relaxed">{n.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // S18: Đội kết nối hỗ trợ CSKH (chat/index)
  if (screenId === 'S18') {
    const sendSupport = (textOverride?: string) => {
      const txt = (textOverride ?? supportDraft).trim();
      if (!txt) return;
      setSupportMsgs((prev) => [
        ...prev,
        { id: `s-${Date.now()}`, sender: 'svc', text: txt, time: 'Vừa xong' },
      ]);
      if (!textOverride) setSupportDraft('');
      window.setTimeout(() => {
        setSupportMsgs((prev) => [
          ...prev,
          {
            id: `r-${Date.now()}`,
            sender: 'support',
            text: 'Đã tiếp nhận yêu cầu của bạn! Nhân viên hỗ trợ Vavarise đang kiểm tra và sẽ phản hồi chi tiết ngay sau 30 giây.',
            time: 'Vừa xong',
          },
        ]);
      }, 450);
    };

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <header className="bg-gradient-to-r from-[#1bd7d2] to-[#16ADA8] px-4 py-3 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-2 py-1 rounded-xl bg-white/20 text-[12px] font-bold cursor-pointer"
            >
              ‹ Trở lại
            </button>
            <div>
              <p className="text-[14px] font-extrabold">Đội kết nối hỗ trợ</p>
              <p className="text-[10.5px] text-white/90">CSKH Kỹ thuật viên · Trực tuyến</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-lg bg-white/20 text-[10.5px] font-bold">
            24/7
          </span>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {supportMsgs.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'svc' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-[12.5px] leading-relaxed ${
                  m.sender === 'svc'
                    ? 'bg-[#1bd7d2] text-white rounded-br-md'
                    : 'bg-white border border-[#eeeeee] text-[#17252A] rounded-bl-md'
                }`}
              >
                {m.text}
              </div>
              <span className="mt-0.5 text-[10px] text-[#7D959A]">{m.time}</span>
            </div>
          ))}
        </div>

        <footer className="bg-white border-t border-[#eeeeee] shrink-0">
          <div className="p-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSupportPanel((p) => (p === 'emoji' ? 'none' : 'emoji'))}
              className="w-9 h-9 rounded-[20px] bg-white border border-[#1bd7d2]/60 text-[#16ada8] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Smile className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setSupportPanel((p) => (p === 'tools' ? 'none' : 'tools'))}
              className="w-9 h-9 rounded-[20px] bg-white border border-[#1bd7d2]/60 text-[#16ada8] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>
            <input
              type="text"
              value={supportDraft}
              onChange={(e) => setSupportDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendSupport()}
              placeholder="Nhập nội dung hỗ trợ..."
              className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => sendSupport()}
              className="w-9 h-9 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <SendHorizontal className="w-4 h-4" />
            </motion.button>
          </div>

          {supportPanel === 'emoji' && (
            <div className="px-3 py-2 border-t border-[#f9f9f9] grid grid-cols-8 gap-2 text-center bg-[#F8FCFC]">
              {['👍', '🙏', '✨', '💅', '💆‍♀️', '❤️', '😊', '👌'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setSupportDraft((d) => d + em)}
                  className="py-2 text-[18px] rounded-xl hover:bg-white cursor-pointer"
                >
                  {em}
                </button>
              ))}
            </div>
          )}

          {supportPanel === 'tools' && (
            <div className="px-3 py-3 border-t border-[#f9f9f9] grid grid-cols-2 gap-2 bg-[#F8FCFC]">
              <button
                type="button"
                onClick={() => {
                  sendSupport(`Gửi kiểm tra đơn #${orders[0]?.code}`);
                  setSupportPanel('none');
                }}
                className="py-2 px-3 rounded-xl bg-white border border-[#1bd7d2]/60 text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
              >
                Gửi nhanh Đơn hàng gần nhất
              </button>
              <button
                type="button"
                onClick={() => {
                  sendSupport('Cần hỗ trợ rút tiền Ngân hàng');
                  setSupportPanel('none');
                }}
                className="py-2 px-3 rounded-xl bg-white border border-[#1bd7d2]/60 text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
              >
                Hỗ trợ Rút tiền Ngân hàng
              </button>
            </div>
          )}
        </footer>
      </div>
    );
  }

  // S19: Đánh giá khách & Phản hồi từ khách
  if (screenId === 'S19') {
    const GUEST_TAGS = ['Lịch sự', 'Đúng giờ', 'Thân thiện', 'Nhà sạch sẽ', 'Hướng dẫn dễ tìm', 'Thanh toán nhanh'];
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Đánh giá & Phản hồi" onBack={onBack} tealMode />
        <div className="bg-white border-b border-[#eeeeee] px-4 py-2 grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setEvalTab('fromGuest')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              evalTab === 'fromGuest'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Khách đánh giá KTV
          </button>
          <button
            type="button"
            onClick={() => setEvalTab('toGuest')}
            className={`py-2 rounded-xl text-[12px] font-extrabold cursor-pointer ${
              evalTab === 'toGuest'
                ? 'bg-[#1bd7d2] text-white'
                : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
            }`}
          >
            Đánh giá khách hàng
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {evalTab === 'fromGuest' ? (
            <>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase text-white/85">Điểm đánh giá KTV</p>
                  <p className="text-[24px] font-extrabold tabular-nums">4.9 ★</p>
                  <p className="text-[11.5px] text-white/90">138 lượt đánh giá · 99% hài lòng</p>
                </div>
                <span className="px-3 py-2 rounded-xl bg-[#ff2442] text-[12px] font-extrabold">
                  Top 3 khu vực
                </span>
              </div>

              {TECHNICIANS[0].reviews.map((rv) => (
                <div key={rv.id} className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-extrabold text-[#17252A]">
                      {maskReviewerName(rv.author)}
                    </p>
                    <span className="text-[11.5px] font-extrabold text-[#ff2442]">★ {rv.rating}.0</span>
                  </div>
                  <p className="text-[12.5px] text-[#566E74] leading-relaxed">{rv.comment}</p>
                  <p className="text-[11px] text-[#748C92]">{rv.date}</p>
                </div>
              ))}
            </>
          ) : (
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-4">
              <div>
                <p className="text-[13px] font-extrabold text-[#17252A]">
                  Đánh giá khách đơn #{orders[0]?.code}
                </p>
                <p className="text-[11.5px] text-[#566E74]">
                  Chị Ngọc Lan · {orders[0]?.serviceName}
                </p>
              </div>

              <div>
                <p className="text-[11.5px] font-bold text-[#566E74] mb-2">Chọn nhãn nhận xét nhanh</p>
                <div className="flex flex-wrap gap-2">
                  {GUEST_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() =>
                          setSelectedTags((prev) =>
                            prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
                          )
                        }
                        className={`px-3 py-2 rounded-xl text-[11.5px] font-bold border cursor-pointer ${
                          active
                            ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                            : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={3}
                value={guestNote}
                onChange={(e) => setGuestNote(e.target.value)}
                placeholder="Ghi chú thêm về khách hàng (nếu có)..."
                className="w-full p-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none resize-none"
              />

              <button
                type="button"
                onClick={() => {
                  setGuestNote('');
                  onToast('Đã lưu đánh giá khách hàng!');
                  setEvalTab('fromGuest');
                }}
                className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
              >
                Gửi đánh giá khách hàng
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // S20: Cộng đồng & Đăng bài kỹ thuật (Instagram / Xiaohongshu Beauty Creator Feed)
  if (screenId === 'S20') {
    const activePost = svcMoments.find((m) => m.id === activeMomentId);
    const getKtvAvatarUrl = (authorName: string) => {
      const lower = authorName.toLowerCase();
      return TECHNICIANS.find((t) => lower.includes(t.name.toLowerCase()))?.avatarUrl;
    };

    if (activePost) {
      const isSaved = !!savedMoments[activePost.id];
      const avatarUrl = getKtvAvatarUrl(activePost.authorName);

      return (
        <div className="flex flex-col h-full bg-white">
          <MobilePageHeader
            title="Bài viết KTV"
            onBack={() => setActiveMomentId(null)}
            tealMode
          />
          <div className="flex-1 overflow-y-auto">
            {/* Author Row */}
            <div className="px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <TechAvatar
                  initials={activePost.authorInitials}
                  imageUrl={avatarUrl}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="text-[13.5px] font-bold text-[#111C1E] truncate">
                      {activePost.authorName}
                    </p>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                  </div>
                  <p className="text-[11px] text-[#7A9095]">{activePost.time}</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#EFFBFB] text-[11px] font-semibold text-[#16ada8] shrink-0">
                {activePost.topic}
              </span>
            </div>

            {/* Full-Bleed Visual */}
            {activePost.imageUrl && (
              <div className="relative w-full aspect-[4/3] bg-[#F2F8F8] overflow-hidden">
                <img
                  src={activePost.imageUrl}
                  alt={activePost.topic}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-bold text-[#111C1E] inline-flex items-center gap-2 shadow-sm">
                  <Tag className="w-3 h-3 text-[#ff2442]" />
                  <span>{activePost.tags[0] ?? 'Dịch vụ tại nhà'}</span>
                </span>
              </div>
            )}

            {/* Social Action Bar */}
            <div className="px-4 pt-3 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.85 }}
                  onClick={() => onToggleLikeMoment(activePost.id)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Heart
                    className={`w-5 h-5 transition-colors ${
                      activePost.liked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-[#2C3F44]'
                    }`}
                  />
                  <span className="text-[13px] font-bold text-[#111C1E] tabular-nums">
                    {activePost.likes}
                  </span>
                </motion.button>
                <div className="flex items-center gap-2 text-[#2C3F44]">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-[13px] font-bold text-[#111C1E] tabular-nums">
                    {activePost.comments.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToast('Đã sao chép liên kết bài viết')}
                  className="text-[#2C3F44] cursor-pointer"
                >
                  <Share2 className="w-4.5 h-4.5" />
                </button>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() =>
                  setSavedMoments((prev) => ({
                    ...prev,
                    [activePost.id]: !prev[activePost.id],
                  }))
                }
                className="cursor-pointer"
              >
                <Star
                  className={`w-5 h-5 transition-colors ${
                    isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-[#2C3F44]'
                  }`}
                />
              </motion.button>
            </div>

            {/* Caption & Hashtags */}
            <div className="px-4 pb-4 border-b border-[#F0F6F6] space-y-2">
              <p className="text-[13.5px] text-[#111C1E] leading-relaxed">
                <span className="font-bold mr-2">{activePost.authorName}</span>
                {activePost.content}
              </p>
              <div className="flex flex-wrap gap-2">
                {activePost.tags.map((tg) => (
                  <span
                    key={tg}
                    className="text-[11.5px] font-semibold text-[#16ada8]"
                  >
                    #{tg.replace(/\s+/g, '')}
                  </span>
                ))}
              </div>
            </div>

            {/* Clean Comments Thread */}
            <div className="px-4 py-4 space-y-3">
              <p className="text-[12px] font-bold text-[#7A9095]">
                Bình luận ({activePost.comments.length})
              </p>
              {activePost.comments.length === 0 ? (
                <p className="text-[12.5px] text-[#7A9095] py-2">
                  Chưa có bình luận nào. Hãy là người đầu tiên tương tác!
                </p>
              ) : (
                activePost.comments.map((cm) => (
                  <div key={cm.id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-[#EAF7F7] text-[#16ada8] text-[10.5px] font-bold flex items-center justify-center shrink-0">
                      {cm.author.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[12.5px] font-bold text-[#111C1E]">
                          {cm.author}
                        </span>
                        <span className="text-[10.5px] text-[#90A4A9]">{cm.time}</span>
                      </div>
                      <p className="text-[12.5px] text-[#455C61] leading-snug mt-0.5">
                        {cm.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <footer className="px-4 py-3 bg-white border-t border-[#EDF5F5] flex items-center gap-2">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Thêm bình luận..."
              className="flex-1 min-w-0 h-10 px-4 rounded-full bg-[#F4F9F9] text-[12.5px] text-[#111C1E] outline-none placeholder:text-[#8CA0A5]"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                if (!commentInput.trim()) return;
                onAddMomentComment(activePost.id, commentInput.trim());
                setCommentInput('');
              }}
              className="px-4 h-10 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Đăng
            </motion.button>
          </footer>
        </div>
      );
    }

    const composerTopics = [
      '#MóngĐẹpTạiNhà',
      '#SpaTạiNhà',
      '#NốiMiHànQuốc',
      '#TrangĐiểmDựTiệc',
    ];
    const quickCaptions = [
      'Còn 1 slot tối nay, chị em nhắn mình giữ giờ nhé!',
      'Mẫu mới vừa làm cho khách quen, bền đẹp 3 tuần ✨',
      'Feedback dễ thương sau ca tại nhà hôm nay 💚',
    ];
    const photoChoices: { key: keyof typeof VAVA_PRODUCT_PHOTOS; label: string }[] = [
      { key: 'nails', label: 'Làm móng' },
      { key: 'spa', label: 'Spa' },
      { key: 'eyelash', label: 'Nối mi' },
      { key: 'makeup', label: 'Makeup' },
      { key: 'partner', label: 'Lookbook' },
    ];
    const serviceTags = [
      'Sơn gel mắt mèo · 380K',
      'Massage đá nóng 90p · 490K',
      'Mi Anime tự nhiên · 350K',
      'Makeup dự tiệc · 650K',
    ];

    const filteredMoments =
      momentTopicFilter === 'all'
        ? svcMoments
        : svcMoments.filter((m) => m.topic === momentTopicFilter);

    const activeStoryTech = storyAuthorName
      ? TECHNICIANS.find((t) =>
          storyAuthorName.toLowerCase().includes(t.name.toLowerCase())
        ) ?? TECHNICIANS[0]
      : null;

    return (
      <div
        className={`relative flex flex-col h-full overflow-x-hidden ${
          momentTab === 'reels' ? 'bg-[#0B1416]' : 'bg-[#F5FAFA]'
        }`}
      >
        {momentTab !== 'reels' && (
          <MobilePageHeader
            title="Cộng đồng KTV"
            onBack={onBack}
            tealMode
            rightSlot={
              momentTab !== 'post' ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setMomentTab('post')}
                  className="px-3 py-2 rounded-xl bg-white/20 text-white text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Đăng bài</span>
                </motion.button>
              ) : undefined
            }
          />
        )}

        {/* Minimalist Underline Social Tabs (Translucent on Reels, White on Feed) */}
        <div
          className={`px-3 pt-3 flex items-center justify-around shrink-0 z-20 ${
            momentTab === 'reels'
              ? 'absolute top-0 inset-x-0 bg-gradient-to-b from-black/75 via-black/30 to-transparent pb-3'
              : 'bg-white border-b border-[#EDF5F5]'
          }`}
        >
          {[
            { id: 'feed' as const, label: 'Bảng tin' },
            { id: 'reels' as const, label: 'Thước phim' },
            { id: 'post' as const, label: 'Đăng bài' },
            { id: 'notify' as const, label: 'Hoạt động' },
          ].map((t) => {
            const active = momentTab === t.id;
            const isReels = momentTab === 'reels';
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMomentTab(t.id)}
                className={`relative pb-3 px-2 text-[12.5px] font-bold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                  active
                    ? isReels
                      ? 'text-white'
                      : 'text-[#111C1E]'
                    : isReels
                      ? 'text-white/65 hover:text-white'
                      : 'text-[#80959A] hover:text-[#455C61]'
                }`}
              >
                {t.id === 'reels' && <Play className="w-3 h-3 fill-current" />}
                <span>{t.label}</span>
                {active && (
                  <motion.span
                    layoutId="svc-moment-tab-line"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-x-1 bottom-0 h-[3px] rounded-full bg-[#1bd7d2]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* REELS MODE: Full-Screen TikTok Snap Feed */}
        {momentTab === 'reels' ? (
          <div className="flex-1 h-full overflow-y-auto snap-y snap-mandatory no-scrollbar">
            {svcMoments.map((m) => {
              const avatarUrl = getKtvAvatarUrl(m.authorName);
              const isSaved = !!savedMoments[m.id];
              return (
                <section
                  key={m.id}
                  className="relative h-full min-h-full snap-start overflow-hidden bg-[#0B1416]"
                >
                  <img
                    src={m.imageUrl ?? VAVA_PRODUCT_PHOTOS.nails}
                    alt={m.topic}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                  {/* Right Vertical Action Rail */}
                  <div className="absolute right-3 bottom-20 flex flex-col items-center gap-4 z-10">
                    <div className="relative">
                      <img
                        src={avatarUrl ?? m.imageUrl ?? VAVA_PRODUCT_PHOTOS.nails}
                        alt={m.authorName}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-[#1BD7D2]"
                      />
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.82 }}
                      onClick={() => onToggleLikeMoment(m.id)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <Heart
                          className={`w-5 h-5 ${
                            m.liked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-white'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {m.likes}
                      </span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => setActiveMomentId(m.id)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <MessageCircle className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {m.comments.length}
                      </span>
                    </button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.86 }}
                      onClick={() => {
                        setSavedMoments((prev) => ({ ...prev, [m.id]: !prev[m.id] }));
                        onToast(isSaved ? 'Đã bỏ lưu bài viết' : 'Đã lưu mẫu vào bộ sưu tập');
                      }}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <Star
                          className={`w-5 h-5 ${
                            isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-white'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-white">Lưu</span>
                    </motion.button>
                  </div>

                  {/* Bottom Info Glass Strip */}
                  <div className="absolute bottom-4 left-3.5 right-16 space-y-2 z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-extrabold text-white inline-flex items-center gap-1">
                        {m.authorName}
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1BD7D2]" />
                      </span>
                      <span className="text-[11px] text-white/75">{m.time}</span>
                    </div>
                    <p className="text-[13px] text-white/95 leading-snug">{m.content}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#ff2442] text-white text-[11px] font-bold inline-flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {m.tags[0] ?? m.topic}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-semibold">
                        {m.topic}
                      </span>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
        <div className="flex-1 overflow-y-auto">
          {/* FEED TAB — Stories Ring + Topic Filter + 1+2 Bento KTV Portfolio Cards */}
          {momentTab === 'feed' && (
            <div className="pb-6 space-y-4">
              {/* Stories Strip + Topic Chips */}
              <div className="bg-white pt-3 pb-3 border-b border-[#EDF5F5]">
                <div className="px-4 flex items-center gap-3 overflow-x-auto no-scrollbar">
                  {TECHNICIANS.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStoryAuthorName(t.name)}
                      className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group"
                    >
                      <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#ff2442] via-[#1BD7D2] to-[#16ADA8] group-hover:scale-105 transition-transform">
                        <div className="p-[2px] rounded-full bg-white">
                          <img
                            src={t.avatarUrl}
                            alt={t.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        </div>
                      </div>
                      <span className="text-[10.5px] font-semibold text-[#2C3F44] max-w-[58px] truncate">
                        {idx === 0 ? 'Bạn' : t.name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {['all', ...composerTopics].map((tp) => {
                    const active = momentTopicFilter === tp;
                    return (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => setMomentTopicFilter(tp)}
                        className={`px-3 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                          active
                            ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                            : 'bg-white border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                        }`}
                      >
                        {tp === 'all' ? 'Tất cả chủ đề' : tp}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bento Social Cards */}
              <div className="px-4 space-y-4">
                {filteredMoments.map((m, idx) => {
                  const matchedTech = TECHNICIANS.find((t) =>
                    m.authorName.toLowerCase().includes(t.name.toLowerCase())
                  );
                  const avatarUrl = matchedTech?.avatarUrl ?? getKtvAvatarUrl(m.authorName);
                  const isSaved = !!savedMoments[m.id];
                  const extraWorks = (matchedTech?.works ?? [])
                    .map((w) => w.imageUrl)
                    .filter((u): u is string => !!u && u !== m.imageUrl);
                  const sideTop = extraWorks[0] ?? VAVA_PRODUCT_PHOTOS.partner;
                  const sideBottom = extraWorks[1] ?? VAVA_PRODUCT_PHOTOS.spa;

                  return (
                    <motion.article
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: idx * 0.04 }}
                      className="rounded-[24px] bg-white p-4 shadow-[0_8px_28px_-12px_rgba(17,28,30,0.1)] space-y-3"
                    >
                      {/* Author Header */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <TechAvatar
                            initials={m.authorInitials}
                            imageUrl={avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <p className="text-[13.5px] font-bold text-[#111C1E] truncate">
                                {m.authorName}
                              </p>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                            </div>
                            <p className="text-[10.5px] text-[#80959A]">{m.time}</p>
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#F2F8F8] text-[10.5px] font-semibold text-[#16ada8] shrink-0 whitespace-nowrap">
                          {m.topic}
                        </span>
                      </div>

                      {/* 1+2 Bento Photo Collage Showcase */}
                      {m.imageUrl && (
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => setActiveMomentId(m.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') setActiveMomentId(m.id);
                          }}
                          className="grid grid-cols-3 gap-2 rounded-[18px] overflow-hidden cursor-pointer group"
                        >
                          <div className="relative col-span-2 h-44 bg-[#f9f9f9] overflow-hidden">
                            <img
                              src={m.imageUrl}
                              alt={m.topic}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                            />
                            <span className="absolute bottom-2 left-2 px-3 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[10.5px] font-bold text-[#111C1E] inline-flex items-center gap-1 shadow-xs">
                              <Tag className="w-3 h-3 text-[#ff2442]" />
                              <span>{m.tags[0] ?? 'Đặt mẫu này'}</span>
                            </span>
                          </div>
                          <div className="col-span-1 flex flex-col gap-2 h-44">
                            <div className="flex-1 bg-[#f9f9f9] overflow-hidden">
                              <img
                                src={sideTop}
                                alt={m.authorName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="relative flex-1 bg-[#f9f9f9] overflow-hidden">
                              <img
                                src={sideBottom}
                                alt={m.topic}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md bg-black/55 text-[9.5px] font-bold text-white">
                                +2 ảnh
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Editorial Caption & Inline Comment Preview */}
                      <div
                        onClick={() => setActiveMomentId(m.id)}
                        className="space-y-2 cursor-pointer"
                      >
                        <p className="text-[13px] text-[#111C1E] leading-relaxed">
                          {m.content}
                        </p>

                        {m.tags.length > 0 && (
                          <div className="flex flex-wrap gap-x-2 gap-y-0.5">
                            {m.tags.map((tg) => (
                              <span
                                key={tg}
                                className="text-[11px] font-semibold text-[#16ada8]"
                              >
                                #{tg.replace(/\s+/g, '')}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Interactive Social Action Bar */}
                      <div className="pt-2 border-t border-[#F1F7F7] flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.84 }}
                            onClick={() => onToggleLikeMoment(m.id)}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <Heart
                              className={`w-4.5 h-4.5 transition-colors ${
                                m.liked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-[#455C61]'
                              }`}
                            />
                            <span className="text-[12px] font-bold text-[#111C1E] tabular-nums">
                              {m.likes}
                            </span>
                          </motion.button>

                          <button
                            type="button"
                            onClick={() => setActiveMomentId(m.id)}
                            className="flex items-center gap-2 text-[#455C61] cursor-pointer"
                          >
                            <MessageCircle className="w-4.5 h-4.5" />
                            <span className="text-[12px] font-bold text-[#111C1E] tabular-nums">
                              {m.comments.length}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onToast('Đã sao chép liên kết chia sẻ')}
                            className="text-[#455C61] cursor-pointer"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.86 }}
                          onClick={() => {
                            setSavedMoments((prev) => ({ ...prev, [m.id]: !prev[m.id] }));
                            onToast(isSaved ? 'Đã bỏ lưu bài viết' : 'Đã lưu vào bộ sưu tập mẫu');
                          }}
                          className="inline-flex items-center gap-1 text-[11.5px] font-bold text-[#16ada8] cursor-pointer"
                        >
                          <Star
                            className={`w-4.5 h-4.5 transition-colors ${
                              isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-[#455C61]'
                            }`}
                          />
                        </motion.button>
                      </div>

                      {m.comments.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveMomentId(m.id)}
                          className="w-full text-left px-3 py-2 rounded-xl bg-[#F6FAFA] text-[11.5px] text-[#566E74] cursor-pointer"
                        >
                          <span className="font-bold text-[#111C1E]">
                            {m.comments[0].author}:
                          </span>{' '}
                          {m.comments[0].text}
                        </button>
                      )}
                    </motion.article>
                  );
                })}
              </div>
            </div>
          )}

          {/* CREATOR STUDIO TAB — Xiaohongshu / Instagram Lookbook Post Composer */}
          {momentTab === 'post' && (
            <div className="p-4 space-y-4">
              {/* Media Format Toggle + Visual Portfolio Preview */}
              <div className="rounded-[22px] bg-white p-4 shadow-[0_6px_22px_-8px_rgba(17,28,30,0.08)] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-bold text-[#111C1E]">
                    Ảnh / Video mẫu thực tế
                  </span>
                  <div className="flex items-center gap-1 p-1 rounded-full bg-[#F2F8F8]">
                    <button
                      type="button"
                      onClick={() => setPostMediaType('image')}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        postMediaType === 'image'
                          ? 'bg-[#1bd7d2] text-white shadow-2xs'
                          : 'bg-white text-[#16ada8]'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Ảnh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostMediaType('video')}
                      className={`px-3 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        postMediaType === 'video'
                          ? 'bg-[#1bd7d2] text-white shadow-2xs'
                          : 'bg-white text-[#16ada8]'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Video ngắn</span>
                    </button>
                  </div>
                </div>

                {/* Live 4:3 Lookbook Preview */}
                <div className="relative aspect-[4/3] w-full rounded-[16px] overflow-hidden bg-[#f9f9f9]">
                  <img
                    src={VAVA_PRODUCT_PHOTOS[postPhotoKey]}
                    alt="Xem trước bài đăng"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <span className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-xs text-[10.5px] font-semibold text-white">
                    {postMediaType === 'video' ? 'Video 15s' : 'Ảnh mẫu'}
                  </span>
                  <span className="absolute bottom-2.5 left-2.5 px-3 py-1 rounded-full bg-white/92 backdrop-blur-xs text-[11px] font-bold text-[#111C1E] inline-flex items-center gap-1 shadow-xs">
                    <Tag className="w-3 h-3 text-[#ff2442]" />
                    <span>{postServiceTag}</span>
                  </span>
                </div>

                {/* Quick Portfolio Photo Picker */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
                  {photoChoices.map((ph) => {
                    const selected = postPhotoKey === ph.key;
                    return (
                      <button
                        key={ph.key}
                        type="button"
                        onClick={() => setPostPhotoKey(ph.key)}
                        className={`relative shrink-0 w-14 rounded-[20px] overflow-hidden cursor-pointer transition-all ${
                          selected ? 'ring-2 ring-[#16ADA8] ring-offset-1' : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={VAVA_PRODUCT_PHOTOS[ph.key]}
                          alt={ph.label}
                          className="w-14 h-11 object-cover"
                        />
                        <span className="block py-0.5 bg-[#F2F8F8] text-[9.5px] font-bold text-[#455C61] text-center">
                          {ph.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Caption + Quick Templates */}
              <div className="rounded-[22px] bg-white p-4 shadow-[0_6px_22px_-8px_rgba(17,28,30,0.08)] space-y-3">
                <textarea
                  rows={3}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="Chia sẻ câu chuyện làm đẹp, tone màu hoặc slot trống hôm nay để khách đặt lịch..."
                  className="w-full p-3 rounded-2xl bg-[#F6FAFA] text-[13px] text-[#111C1E] outline-none resize-none placeholder:text-[#8CA0A5]"
                />
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {quickCaptions.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setPostContent(tpl)}
                      className="px-3 py-1 rounded-xl bg-[#F2F8F8] hover:bg-[#E7F4F4] text-[11px] font-semibold text-[#455C61] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      + {tpl.slice(0, 26)}…
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Topic Chips & Linked Service Tag */}
              <div className="rounded-[22px] bg-white p-4 shadow-[0_6px_22px_-8px_rgba(17,28,30,0.08)] space-y-3">
                <div>
                  <p className="text-[11.5px] font-bold text-[#60767B] mb-2">Chủ đề xu hướng</p>
                  <div className="flex flex-wrap gap-2">
                    {composerTopics.map((tp) => {
                      const active = postTopic === tp;
                      return (
                        <button
                          key={tp}
                          type="button"
                          onClick={() => setPostTopic(tp)}
                          className={`px-3 py-2 rounded-xl text-[11.5px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors border ${
                            active
                              ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                              : 'bg-white border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                          }`}
                        >
                          <Hash className="w-3 h-3" />
                          <span>{tp.replace('#', '')}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[11.5px] font-bold text-[#60767B] mb-2">
                    Gắn thẻ dịch vụ đặt lịch
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {serviceTags.map((st) => {
                      const active = postServiceTag === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setPostServiceTag(st)}
                          className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 transition-colors border ${
                            active
                              ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                              : 'bg-white border-[#1bd7d2]/60 text-[#16ada8]'
                          }`}
                        >
                          <Tag className="w-3 h-3" />
                          <span>{st}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={!postContent.trim()}
                onClick={() => {
                  onCreateMoment({
                    topic: postTopic,
                    content: postContent.trim(),
                    tags: [postServiceTag.split(' · ')[0], postTopic.replace('#', '')],
                    imageUrl: VAVA_PRODUCT_PHOTOS[postPhotoKey],
                  });
                  setPostContent('');
                  setMomentTab('feed');
                  onToast('Đã đăng bài lên Bảng tin KTV!');
                }}
                className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-bold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
              >
                Đăng bài viết ngay
              </motion.button>
            </div>
          )}

          {/* ACTIVITY TAB — Clean Instagram Notification Stream */}
          {momentTab === 'notify' && (
            <div className="bg-white divide-y divide-[#F2F7F7]">
              {[
                {
                  who: 'Chị Ngọc Lan',
                  act: 'đã thích mẫu #MóngĐẹpTạiNhà của bạn',
                  time: '15 phút trước',
                  thumb: VAVA_PRODUCT_PHOTOS.nails,
                  unread: true,
                },
                {
                  who: 'KTV Thảo Vy',
                  act: 'đã bình luận: "Quá đỉnh luôn chị ơi ✨"',
                  time: '45 phút trước',
                  thumb: VAVA_PRODUCT_PHOTOS.nails,
                  unread: true,
                },
                {
                  who: 'Chị Minh Thư',
                  act: 'đã lưu bài viết & nhấn Theo dõi bạn',
                  time: '3 giờ trước',
                  thumb: VAVA_PRODUCT_PHOTOS.spa,
                  unread: false,
                },
              ].map((it, idx) => (
                <div
                  key={idx}
                  className="px-4 py-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full bg-[#EAF7F7] text-[#16ada8] text-[12px] font-bold flex items-center justify-center">
                        {it.who.slice(0, 2).toUpperCase()}
                      </div>
                      {it.unread && (
                        <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-[#ff2442] ring-2 ring-white" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12.5px] text-[#111C1E] leading-snug">
                        <span className="font-bold">{it.who}</span> {it.act}
                      </p>
                      <p className="text-[11px] text-[#80959A] mt-0.5">{it.time}</p>
                    </div>
                  </div>
                  <img
                    src={it.thumb}
                    alt={it.who}
                    className="w-11 h-11 rounded-xl object-cover shrink-0"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {/* Full-Screen KTV Story Viewer Modal */}
        {activeStoryTech && (
          <div className="absolute inset-0 z-40 bg-[#0B1416] flex flex-col">
            <div className="px-3 pt-3 pb-2 flex items-center gap-1">
              <div className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-[#1BD7D2]" />
              </div>
            </div>
            <div className="px-4 py-2 flex items-center justify-between gap-2 z-10">
              <div className="flex items-center gap-3">
                <img
                  src={activeStoryTech.avatarUrl}
                  alt={activeStoryTech.name}
                  className="w-9 h-9 rounded-full object-cover ring-2 ring-[#1BD7D2]"
                />
                <div>
                  <p className="text-[13px] font-bold text-white flex items-center gap-1">
                    KTV {activeStoryTech.name}
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1BD7D2]" />
                  </p>
                  <p className="text-[11px] text-white/75">
                    {activeStoryTech.earliestSlot} · {activeStoryTech.specialtyLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStoryAuthorName(null)}
                className="w-8 h-8 rounded-[20px] bg-white/15 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <img
                src={activeStoryTech.works[0]?.imageUrl ?? activeStoryTech.avatarUrl}
                alt={activeStoryTech.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 inset-x-4 space-y-3">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold text-white inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#ff2442]" />
                  {activeStoryTech.works[0]?.title ?? activeStoryTech.specialtyLabel}
                </span>
                <p className="text-[13px] text-white/90 leading-relaxed">
                  {activeStoryTech.bio}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStoryAuthorName(null);
                    setMomentTab('post');
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-bold cursor-pointer"
                >
                  Đăng bài tương tự
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // S21: Mã giảm giá KTV (masterCouponList + masterCouponAdd)
  if (screenId === 'S21') {
    const filtered = svcCoupons.filter((c) => c.status === couponTab);

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Mã giảm giá KTV"
          onBack={onBack}
          tealMode
          rightSlot={
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setAddCouponOpen(true)}
              className="px-3 py-1 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-[11px] font-extrabold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              + Phát mã
            </motion.button>
          }
        />

        <div className="bg-white border-b border-[#eeeeee] px-3 py-2 grid grid-cols-3 gap-2 shrink-0">
          {[
            { id: 'active' as const, label: 'Đang hiệu lực' },
            { id: 'pending' as const, label: 'Chưa hiệu lực' },
            { id: 'expired' as const, label: 'Đã hết hạn' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCouponTab(t.id)}
              className={`py-2 px-1 rounded-xl text-[11px] font-extrabold cursor-pointer whitespace-nowrap truncate transition-colors ${
                couponTab === t.id
                  ? 'bg-[#1bd7d2] text-white'
                  : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#eeeeee] text-center text-[12.5px] text-[#566E74]">
              Chưa có mã giảm giá trong mục này.
            </div>
          ) : (
            filtered.map((c, idx) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-extrabold text-[#17252A] truncate">{c.title}</p>
                    <p className="text-[11.5px] text-[#566E74] mt-0.5">
                      Đơn tối thiểu {formatVnd(c.minOrder)} · {c.timeWindow}
                    </p>
                    <p className="text-[11px] text-[#748C92]">{c.validRange}</p>
                  </div>
                  <p className="text-[16.5px] font-extrabold text-[#ff2442] tabular-nums whitespace-nowrap shrink-0">
                    -{formatVnd(c.discountAmount)}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#f9f9f9] flex items-center justify-between text-[11.5px] font-bold text-[#16ada8] tabular-nums">
                  <span>Đã nhận: {c.claimedQty}/{c.totalQty}</span>
                  <span>Còn lại: {Math.max(0, c.totalQty - c.claimedQty)}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        <AnimatePresence>
          {addCouponOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setAddCouponOpen(false)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ duration: 0.22 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-3xl bg-white p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-extrabold text-[#17252A]">Phát hành mã giảm giá</h3>
                  <button type="button" onClick={() => setAddCouponOpen(false)} className="cursor-pointer">
                    <X className="w-5 h-5 text-[#566E74]" />
                  </button>
                </div>
                <input
                  type="text"
                  value={cpTitle}
                  onChange={(e) => setCpTitle(e.target.value)}
                  placeholder="Tên ưu đãi (VD: Giảm 40K khung giờ chiều)"
                  className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10.5px] font-bold text-[#566E74] mb-1">Giảm (đ)</label>
                    <input
                      type="text"
                      value={cpDiscount}
                      onChange={(e) => setCpDiscount(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-[#566E74] mb-1">Đơn từ (đ)</label>
                    <input
                      type="text"
                      value={cpMin}
                      onChange={(e) => setCpMin(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-bold text-[#566E74] mb-1">Số lượng</label>
                    <input
                      type="text"
                      value={cpQty}
                      onChange={(e) => setCpQty(e.target.value.replace(/\D/g, ''))}
                      className="w-full h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] font-bold tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddSvcCoupon({
                      title: cpTitle.trim() || `Giảm ${formatVnd(Number(cpDiscount) || 50000)}`,
                      discountAmount: Number(cpDiscount) || 50000,
                      minOrder: Number(cpMin) || 300000,
                      totalQty: Number(cpQty) || 50,
                      timeWindow: 'Cả ngày (Thứ 2 - CN)',
                      validRange: 'Hôm nay – 31/12/2026',
                      status: 'active',
                    });
                    setCpTitle('');
                    setAddCouponOpen(false);
                    setCouponTab('active');
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
                >
                  Xác nhận phát hành mã
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S22: Danh sách đen khách hàng (blacklist)
  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader title="Danh sách đen khách hàng" onBack={onBack} tealMode />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[12px] text-[#9A3412] leading-relaxed">
          Khách hàng nằm trong Danh sách đen sẽ không thể đặt lịch hoặc nhìn thấy khung giờ trống của bạn trên hệ thống.
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
          <p className="text-[12.5px] font-extrabold text-[#17252A]">Thêm khách vào Danh sách đen</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newBlName}
              onChange={(e) => setNewBlName(e.target.value)}
              placeholder="Tên khách hàng"
              className="h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none"
            />
            <input
              type="tel"
              value={newBlPhone}
              onChange={(e) => setNewBlPhone(e.target.value)}
              placeholder="SĐT khách"
              className="h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newBlReason}
              onChange={(e) => setNewBlReason(e.target.value)}
              placeholder="Lý do hạn chế"
              className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[12.5px] outline-none"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (!newBlName.trim()) {
                  onToast('Vui lòng nhập tên khách hàng');
                  return;
                }
                onAddBlacklist({
                  name: newBlName.trim(),
                  phoneMasked: newBlPhone.trim() || '0909 *** 000',
                  reason: newBlReason.trim() || 'Hủy lịch nhiều lần',
                });
                setNewBlName('');
                setNewBlPhone('');
              }}
              className="px-4 h-10 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
            >
              Chặn
            </motion.button>
          </div>
        </div>

        <div className="space-y-3">
          {blacklist.map((b, idx) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                  {b.name} · <span className="font-mono text-[#566E74]">{b.phoneMasked}</span>
                </p>
                <p className="text-[11.5px] text-[#566E74] mt-0.5">{b.reason}</p>
                <p className="text-[10.5px] text-[#748C92]">{b.date}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveBlacklist(b.id)}
                className="px-3 py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[11.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Gỡ chặn
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
