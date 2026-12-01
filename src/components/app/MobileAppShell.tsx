import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ClipboardList,
  Compass,
  Gift,
  Home,
  MessageCircle,
  Sparkles,
  Ticket,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  BOOKING_MONTHS,
  EXPLORE_POSTS,
  formatVnd,
  INITIAL_CHATS,
  INITIAL_COUPONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_SVC_BANK_CARDS,
  INITIAL_SVC_BLACKLIST,
  INITIAL_SVC_COUPONS,
  INITIAL_SVC_INCOME_LOGS,
  INITIAL_SVC_MOMENTS,
  INITIAL_SVC_SERVICES,
  INITIAL_SVC_TEAM,
  INITIAL_SVC_WITHDRAW_RECORDS,
  SAVED_ADDRESSES,
  TECHNICIANS,
} from '../../data/appMockData';
import {
  AddressItem,
  AppNotification,
  AppRole,
  BookingDraft,
  BottomTabId,
  CategoryKey,
  ChatConversation,
  CouponItem,
  ExplorePost,
  LanguageCode,
  OrderItem,
  PopupId,
  ScreenId,
  ServiceOption,
  SvcBankCard,
  SvcBlacklistGuest,
  SvcBottomTabId,
  SvcCouponItem,
  SvcIncomeEntry,
  SvcMomentPost,
  SvcServiceItem,
  SvcTeamMember,
  SvcWithdrawRecord,
} from '../../types/app';
import { useLanguage } from '../../i18n/LanguageContext';
import { PopupSheets } from './PopupSheets';
import { VavaBrandLogo } from './VavaArt';
import { AuthScreens } from './screens/AuthScreens';
import { BookingOrderScreens } from './screens/BookingOrderScreens';
import { HomeExploreScreens } from './screens/HomeExploreScreens';
import { MessageAccountScreens } from './screens/MessageAccountScreens';
import { SvcExtendedScreens } from './screens/SvcExtendedScreens';
import { SvcGrowthScreens } from './screens/SvcGrowthScreens';
import { SvcScreens } from './screens/SvcScreens';
import { TechServiceScreens } from './screens/TechServiceScreens';

const ROOT_TABS: BottomTabId[] = ['C04', 'C08', 'C15', 'C58', 'C35'];
const SVC_ROOT_TABS: SvcBottomTabId[] = ['S01', 'S03', 'S20', 'S17', 'S09'];

class ScreenErrorBoundary extends React.Component<
  { screenKey: ScreenId; onRecover: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { screenKey: ScreenId; onRecover: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { screenKey: ScreenId }) {
    if (prevProps.screenKey !== this.props.screenKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center bg-[#f9f9f9] space-y-3">
          <p className="text-[15px] font-extrabold text-[#17252A]">
            Không thể hiển thị màn hình {this.props.screenKey}
          </p>
          <p className="text-[12.5px] text-[#566E74]">
            Vui lòng thử quay lại màn hình chính Kỹ thuật viên.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRecover();
            }}
            className="px-4 py-3 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-extrabold cursor-pointer transition-colors"
          >
            Về màn hình chính
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface MobileAppShellProps {
  currentScreen: ScreenId;
  appRole: AppRole;
  onSwitchRole: (role: AppRole, targetScreen?: ScreenId) => void;
  onScreenChange: (screen: ScreenId, pushHistory?: boolean) => void;
  onGoBack: () => void;
  onToast: (msg: string) => void;
  replayLaunchKey?: number;
  language?: LanguageCode;
  onChangeLanguage?: (lang: LanguageCode) => void;
  onStateSummaryChange?: (summary: {
    ordersCount: number;
    walletBalance: number;
    svcBalance: number;
    selectedPkgName: string;
    selectedTechName: string;
    selectedTime: string;
    unreadMessages: number;
    isLoggedIn: boolean;
  }) => void;
}

export const MobileAppShell: React.FC<MobileAppShellProps> = ({
  currentScreen,
  appRole,
  onSwitchRole,
  onScreenChange,
  onGoBack,
  onToast,
  replayLaunchKey = 0,
  language: propLanguage,
  onChangeLanguage: propOnChangeLanguage,
  onStateSummaryChange,
}) => {
  const ctxLang = useLanguage();
  const language = propLanguage ?? ctxLang.language;
  const setLanguage = propOnChangeLanguage ?? ctxLang.setLanguage;

  const [isLoggedIn, setIsLoggedIn] = useState(appRole === 'svc');
  const [pendingPostLoginScreen, setPendingPostLoginScreen] = useState<ScreenId | null>(null);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);
  const [showIntroSplash, setShowIntroSplash] = useState(true);
  const [showWelcomeVoucher, setShowWelcomeVoucher] = useState(false);
  const [voucherClaimed, setVoucherClaimed] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Hồ Chí Minh');
  const [addresses, setAddresses] = useState<AddressItem[]>(SAVED_ADDRESSES);
  const [userProfile, setUserProfile] = useState({
    nickname: 'Ngọc Lan',
    gender: 'Nữ' as 'Nam' | 'Nữ',
    birthday: '1998-06-15',
    phone: '0901 234 567',
  });

  const [selectedTechId, setSelectedTechId] = useState(TECHNICIANS[0].id);
  const [techFilterCategory, setTechFilterCategory] = useState<CategoryKey | 'all'>('all');
  const [techFilterSlot, setTechFilterSlot] = useState('Tất cả');
  const [techSort, setTechSort] = useState<'recommended' | 'rating' | 'nearest'>('recommended');

  const [selectedProduct, setSelectedProduct] = useState<ServiceOption>(ALL_SERVICE_OPTIONS[1]);
  const [selectedAddons, setSelectedAddons] = useState<ServiceOption[]>([]);
  const [selectedPost, setSelectedPost] = useState<ExplorePost>(EXPLORE_POSTS[0]);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [savedPosts, setSavedPosts] = useState<Record<string, boolean>>({ 'post-2': true });
  const [exploreTab, setExploreTab] = useState<'follow' | 'discover' | 'nearby' | 'collected'>('discover');
  const [followedTechs, setFollowedTechs] = useState<Record<string, boolean>>({
    'tech-1': true,
    'tech-2': true,
  });

  const [coupons] = useState<CouponItem[]>(INITIAL_COUPONS);
  const [orders, setOrders] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [activeOrderId, setActiveOrderId] = useState(INITIAL_ORDERS[0].id);
  const [reschedulingOrderId, setReschedulingOrderId] = useState<string | null>(null);

  const [walletBalance, setWalletBalance] = useState(645573);
  const [topupHistory, setTopupHistory] = useState([
    { id: 't1', amount: 500000, time: '14:10 · 19/11/2026', status: 'Thành công' },
    { id: 't2', amount: 350000, time: '09:30 · 14/11/2026', status: 'Thành công' },
  ]);
  const [points, setPoints] = useState(1280);
  const [checkedInToday, setCheckedInToday] = useState(false);

  // SVC Portal State
  const [svcBalance, setSvcBalance] = useState(2450000);
  const [svcIncomeLogs, setSvcIncomeLogs] = useState<SvcIncomeEntry[]>(INITIAL_SVC_INCOME_LOGS);
  const [svcBankCards, setSvcBankCards] = useState<SvcBankCard[]>(INITIAL_SVC_BANK_CARDS);
  const [svcWithdrawRecords, setSvcWithdrawRecords] = useState<SvcWithdrawRecord[]>(
    INITIAL_SVC_WITHDRAW_RECORDS
  );
  const [svcRangeKm, setSvcRangeKm] = useState<number | null>(10);
  const [svcAccountProfile, setSvcAccountProfile] = useState({
    realName: 'Trần Mỹ Linh',
    nickname: 'KTV Linhlinh',
    phone: '+84 990 001 002',
    gender: 'Nữ' as 'Nam' | 'Nữ',
    birthday: '12/06/1996',
    idNumber: '079196008812',
    categories: ['nails', 'spa'] as CategoryKey[],
    startYear: '2019',
    city: 'Hồ Chí Minh',
    address: '174/14 Lý Tự Trọng, Quận 1',
  });
  const [svcCoupons, setSvcCoupons] = useState<SvcCouponItem[]>(INITIAL_SVC_COUPONS);
  const [svcMoments, setSvcMoments] = useState<SvcMomentPost[]>(INITIAL_SVC_MOMENTS);
  const [svcServices, setSvcServices] = useState<SvcServiceItem[]>(INITIAL_SVC_SERVICES);
  const [svcBlacklist, setSvcBlacklist] = useState<SvcBlacklistGuest[]>(INITIAL_SVC_BLACKLIST);
  const [svcTeam] = useState<SvcTeamMember[]>(INITIAL_SVC_TEAM);
  const [commissionBalance, setCommissionBalance] = useState(1245000);
  const [svcRechargeHistory, setSvcRechargeHistory] = useState([
    { id: 'srec-1', amount: 500000, time: '10:30 · Hôm qua', status: 'Thành công' },
    { id: 'srec-2', amount: 1000000, time: '14:15 · 14/11/2026', status: 'Thành công' },
  ]);

  const [chats, setChats] = useState<ChatConversation[]>(INITIAL_CHATS);
  const [activeChatTechId, setActiveChatTechId] = useState(TECHNICIANS[0].id);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);

  const [activePopup, setActivePopup] = useState<PopupId>('none');
  const [quickProduct, setQuickProduct] = useState<ServiceOption>(ALL_SERVICE_OPTIONS[1]);
  const [orderForPopup, setOrderForPopup] = useState<OrderItem | null>(null);

  const [bookingDraft, setBookingDraft] = useState<BookingDraft>({
    category: 'nails',
    selectedPackage: ALL_SERVICE_OPTIONS[1],
    selectedAddons: [],
    selectedMonthIndex: 0,
    selectedDateIndex: 0,
    selectedPeriod: 'afternoon',
    selectedTime: '16:30',
    techId: TECHNICIANS[0].id,
    addressId: SAVED_ADDRESSES[0].id,
    travelMethod: 'taxi',
    travelDistanceKm: 1.2,
    couponId: INITIAL_COUPONS[0].id,
    note: '',
    paymentChannel: 'deposit',
  });

  const currentAddress =
    addresses.find((a) => a.id === bookingDraft.addressId) ?? addresses[0];

  const totalUnreadChat =
    chats.reduce((s, c) => s + c.unread, 0) +
    notifications.filter((n) => n.unread).length;

  React.useEffect(() => {
    const tech =
      TECHNICIANS.find((t) => t.id === bookingDraft.techId) ?? TECHNICIANS[0];
    const activeMonth =
      BOOKING_MONTHS[bookingDraft.selectedMonthIndex ?? 0] ?? BOOKING_MONTHS[0];
    const activeDay =
      activeMonth.days[bookingDraft.selectedDateIndex] ?? activeMonth.days[0];
    onStateSummaryChange?.({
      ordersCount: orders.length,
      walletBalance,
      svcBalance,
      selectedPkgName: bookingDraft.selectedPackage.name,
      selectedTechName: tech.name,
      selectedTime: `${activeDay?.label} · ${bookingDraft.selectedTime}`,
      unreadMessages: totalUnreadChat,
      isLoggedIn,
    });
  }, [orders.length, walletBalance, svcBalance, bookingDraft, totalUnreadChat, isLoggedIn, onStateSummaryChange]);

  useEffect(() => {
    setShowIntroSplash(true);
    setShowWelcomeVoucher(false);
    const splashTimer = window.setTimeout(() => {
      setShowIntroSplash(false);
      if (appRole === 'cus') {
        setShowWelcomeVoucher(true);
      }
    }, 1450);

    return () => window.clearTimeout(splashTimer);
  }, [replayLaunchKey, appRole]);

  const navigate = (to: ScreenId) => {
    setActivePopup('none');
    onScreenChange(to, true);
  };

  const handleToggleAddon = (opt: ServiceOption) => {
    setSelectedAddons((prev) =>
      prev.some((x) => x.id === opt.id)
        ? prev.filter((x) => x.id !== opt.id)
        : [...prev, opt]
    );
  };

  const handleStartBooking = (
    cat: CategoryKey,
    pkg: ServiceOption,
    addons: ServiceOption[],
    techId?: string
  ) => {
    setReschedulingOrderId(null);
    setBookingDraft((prev) => ({
      ...prev,
      category: cat,
      selectedPackage: pkg,
      selectedAddons: addons,
      techId: techId ?? prev.techId,
    }));

    if (!isLoggedIn) {
      setPendingPostLoginScreen('C26');
      setAuthPromptMessage(
        `Vui lòng đăng nhập hoặc tạo tài khoản để đặt lịch dịch vụ "${pkg.name}".`
      );
      onToast('Vui lòng đăng nhập hoặc tạo tài khoản để đặt lịch!');
      navigate('C01');
      return;
    }

    navigate('C26');
  };

  const handleCompletePayment = (
    channel: 'wallet' | 'full' | 'deposit' | 'cash',
    depositAmount: number,
    grandTotal: number
  ) => {
    if (!isLoggedIn) {
      setPendingPostLoginScreen('C28');
      setAuthPromptMessage(
        'Vui lòng đăng nhập hoặc tạo tài khoản để xác nhận thanh toán & giữ lịch hẹn.'
      );
      onToast('Vui lòng đăng nhập để hoàn tất đặt lịch!');
      navigate('C01');
      return;
    }

    if (channel === 'wallet' && walletBalance < depositAmount) {
      onToast('Số dư không đủ, vui lòng chọn Chuyển khoản');
      return;
    }
    if (channel === 'wallet') {
      setWalletBalance((b) => b - depositAmount);
    }

    const tech =
      TECHNICIANS.find((t) => t.id === bookingDraft.techId) ?? TECHNICIANS[0];
    const activeMonth =
      BOOKING_MONTHS[bookingDraft.selectedMonthIndex ?? 0] ?? BOOKING_MONTHS[0];
    const day =
      activeMonth.days[bookingDraft.selectedDateIndex] ?? activeMonth.days[0];
    const pkgSubtotal =
      bookingDraft.selectedPackage.price +
      bookingDraft.selectedAddons.reduce((s, a) => s + a.price, 0);
    const appliedCoupon = coupons.find((c) => c.id === bookingDraft.couponId);
    const actualDiscount =
      appliedCoupon && pkgSubtotal >= appliedCoupon.minOrder
        ? appliedCoupon.discountAmount
        : 0;
    const actualTravelFee = bookingDraft.travelMethod === 'taxi' ? 24000 : 12000;

    const newOrd: OrderItem = {
      id: `ord-${Date.now()}`,
      code: `VAVA${String(Date.now()).slice(-6)}`,
      serviceName: bookingDraft.selectedPackage.name,
      category: bookingDraft.category,
      techId: tech.id,
      techName: tech.name,
      scheduleDate: day.full,
      scheduleTime: bookingDraft.selectedTime,
      addressLabel: currentAddress.label,
      status: 'pending',
      statusLabel: 'Chờ phục vụ',
      safetyPin: String(Math.floor(1000 + Math.random() * 8999)),
      note: bookingDraft.note || 'Không có ghi chú thêm',
      packageTotal: pkgSubtotal,
      discount: actualDiscount,
      travelFee: actualTravelFee,
      depositPaid: depositAmount,
      remainingCash: Math.max(0, grandTotal - depositAmount),
      paymentMethod:
        channel === 'wallet'
          ? 'Ví Vavarise'
          : channel === 'full'
            ? 'Chuyển khoản toàn bộ'
            : channel === 'deposit'
              ? 'Chuyển khoản đặt cọc'
              : 'Tiền mặt',
      createdAt: 'Vừa xong',
      extraMinutes: 0,
      extraFee: 0,
    };

    setOrders((prev) => [newOrd, ...prev]);
    setActiveOrderId(newOrd.id);
    navigate('C29');
    onToast('Đặt lịch thành công!');
  };

  const handleSendChatMsg = (
    techId: string,
    kind: 'text' | 'image' | 'product' | 'order',
    text?: string,
    metaPrimary?: string,
    metaSecondary?: string,
    sender: 'cus' | 'svc' = 'cus'
  ) => {
    setChats((prev) => {
      const exists = prev.some((c) => c.techId === techId);
      const tech = TECHNICIANS.find((t) => t.id === techId) ?? TECHNICIANS[0];
      const baseList = exists
        ? prev
        : [
            {
              techId,
              techName: tech.name,
              techInitials: tech.initials,
              lastTime: 'Vừa xong',
              unread: 0,
              messages: [],
            },
            ...prev,
          ];

      return baseList.map((c) => {
        if (c.techId !== techId) return c;
        return {
          ...c,
          lastTime: 'Vừa xong',
          unread: 0,
          messages: [
            ...c.messages,
            {
              id: `msg-${Date.now()}`,
              sender,
              kind,
              text,
              metaPrimary,
              metaSecondary,
              time: 'Vừa xong',
              read: true,
            },
          ],
        };
      });
    });
  };

  const handleOpenChatWithTech = (techId: string) => {
    setActiveChatTechId(techId);
    setChats((prev) => {
      if (prev.some((c) => c.techId === techId)) {
        return prev.map((c) =>
          c.techId === techId ? { ...c, unread: 0 } : c
        );
      }
      const tech = TECHNICIANS.find((t) => t.id === techId) ?? TECHNICIANS[0];
      return [
        {
          techId,
          techName: tech.name,
          techInitials: tech.initials,
          lastTime: 'Hôm nay',
          unread: 0,
          messages: [
            {
              id: `greet-${Date.now()}`,
              sender: 'svc',
              kind: 'text',
              text: `Chào bạn, ${tech.name} rất vui được tư vấn dịch vụ tại nhà cho bạn ạ!`,
              time: 'Vừa xong',
              read: true,
            },
          ],
        },
        ...prev,
      ];
    });
    navigate('C59');
  };

  const isSvcScreen = currentScreen.startsWith('S');
  const showCusBottomBar = ROOT_TABS.includes(currentScreen as BottomTabId);
  const showSvcBottomBar = SVC_ROOT_TABS.includes(currentScreen as SvcBottomTabId);

  const renderScreen = () => {
    if (
      currentScreen === 'S00' ||
      currentScreen === 'S11' ||
      currentScreen === 'S12' ||
      currentScreen === 'S13' ||
      currentScreen === 'S14' ||
      currentScreen === 'S15' ||
      currentScreen === 'S16' ||
      currentScreen === 'S17' ||
      currentScreen === 'S18' ||
      currentScreen === 'S19' ||
      currentScreen === 'S20' ||
      currentScreen === 'S21' ||
      currentScreen === 'S22'
    ) {
      return (
        <SvcExtendedScreens
          screenId={currentScreen}
          svcProfile={svcAccountProfile}
          onUpdateSvcProfile={(patch) =>
            setSvcAccountProfile((prev) => ({ ...prev, ...patch }))
          }
          orders={orders}
          onReplenishOrder={(orderId, extraMinutes, extraFee) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? {
                      ...o,
                      extraMinutes: o.extraMinutes + extraMinutes,
                      extraFee: o.extraFee + extraFee,
                      remainingCash: o.remainingCash + extraFee,
                    }
                  : o
              )
            );
            onToast(`Đã bù đơn +${extraMinutes} phút (+${formatVnd(extraFee)})`);
          }}
          chats={chats}
          onSelectChatTech={setActiveChatTechId}
          notifications={notifications}
          svcCoupons={svcCoupons}
          onAddSvcCoupon={(coupon) => {
            setSvcCoupons((prev) => [
              { ...coupon, id: `svc-cp-${Date.now()}`, claimedQty: 0 },
              ...prev,
            ]);
            onToast(`Đã phát hành mã giảm giá "${coupon.title}"`);
          }}
          svcMoments={svcMoments}
          onToggleLikeMoment={(id) =>
            setSvcMoments((prev) =>
              prev.map((m) =>
                m.id === id
                  ? { ...m, liked: !m.liked, likes: m.liked ? m.likes - 1 : m.likes + 1 }
                  : m
              )
            )
          }
          onAddMomentComment={(id, text) =>
            setSvcMoments((prev) =>
              prev.map((m) =>
                m.id === id
                  ? {
                      ...m,
                      comments: [
                        ...m.comments,
                        { id: `cm-${Date.now()}`, author: svcAccountProfile.nickname, text, time: 'Vừa xong' },
                      ],
                    }
                  : m
              )
            )
          }
          onCreateMoment={(post) =>
            setSvcMoments((prev) => [
              {
                id: `sm-${Date.now()}`,
                authorName: svcAccountProfile.nickname,
                authorInitials: 'LL',
                time: 'Vừa xong',
                topic: post.topic,
                content: post.content,
                tags: post.tags,
                likes: 1,
                liked: false,
                imageUrl: post.imageUrl,
                comments: [],
              },
              ...prev,
            ])
          }
          blacklist={svcBlacklist}
          onRemoveBlacklist={(id) => {
            setSvcBlacklist((prev) => prev.filter((b) => b.id !== id));
            onToast('Đã gỡ khách hàng khỏi Danh sách đen');
          }}
          onAddBlacklist={(guest) => {
            setSvcBlacklist((prev) => [
              { ...guest, id: `bl-${Date.now()}`, date: 'Hôm nay' },
              ...prev,
            ]);
            onToast(`Đã thêm ${guest.name} vào Danh sách đen`);
          }}
          onNavigate={navigate}
          onBack={onGoBack}
          onSwitchToCus={() => onSwitchRole('cus', 'C04')}
          onSvcLoginSuccess={() => setIsLoggedIn(true)}
          onSvcLogout={() => setIsLoggedIn(false)}
          onToast={onToast}
        />
      );
    }

    if (
      currentScreen === 'S23' ||
      currentScreen === 'S24' ||
      currentScreen === 'S25' ||
      currentScreen === 'S26' ||
      currentScreen === 'S27' ||
      currentScreen === 'S28'
    ) {
      return (
        <SvcGrowthScreens
          screenId={currentScreen}
          language={language}
          onChangeLanguage={setLanguage}
          svcServices={svcServices}
          onToggleSvcService={(id) => {
            setSvcServices((prev) =>
              prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
            );
            onToast('Đã cập nhật trạng thái dịch vụ KTV');
          }}
          onAddSvcService={(srv) => {
            setSvcServices((prev) => [
              { ...srv, id: `srv-${Date.now()}`, enabled: true },
              ...prev,
            ]);
            onToast(`Đã thêm dịch vụ "${srv.name}" vào hồ sơ KTV`);
          }}
          addresses={addresses}
          onAddAddress={(addr) => {
            const id = `addr-${Date.now()}`;
            setAddresses((prev) => [{ ...addr, id }, ...prev]);
            onToast('Đã lưu địa chỉ hoạt động mới');
          }}
          svcBalance={svcBalance}
          commissionBalance={commissionBalance}
          svcRechargeHistory={svcRechargeHistory}
          onRechargeSvcWallet={(amount) => {
            setSvcBalance((b) => b + amount);
            setCommissionBalance((c) => c + Math.round(amount * 0.05));
            setSvcRechargeHistory((prev) => [
              { id: `srec-${Date.now()}`, amount, time: 'Vừa xong · Hôm nay', status: 'Thành công' },
              ...prev,
            ]);
            onToast(`Nạp thành công ${formatVnd(amount)} vào Ví KTV`);
          }}
          svcTeam={svcTeam}
          onNavigate={navigate}
          onBack={onGoBack}
          onToast={onToast}
        />
      );
    }

    if (isSvcScreen) {
      return (
        <SvcScreens
          screenId={currentScreen as 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09' | 'S10'}
          orders={orders}
          activeOrderId={activeOrderId}
          onSelectOrder={setActiveOrderId}
          onUpdateOrderStatus={(orderId, status, label) => {
            const target = orders.find((o) => o.id === orderId);
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId ? { ...o, status, statusLabel: label } : o
              )
            );
            if (status === 'done' && target) {
              const gross = target.packageTotal;
              const fee = Math.round(gross * 0.15);
              const tax = Math.round(gross * 0.025);
              const net = gross - fee - tax;
              setSvcBalance((b) => b + net);
              setSvcIncomeLogs((prev) => [
                {
                  id: `inc-${Date.now()}`,
                  orderCode: target.code,
                  serviceName: target.serviceName,
                  grossAmount: gross,
                  platformFee: fee,
                  taxAmount: tax,
                  netAmount: net,
                  time: 'Vừa hoàn tất',
                },
                ...prev,
              ]);
              onToast(`Hoàn tất đơn! Đã cộng +${formatVnd(net)} vào Ví KTV`);
            } else {
              onToast(`Đã cập nhật trạng thái: ${label}`);
            }
          }}
          svcBalance={svcBalance}
          svcIncomeLogs={svcIncomeLogs}
          bankCards={svcBankCards}
          onAddBankCard={(card) => {
            const id = `bank-${Date.now()}`;
            setSvcBankCards((prev) => [{ ...card, id }, ...prev]);
            onToast(`Đã liên kết ${card.shortName} (****${card.accountNumber.slice(-4)})`);
          }}
          onSetDefaultBank={(id) => {
            setSvcBankCards((prev) =>
              prev.map((c) => ({ ...c, isDefault: c.id === id }))
            );
            onToast('Đã cập nhật thẻ ngân hàng mặc định');
          }}
          onDeleteBankCard={(id) => {
            setSvcBankCards((prev) => prev.filter((c) => c.id !== id));
            onToast('Đã gỡ thẻ ngân hàng');
          }}
          withdrawRecords={svcWithdrawRecords}
          onSubmitWithdraw={({ amount, bankShortName, accountNumber, holderName }) => {
            setSvcBalance((b) => Math.max(0, b - amount));
            setSvcWithdrawRecords((prev) => [
              {
                id: `wd-${Date.now()}`,
                amount,
                fee: 0,
                netAmount: amount,
                bankShortName,
                accountLast4: accountNumber.slice(-4),
                holderName,
                status: 'success',
                statusLabel: 'Đã chuyển khoản',
                createdAt: 'Vừa xong · Hôm nay',
              },
              ...prev,
            ]);
            onToast(`Đã gửi lệnh rút ${formatVnd(amount)} về ${bankShortName}`);
          }}
          serviceRangeKm={svcRangeKm}
          onChangeServiceRangeKm={setSvcRangeKm}
          chats={chats}
          activeChatTechId={activeChatTechId}
          onSendSvcChatMsg={(techId, kind, text, mp, ms) =>
            handleSendChatMsg(techId, kind, text, mp, ms, 'svc')
          }
          onNavigate={navigate}
          onBack={onGoBack}
          onSwitchToCus={() => onSwitchRole('cus', 'C04')}
          onToast={onToast}
        />
      );
    }

    if (currentScreen === 'C01' || currentScreen === 'C02' || currentScreen === 'C03') {
      return (
        <AuthScreens
          screenId={currentScreen}
          language={language}
          userProfile={userProfile}
          authPromptMessage={authPromptMessage}
          onUpdateProfile={(p) => setUserProfile((prev) => ({ ...prev, ...p }))}
          onNavigate={navigate}
          onBack={onGoBack}
          onOpenPopup={setActivePopup}
          onLoginSuccess={(provider, role = appRole) => {
            setIsLoggedIn(true);
            if (role === 'svc') {
              setPendingPostLoginScreen(null);
              setAuthPromptMessage(null);
              onSwitchRole('svc', 'S01');
              onToast(`Đăng nhập Cổng KTV thành công (${provider || 'SVC'})!`);
              return;
            }
            const nextTarget = pendingPostLoginScreen ?? 'C04';
            setPendingPostLoginScreen(null);
            setAuthPromptMessage(null);
            navigate(nextTarget);
            onToast(
              pendingPostLoginScreen
                ? `Đăng nhập ${provider || ''} thành công! Tiếp tục đặt lịch hẹn.`
                : `Đăng nhập thành công (${provider || 'Vavarise'})!`
            );
          }}
          onToast={onToast}
        />
      );
    }

    if (
      currentScreen === 'C04' ||
      currentScreen === 'C05' ||
      currentScreen === 'C06' ||
      currentScreen === 'C07' ||
      currentScreen === 'C15' ||
      currentScreen === 'C16' ||
      currentScreen === 'C17'
    ) {
      return (
        <HomeExploreScreens
          screenId={currentScreen}
          selectedCity={selectedCity}
          onSelectCity={(city) => {
            setSelectedCity(city);
            onToast(`Đã chuyển khu vực: ${city}`);
          }}
          addresses={addresses}
          selectedAddressId={bookingDraft.addressId}
          onSelectAddress={(id) => {
            setBookingDraft((prev) => ({ ...prev, addressId: id }));
            onToast('Đã chọn địa chỉ dịch vụ');
          }}
          selectedPost={selectedPost}
          onSelectPost={setSelectedPost}
          likedPosts={likedPosts}
          onToggleLikePost={(id) => {
            const next = !likedPosts[id];
            setLikedPosts((prev) => ({ ...prev, [id]: next }));
            onToast(next ? 'Đã thích' : 'Đã bỏ thích');
          }}
          savedPosts={savedPosts}
          onToggleSavePost={(id) => {
            const next = !savedPosts[id];
            setSavedPosts((prev) => ({ ...prev, [id]: next }));
            onToast(next ? 'Đã lưu vào mục Yêu thích' : 'Đã bỏ lưu yêu thích');
          }}
          exploreTab={exploreTab}
          onChangeExploreTab={setExploreTab}
          followedTechs={followedTechs}
          onToggleFollowTech={(techId) => {
            const next = !followedTechs[techId];
            setFollowedTechs((prev) => ({ ...prev, [techId]: next }));
            onToast(next ? 'Đã theo dõi KTV' : 'Đã bỏ theo dõi KTV');
          }}
          onNavigate={navigate}
          onBack={onGoBack}
          onSelectTech={(id) => {
            setSelectedTechId(id);
            setBookingDraft((prev) => ({ ...prev, techId: id }));
          }}
          onOpenQuickProduct={(opt) => {
            setQuickProduct(opt);
            setActivePopup('P01');
          }}
          onStartBookFromExplore={(cat, optId, techId) => {
            const pkg =
              ALL_SERVICE_OPTIONS.find((o) => o.id === optId) ??
              ALL_SERVICE_OPTIONS[0];
            handleStartBooking(cat, pkg, [], techId);
          }}
          onOpenPopup={setActivePopup}
          onToast={onToast}
          voucherClaimed={voucherClaimed}
          onOpenWelcomeVoucher={() => setShowWelcomeVoucher(true)}
        />
      );
    }

    if (
      currentScreen === 'C08' ||
      currentScreen === 'C09' ||
      currentScreen === 'C11' ||
      currentScreen === 'C14' ||
      currentScreen === 'C18' ||
      currentScreen === 'C19' ||
      currentScreen === 'C20' ||
      currentScreen === 'C21' ||
      currentScreen === 'C22' ||
      currentScreen === 'C23' ||
      currentScreen === 'C24'
    ) {
      return (
        <TechServiceScreens
          screenId={currentScreen}
          currentAddress={currentAddress}
          selectedTechId={selectedTechId}
          bookingTime={bookingDraft.selectedTime}
          bookingDateFull={
            (
              BOOKING_MONTHS[bookingDraft.selectedMonthIndex ?? 0] ??
              BOOKING_MONTHS[0]
            ).days[bookingDraft.selectedDateIndex]?.full ?? '20/11/2026'
          }
          onSelectTech={(id) => {
            setSelectedTechId(id);
            setBookingDraft((prev) => ({ ...prev, techId: id }));
          }}
          techFilterCategory={techFilterCategory}
          techFilterSlot={techFilterSlot}
          techSort={techSort}
          selectedProduct={selectedProduct}
          onSelectProduct={setSelectedProduct}
          selectedAddons={selectedAddons}
          onToggleAddon={handleToggleAddon}
          onNavigate={navigate}
          onBack={onGoBack}
          onOpenPopup={(p) => {
            setQuickProduct(selectedProduct);
            setActivePopup(p);
          }}
          onStartBooking={handleStartBooking}
          onOpenChatWithTech={handleOpenChatWithTech}
        />
      );
    }

    if (
      currentScreen === 'C25' ||
      currentScreen === 'C26' ||
      currentScreen === 'C27' ||
      currentScreen === 'C28' ||
      currentScreen === 'C29' ||
      currentScreen === 'C31' ||
      currentScreen === 'C32' ||
      currentScreen === 'C33' ||
      currentScreen === 'C34'
    ) {
      return (
        <BookingOrderScreens
          screenId={currentScreen}
          bookingDraft={bookingDraft}
          onUpdateDraft={(p) => setBookingDraft((prev) => ({ ...prev, ...p }))}
          addresses={addresses}
          coupons={coupons}
          walletBalance={walletBalance}
          orders={orders}
          activeOrderId={activeOrderId}
          onSelectOrder={setActiveOrderId}
          reschedulingOrderId={reschedulingOrderId}
          onStartReschedule={(orderId) => {
            setReschedulingOrderId(orderId);
            setActiveOrderId(orderId);
            navigate('C26');
            onToast('Chọn ngày & khung giờ mới cho lịch hẹn của bạn');
          }}
          onConfirmReschedule={(orderId, newDate, newTime) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? { ...o, scheduleDate: newDate, scheduleTime: newTime }
                  : o
              )
            );
            setReschedulingOrderId(null);
            navigate('C31');
            onToast(`Đã đổi lịch hẹn sang ${newTime} · ${newDate}`);
          }}
          onCompletePayment={handleCompletePayment}
          onSubmitOrderReview={(orderId) => {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === orderId
                  ? { ...o, status: 'done', statusLabel: 'Hoàn thành', reviewed: true }
                  : o
              )
            );
            setPoints((p) => p + 50);
            navigate('C31');
          }}
          onNavigate={navigate}
          onBack={onGoBack}
          onOpenPopup={(p, ord) => {
            setOrderForPopup(ord ?? null);
            setActivePopup(p);
          }}
          onOpenChatWithTech={handleOpenChatWithTech}
          onToast={onToast}
        />
      );
    }

    return (
      <MessageAccountScreens
        screenId={currentScreen as Exclude<
          ScreenId,
          | 'C01'
          | 'C02'
          | 'C03'
          | 'C04'
          | 'C05'
          | 'C06'
          | 'C07'
          | 'C08'
          | 'C09'
          | 'C11'
          | 'C14'
          | 'C15'
          | 'C16'
          | 'C17'
          | 'C18'
          | 'C19'
          | 'C20'
          | 'C21'
          | 'C22'
          | 'C23'
          | 'C24'
          | 'C25'
          | 'C26'
          | 'C27'
          | 'C28'
          | 'C29'
          | 'C31'
          | 'C32'
          | 'C33'
          | 'C34'
          | 'S00'
          | 'S01'
          | 'S02'
          | 'S03'
          | 'S04'
          | 'S05'
          | 'S06'
          | 'S07'
          | 'S08'
          | 'S09'
          | 'S10'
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
          | 'S22'
          | 'S23'
          | 'S24'
          | 'S25'
          | 'S26'
          | 'S27'
          | 'S28'
        >}
        isLoggedIn={isLoggedIn}
        userProfile={userProfile}
        onUpdateProfile={(p) => setUserProfile((prev) => ({ ...prev, ...p }))}
        language={language}
        chats={chats}
        activeChatTechId={activeChatTechId}
        onSelectChatTech={(id) => {
          setActiveChatTechId(id);
          setChats((prev) =>
            prev.map((c) => (c.techId === id ? { ...c, unread: 0 } : c))
          );
        }}
        onSendChatMsg={handleSendChatMsg}
        notifications={notifications}
        onMarkAllNotificationsRead={() => {
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
          onToast('Đã đánh dấu đã đọc tất cả thông báo');
        }}
        coupons={coupons}
        selectedCouponId={bookingDraft.couponId}
        onApplyCouponToDraft={(id) =>
          setBookingDraft((prev) => ({ ...prev, couponId: id }))
        }
        walletBalance={walletBalance}
        topupHistory={topupHistory}
        onTopupWallet={(amount) => {
          setWalletBalance((b) => b + amount);
          setTopupHistory((prev) => [
            {
              id: `top-${Date.now()}`,
              amount,
              time: 'Vừa xong · Hôm nay',
              status: 'Thành công',
            },
            ...prev,
          ]);
          onToast(`Nạp thành công ${formatVnd(amount)} vào Ví`);
        }}
        points={points}
        checkedInToday={checkedInToday}
        onCheckIn={() => {
          if (!checkedInToday) {
            setCheckedInToday(true);
            setPoints((p) => p + 50);
            onToast('Điểm danh thành công! +50 điểm thưởng');
          }
        }}
        addresses={addresses}
        onAddAddress={(addr) => {
          const id = `addr-${Date.now()}`;
          setAddresses((prev) => [{ ...addr, id }, ...prev]);
          setBookingDraft((prev) => ({ ...prev, addressId: id }));
          onToast('Đã lưu địa chỉ dịch vụ mới');
        }}
        orders={orders}
        onViewServiceDetail={(pkg) => {
          setSelectedProduct(pkg);
          navigate('C23');
        }}
        onReviewOrder={(orderId) => {
          setActiveOrderId(orderId);
          navigate('C33');
        }}
        savedPostsCount={Object.values(savedPosts).filter(Boolean).length}
        onOpenSavedExplore={() => {
          setExploreTab('collected');
          navigate('C15');
        }}
        onNavigate={navigate}
        onBack={onGoBack}
        onOpenPopup={setActivePopup}
        onLogout={() => {
          setIsLoggedIn(false);
          navigate('C01');
          onToast('Đã đăng xuất');
        }}
        onSwitchToSvc={() => onSwitchRole('svc', 'S01')}
        onToast={onToast}
      />
    );
  };

  return (
    <div className="relative w-full flex-1 min-h-0 bg-[#f9f9f9] flex flex-col overflow-hidden">
      {/* Animated Screen Viewport (non-blocking transition prevents blank/stalled screens) */}
      <div className="flex-1 min-h-0 relative overflow-hidden bg-[#f9f9f9]">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 flex flex-col overflow-x-hidden"
        >
          <ScreenErrorBoundary
            screenKey={currentScreen}
            onRecover={() => onScreenChange(isSvcScreen ? 'S01' : 'C04', false)}
          >
            {renderScreen()}
          </ScreenErrorBoundary>
        </motion.div>
      </div>

      {/* 5-Tab Bottom Navigation Bar on CUS Root Tabs */}
      {showCusBottomBar && (
        <nav
          aria-label="Điều hướng chính ứng dụng"
          className="h-[62px] bg-white/95 backdrop-blur-md border-t border-[#eeeeee] grid grid-cols-5 items-center px-1 shrink-0 z-20"
        >
          {[
            { id: 'C04' as const, label: 'Trang chủ', icon: Home },
            { id: 'C08' as const, label: 'Kỹ thuật viên', icon: Users },
            { id: 'C15' as const, label: 'Khám phá', icon: Compass },
            {
              id: 'C58' as const,
              label: 'Tin nhắn',
              icon: MessageCircle,
              badge: totalUnreadChat,
            },
            { id: 'C35' as const, label: 'Tài khoản', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = currentScreen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onScreenChange(tab.id, false)}
                className="relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-[#16ada8]' : 'text-[#748C92]'
                    }`}
                  />
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ff2442] text-white text-[9.5px] font-extrabold flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>
                <span
                  className={`text-[10px] font-bold tracking-tight whitespace-nowrap ${
                    active ? 'text-[#16ada8]' : 'text-[#748C92]'
                  }`}
                >
                  {tab.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="vava-bottom-tab-dot"
                    className="w-4 h-0.5 rounded-full bg-[#1bd7d2]"
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* 5-Tab Bottom Navigation Bar on SVC Root Tabs (Figma: Đơn hàng, Thu nhập, Cộng đồng, Tin nhắn, Của tôi) */}
      {showSvcBottomBar && (
        <nav
          aria-label="Điều hướng Cổng Kỹ thuật viên"
          className="h-[62px] bg-white/95 backdrop-blur-md border-t border-[#eeeeee] grid grid-cols-5 items-center px-1 shrink-0 z-20"
        >
          {[
            { id: 'S01' as const, label: 'Đơn hàng', icon: ClipboardList },
            { id: 'S03' as const, label: 'Thu nhập', icon: Wallet },
            { id: 'S20' as const, label: 'Cộng đồng', icon: Sparkles },
            {
              id: 'S17' as const,
              label: 'Tin nhắn',
              icon: MessageCircle,
              badge: totalUnreadChat,
            },
            { id: 'S09' as const, label: 'Của tôi', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = currentScreen === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => onScreenChange(tab.id, false)}
                className="relative h-full flex flex-col items-center justify-center gap-0.5 cursor-pointer px-0.5"
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 transition-colors ${
                      active ? 'text-[#16ada8]' : 'text-[#748C92]'
                    }`}
                  />
                  {tab.badge && tab.badge > 0 ? (
                    <motion.span
                      animate={{ scale: [1, 1.14, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#ff2442] text-white text-[9.5px] font-extrabold flex items-center justify-center tabular-nums shadow-xs"
                    >
                      {tab.badge}
                    </motion.span>
                  ) : null}
                </div>
                <span
                  className={`text-[10px] font-bold tracking-tight whitespace-nowrap ${
                    active ? 'text-[#16ada8]' : 'text-[#748C92]'
                  }`}
                >
                  {tab.label}
                </span>
                {active && (
                  <motion.span
                    layoutId="vava-svc-bottom-tab-dot"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="w-5 h-[2.5px] rounded-full bg-[#1bd7d2]"
                  />
                )}
              </motion.button>
            );
          })}
        </nav>
      )}

      {/* Interactive Popups P01-P11 */}
      <PopupSheets
        activePopup={activePopup}
        onClose={() => setActivePopup('none')}
        language={language}
        onChangeLanguage={setLanguage}
        techFilterCategory={techFilterCategory}
        onChangeTechFilterCategory={setTechFilterCategory}
        techFilterSlot={techFilterSlot}
        onChangeTechFilterSlot={setTechFilterSlot}
        techSort={techSort}
        onChangeTechSort={setTechSort}
        quickProduct={quickProduct}
        onQuickBook={(pkg, addons) => {
          setActivePopup('none');
          const inferredCat: CategoryKey = pkg.id.startsWith('lash-')
            ? 'eyelash'
            : pkg.id.startsWith('mu-')
              ? 'makeup'
              : pkg.id.startsWith('spa-')
                ? 'spa'
                : 'nails';
          handleStartBooking(inferredCat, pkg, addons);
        }}
        travelMethod={bookingDraft.travelMethod}
        onSelectTravelMethod={(m) =>
          setBookingDraft((prev) => ({ ...prev, travelMethod: m }))
        }
        activeOrderForAction={orderForPopup}
        onConfirmCancelOrder={(orderId) => {
          const target = orders.find((o) => o.id === orderId);
          setOrders((prev) =>
            prev.map((o) =>
              o.id === orderId
                ? { ...o, status: 'cancelled', statusLabel: 'Đã hủy · Hoàn cọc' }
                : o
            )
          );
          if (target) {
            setWalletBalance((b) => b + target.depositPaid);
          }
          setActivePopup('none');
          onToast('Đã hủy lịch hẹn & hoàn 100% tiền cọc về Ví');
        }}
        onConfirmAddTime={(orderId, minutes, fee) => {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    extraMinutes: o.extraMinutes + minutes,
                    extraFee: o.extraFee + fee,
                    remainingCash: o.remainingCash + fee,
                  }
                : o
            )
          );
          setActivePopup('none');
          onToast(`Đã thêm ${minutes} phút (+${formatVnd(fee)})`);
        }}
        onToast={onToast}
      />

      {/* First-Launch Animated Splash Screen */}
      <AnimatePresence>
        {showIntroSplash && (
          <motion.div
            key={`vava-splash-${replayLaunchKey}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-50 bg-gradient-to-br from-[#1BD7D2] via-[#16ADA8] to-[#0D807C] flex flex-col items-center justify-between p-6 text-white overflow-hidden"
          >
            {/* Subtle glowing background rings */}
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/15 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-16 w-64 h-64 rounded-full bg-[#ff2442]/25 blur-2xl pointer-events-none" />

            <div className="w-full flex justify-end pt-1 relative z-10">
              <button
                type="button"
                onClick={() => {
                  setShowIntroSplash(false);
                  if (appRole === 'cus') {
                    setShowWelcomeVoucher(true);
                  }
                }}
                className="px-3 py-1 rounded-xl bg-white/20 backdrop-blur-sm text-[11.5px] font-bold text-white cursor-pointer"
              >
                Bỏ qua ›
              </button>
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="relative flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0.75, opacity: 0 }}
                  animate={{ scale: [0.95, 1.18, 1.05], opacity: [0.55, 0.2, 0.4] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute w-32 h-32 rounded-[36px] border-2 border-white/50"
                />
                <motion.div
                  initial={{ scale: 0.5, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="w-24 h-24 rounded-[28px] bg-white p-2 shadow-[0_24px_48px_-12px_rgba(11,64,62,0.45)] flex items-center justify-center"
                >
                  <VavaBrandLogo variant="square" className="w-full h-full" />
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 flex flex-col items-center"
              >
                <div className="px-4 py-2 rounded-2xl bg-white/95 shadow-sm">
                  <VavaBrandLogo variant="long" className="h-6 w-auto" />
                </div>
                <p className="mt-3 text-[15.5px] font-extrabold tracking-tight">
                  {appRole === 'svc'
                    ? 'VAVARise Tech · Cổng Kỹ thuật viên'
                    : 'Thư giãn riêng tư · Làm đẹp tận nơi'}
                </p>
                <p className="mt-1 text-[12px] text-[#FFE4D3] font-bold">
                  {appRole === 'svc'
                    ? 'Chủ động khung giờ · Thu nhập minh bạch · An toàn 24/7'
                    : 'Tặng ngay Voucher 70.000 đ cho lịch hẹn đầu tiên'}
                </p>

                {appRole === 'svc' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38, duration: 0.35 }}
                    className="mt-4 flex flex-wrap justify-center gap-2"
                  >
                    {['Nhận đơn nhanh', 'Rút Bank 0đ phí', 'Định vị SOS 24/7'].map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 rounded-xl bg-white/18 backdrop-blur-sm border border-white/25 text-[10.5px] font-bold text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>

            <div className="w-full max-w-[220px] space-y-2 pb-4 relative z-10">
              <div className="h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-white via-[#FFE2CF] to-[#ff2442]"
                />
              </div>
              <p className="text-center text-[10.5px] font-semibold text-white/85">
                {appRole === 'svc'
                  ? 'Đang đồng bộ đơn hàng & lịch làm việc khu vực...'
                  : 'Đang chuẩn bị ưu đãi dành riêng cho bạn...'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* First-Launch Welcome Voucher Gift Popup (CUS Only) */}
      <AnimatePresence>
        {!showIntroSplash && showWelcomeVoucher && appRole === 'cus' && (
          <motion.div
            key="vava-welcome-voucher-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-50 bg-[#17252A]/55 backdrop-blur-[3px] flex items-center justify-center p-6"
            onClick={() => setShowWelcomeVoucher(false)}
          >
            <motion.div
              key="vava-welcome-voucher-card"
              initial={{ scale: 0.82, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full rounded-[28px] bg-white overflow-hidden shadow-[0_28px_64px_-16px_rgba(16,80,78,0.55)] border border-[#BCE8E6]"
            >
              {/* Top celebratory Teal + Orange gradient header */}
              <div className="relative bg-gradient-to-br from-[#1BD7D2] via-[#16ADA8] to-[#0E8380] px-6 pt-6 pb-6 text-white text-center overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowWelcomeVoucher(false)}
                  aria-label="Đóng ưu đãi"
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-[20px] bg-white/20 flex items-center justify-center text-white cursor-pointer z-10"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Animated floating sparkles */}
                <motion.div
                  animate={{ y: [0, -5, 0], rotate: [0, 8, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#ff2d92] to-[#ff2d92] text-white flex items-center justify-center mx-auto shadow-lg ring-4 ring-white/25"
                >
                  <Gift className="w-7 h-7" />
                </motion.div>

                <p className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-[#FFE2CF]">
                  Quà chào mừng thành viên mới
                </p>
                <h2 className="mt-1 text-[21px] font-extrabold leading-tight">
                  Tặng bạn Voucher 70.000đ
                </h2>
                <p className="mt-1 text-[12px] text-white/90">
                  Áp dụng ngay cho lịch hẹn Làm móng, Nối mi, Trang điểm hoặc Spa tại nhà
                </p>
              </div>

              {/* Ticket card body */}
              <div className="p-6 space-y-4 bg-[#f9f9f9]">
                <div className="relative rounded-2xl bg-white border-2 border-dashed border-[#16ADA8]/55 p-4 flex items-center justify-between gap-3 overflow-hidden shadow-sm">
                  <div className="animate-vava-shimmer absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-[#1BD7D2]/20 to-transparent pointer-events-none" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[#ff2442]">
                      <Ticket className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[12px] font-extrabold tracking-wide">
                        VAVA70K
                      </span>
                    </div>
                    <p className="mt-1 text-[13.5px] font-extrabold text-[#17252A]">
                      Ưu đãi Lịch hẹn đầu tiên
                    </p>
                    <p className="text-[11px] text-[#566E74] mt-0.5">
                      Lịch hẹn từ 250.000 đ · HSD 31/12/2026
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[22px] font-extrabold text-[#ff2442] tabular-nums leading-none">
                      -70K
                    </p>
                    <p className="text-[10px] font-bold text-[#16ADA8] mt-1">
                      Miễn phí lưu
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVoucherClaimed(true);
                      setBookingDraft((prev) => ({ ...prev, couponId: 'cp-1' }));
                      setShowWelcomeVoucher(false);
                      navigate('C18');
                      onToast('Đã áp dụng Voucher VAVA70K (-70.000 đ)!');
                    }}
                    className="relative overflow-hidden w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] shadow-md cursor-pointer active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <span className="animate-vava-shimmer absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
                    <Sparkles className="w-4 h-4" />
                    <span>Nhận Voucher &amp; Đặt lịch ngay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVoucherClaimed(true);
                      setBookingDraft((prev) => ({ ...prev, couponId: 'cp-1' }));
                      setShowWelcomeVoucher(false);
                      onToast('Đã lưu Voucher VAVA70K (-70.000 đ) vào Ví ưu đãi!');
                    }}
                    className="w-full h-10 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] font-bold text-[12.5px] cursor-pointer hover:bg-[#effbfb] transition-colors"
                  >
                    Lưu vào Ví ưu đãi, dùng sau
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
