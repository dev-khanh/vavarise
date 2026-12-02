import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  Gift,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  MapPin,
  Plus,
  ReceiptText,
  SendHorizontal,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Trash2,
  UserCheck,
  Wallet,
} from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  FAQ_ITEMS,
  formatVnd,
  TECHNICIANS,
  VAVA_PRODUCT_PHOTOS,
} from '../../../data/appMockData';
import {
  AddressItem,
  AppNotification,
  ChatConversation,
  CouponItem,
  LanguageCode,
  OrderItem,
  PopupId,
  ScreenId,
  ServiceOption,
} from '../../../types/app';
import { MobilePageHeader, TechAvatar, VavaBrandLogo } from '../VavaArt';

interface MessageAccountScreensProps {
  screenId:
    | 'C58'
    | 'C59'
    | 'C60'
    | 'C35'
    | 'C36'
    | 'C37'
    | 'C38'
    | 'C39'
    | 'C40'
    | 'C41'
    | 'C42'
    | 'C43'
    | 'C44'
    | 'C47'
    | 'C49'
    | 'C50'
    | 'C62'
    | 'C63'
    | 'C64'
    | 'C65'
    | 'C66'
    | 'C67'
    | 'C68'
    | 'C69'
    | 'C70'
    | 'C71'
    | 'C73'
    | 'C74'
    | 'C75';
  isLoggedIn: boolean;
  userProfile: {
    nickname: string;
    gender: 'Nam' | 'Nữ';
    birthday: string;
    phone: string;
  };
  onUpdateProfile: (patch: Partial<{
    nickname: string;
    gender: 'Nam' | 'Nữ';
    birthday: string;
    phone: string;
  }>) => void;
  language: LanguageCode;
  chats: ChatConversation[];
  activeChatTechId: string;
  onSelectChatTech: (techId: string) => void;
  onSendChatMsg: (
    techId: string,
    kind: 'text' | 'image' | 'product' | 'order',
    text?: string,
    metaPrimary?: string,
    metaSecondary?: string
  ) => void;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
  coupons: CouponItem[];
  selectedCouponId: string | null;
  onApplyCouponToDraft: (couponId: string) => void;
  walletBalance: number;
  topupHistory: { id: string; amount: number; time: string; status: string }[];
  onTopupWallet: (amount: number) => void;
  points: number;
  checkedInToday: boolean;
  onCheckIn: () => void;
  addresses: AddressItem[];
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  onSetDefaultAddress: (id: string) => void;
  onDeleteAddress: (id: string) => void;
  onAddAddress: (addr: Omit<AddressItem, 'id'>) => void;
  orders: OrderItem[];
  onViewServiceDetail?: (pkg: ServiceOption) => void;
  onReviewOrder?: (orderId: string) => void;
  savedPostsCount?: number;
  onOpenSavedExplore?: () => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onOpenPopup: (popup: PopupId) => void;
  onLogout: () => void;
  onSwitchToSvc?: () => void;
  onToast: (msg: string) => void;
}

export const MessageAccountScreens: React.FC<MessageAccountScreensProps> = ({
  screenId,
  isLoggedIn,
  userProfile,
  onUpdateProfile,
  language,
  chats,
  activeChatTechId,
  onSelectChatTech,
  onSendChatMsg,
  notifications,
  onMarkAllNotificationsRead,
  coupons,
  selectedCouponId,
  onApplyCouponToDraft,
  walletBalance,
  topupHistory,
  onTopupWallet,
  points,
  checkedInToday,
  onCheckIn,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onAddAddress,
  orders,
  onViewServiceDetail,
  onReviewOrder,
  savedPostsCount = 0,
  onOpenSavedExplore,
  onNavigate,
  onBack,
  onOpenPopup,
  onLogout,
  onSwitchToSvc,
  onToast,
}) => {
  const [chatDraft, setChatDraft] = useState('');
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState('500000');
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrDetail, setNewAddrDetail] = useState('');
  const [newAddrTag, setNewAddrTag] = useState<'Nhà' | 'Công ty' | 'Khác'>('Nhà');
  const [newAddrIsDefault, setNewAddrIsDefault] = useState(false);
  const [activeCouponDetail, setActiveCouponDetail] = useState<CouponItem>(
    coupons[0]
  );

  // C39 / C40 validation states
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [deleteReason, setDeleteReason] = useState('Ít sử dụng dịch vụ tại nhà');
  const [deleteOtp, setDeleteOtp] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const chatScrollRef = React.useRef<HTMLDivElement | null>(null);

  // C58: Danh sách Tin nhắn
  if (screenId === 'C58') {
    const unreadNotis = notifications.filter((n) => n.unread).length;
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <header className="bg-white border-b border-[#eeeeee] px-4 h-[52px] flex items-center justify-between shrink-0">
          <h1 className="text-[16px] font-extrabold text-[#17252A]">Tin nhắn</h1>
          <button
            type="button"
            onClick={() => onNavigate('C60')}
            className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2]/70 text-[12px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer transition-colors"
          >
            Thông báo ({unreadNotis})
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('C60')}
            className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-[#fff1f3] text-[#ff2442] flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </span>
              <div className="text-left min-w-0">
                <p className="text-[13.5px] font-extrabold text-[#17252A]">
                  Thông báo hệ thống
                </p>
                <p className="text-[11.5px] text-[#566E74] truncate">
                  {notifications[0]?.title}
                </p>
              </div>
            </div>
            {unreadNotis > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#ff2442] text-white text-[11px] font-extrabold tabular-nums">
                {unreadNotis}
              </span>
            )}
          </button>

          <p className="text-[12px] font-bold text-[#566E74] pt-1">
            Hội thoại với Kỹ thuật viên
          </p>

          {chats.map((conv) => {
            const last = conv.messages[conv.messages.length - 1];
            return (
              <button
                key={conv.techId}
                type="button"
                onClick={() => {
                  onSelectChatTech(conv.techId);
                  onNavigate('C59');
                }}
                className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#16ADA8]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <TechAvatar
                    initials={conv.techInitials}
                    imageUrl={TECHNICIANS.find((t) => t.id === conv.techId)?.avatarUrl}
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-extrabold text-[#17252A] truncate">
                      {conv.techName}
                    </p>
                    <p className="text-[12px] text-[#566E74] truncate">
                      {last?.kind === 'order'
                        ? last.metaPrimary
                        : last?.text || 'Đã gửi tệp đính kèm'}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <p className="text-[11px] text-[#566E74] tabular-nums">
                    {conv.lastTime}
                  </p>
                  {conv.unread > 0 && (
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-[#ff2442] text-white text-[10px] font-bold tabular-nums">
                      {conv.unread}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // C59: Trò chuyện 1-1 (CUS <-> SVC)
  if (screenId === 'C59') {
    const conv =
      chats.find((c) => c.techId === activeChatTechId) ?? chats[0];

    const sendText = (override?: string) => {
      const txt = (override ?? chatDraft).trim();
      if (!txt) return;
      onSendChatMsg(conv.techId, 'text', txt);
      if (!override) setChatDraft('');
      window.setTimeout(() => {
        chatScrollRef.current?.scrollTo({
          top: chatScrollRef.current.scrollHeight,
          behavior: 'smooth',
        });
      }, 60);
    };

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title={conv.techName}
          onBack={onBack}
          rightSlot={
            <div className="flex items-center gap-2">
              {onSwitchToSvc && (
                <button
                  type="button"
                  onClick={() => {
                    onSwitchToSvc();
                    onNavigate('S10');
                  }}
                  className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2] text-[10.5px] font-extrabold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer whitespace-nowrap"
                >
                  Góc KTV
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('C09')}
                className="px-3 py-1 rounded-xl bg-[#1bd7d2] text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
              >
                Hồ sơ KTV
              </button>
            </div>
          }
        />

        {/* Safety & Service Reminder Bar */}
        <div className="px-4 py-2 bg-[#EFFBFB] border-b border-[#D8ECEB] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
            <span className="text-[11px] font-semibold text-[#0F7D79] truncate">
              Trò chuyện bảo mật · Không giao dịch ngoài hệ thống
            </span>
          </div>
          <span className="text-[10.5px] font-bold text-[#ff2442] shrink-0">
            Trực tuyến
          </span>
        </div>

        <div
          ref={chatScrollRef}
          className="flex-1 overflow-y-auto p-4 space-y-3"
        >
          {conv.messages.map((m) => {
            const isOwn = m.sender === 'cus';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
              >
                {m.kind === 'text' && (
                  <div
                    className={`max-w-[78%] px-4 py-3 rounded-2xl text-[13px] leading-relaxed ${
                      isOwn
                        ? 'bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] text-white rounded-br-md shadow-xs'
                        : 'bg-white border border-[#eeeeee] text-[#17252A] rounded-bl-md shadow-xs'
                    }`}
                  >
                    {m.text}
                  </div>
                )}
                {m.kind === 'order' && (
                  <div className="max-w-[84%] p-3 rounded-2xl bg-white border border-[#16ADA8]/40 shadow-sm space-y-1">
                    <p className="text-[11px] font-mono font-bold text-[#ff2442]">
                      {m.metaPrimary}
                    </p>
                    <p className="text-[12.5px] font-bold text-[#17252A]">
                      {m.metaSecondary}
                    </p>
                  </div>
                )}
                {m.kind === 'product' && (
                  <div className="max-w-[84%] p-3 rounded-2xl bg-white border border-[#eeeeee] shadow-sm space-y-1">
                    <p className="text-[11px] font-bold text-[#16ADA8]">
                      Dịch vụ quan tâm
                    </p>
                    <p className="text-[12.5px] font-bold text-[#17252A]">
                      {m.metaPrimary}
                    </p>
                    <p className="text-[12px] font-extrabold text-[#ff2442] tabular-nums">
                      {m.metaSecondary}
                    </p>
                  </div>
                )}
                {m.kind === 'image' && (
                  <div className="p-2 rounded-2xl bg-white border border-[#eeeeee] shadow-xs max-w-[180px]">
                    <img
                      src={VAVA_PRODUCT_PHOTOS.nails}
                      alt={m.metaPrimary || 'Ảnh mẫu dịch vụ'}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 rounded-xl object-cover"
                    />
                    <p className="mt-2 text-[11px] font-semibold text-[#17252A]">
                      {m.metaPrimary || 'Ảnh mẫu dịch vụ'}
                    </p>
                  </div>
                )}
                <span className="mt-0.5 text-[10px] text-[#7D959A] tabular-nums">
                  {m.time}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quick Reply Chips */}
        <div className="px-3 py-2 bg-[#F8FCFC] border-t border-[#EBF6F5] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {[
            'Khi nào em qua tới nơi?',
            'Chị chọn mẫu thạch sữa nhé',
            'Nhắn chị khi tới sảnh nhé!',
          ].map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => sendText(quick)}
              className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2]/60 hover:border-[#1bd7d2] hover:bg-[#effbfb] text-[11px] font-semibold text-[#16ada8] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {quick}
            </button>
          ))}
        </div>

        <footer className="bg-white border-t border-[#eeeeee] shrink-0">
          <div className="p-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setChatDrawerOpen((v) => !v)}
              aria-label="Đính kèm"
              className="w-9 h-9 rounded-[20px] bg-white border border-[#1bd7d2]/70 text-[#16ada8] hover:bg-[#effbfb] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendText()}
              placeholder="Nhắn tin cho kỹ thuật viên..."
              className="flex-1 h-9 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
            />
            <button
              type="button"
              onClick={() => sendText()}
              aria-label="Gửi"
              className="w-9 h-9 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <SendHorizontal className="w-4 h-4" />
            </button>
          </div>

          {chatDrawerOpen && (
            <div className="px-4 py-3 border-t border-[#EBF6F5] grid grid-cols-3 gap-3 bg-[#F8FCFC]">
              <button
                type="button"
                onClick={() => {
                  onSendChatMsg(conv.techId, 'image', undefined, 'Ảnh mẫu móng');
                  setChatDrawerOpen(false);
                }}
                className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
              >
                <ImageIcon className="w-4.5 h-4.5 text-[#16ADA8]" />
                <span className="text-[11px] font-bold text-[#17252A]">
                  Hình ảnh
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSendChatMsg(
                    conv.techId,
                    'product',
                    undefined,
                    'Móng úp thiết kế tự nhiên',
                    '380.000 đ'
                  );
                  setChatDrawerOpen(false);
                }}
                className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-4.5 h-4.5 text-[#16ADA8]" />
                <span className="text-[11px] font-bold text-[#17252A]">
                  Dịch vụ
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSendChatMsg(
                    conv.techId,
                    'order',
                    undefined,
                    `#${orders[0]?.code || 'VAVA26112001'}`,
                    orders[0]?.serviceName || 'Làm móng tại nhà'
                  );
                  setChatDrawerOpen(false);
                }}
                className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
              >
                <ReceiptText className="w-4.5 h-4.5 text-[#ff2442]" />
                <span className="text-[11px] font-bold text-[#17252A]">
                  Lịch hẹn
                </span>
              </button>
            </div>
          )}
        </footer>
      </div>
    );
  }

  // C60: Thông báo hệ thống
  if (screenId === 'C60') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Thông báo hệ thống"
          onBack={onBack}
          rightSlot={
            <button
              type="button"
              onClick={onMarkAllNotificationsRead}
              className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2]/70 text-[11px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer whitespace-nowrap"
            >
              Đánh dấu đã đọc
            </button>
          }
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border space-y-1 ${
                n.unread
                  ? 'bg-white border-[#16ADA8]/50'
                  : 'bg-white/80 border-[#eeeeee]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[13px] font-extrabold text-[#17252A]">
                  {n.title}
                </p>
                {n.unread && (
                  <span className="w-2 h-2 rounded-full bg-[#ff2442] mt-2 shrink-0" />
                )}
              </div>
              <p className="text-[12px] text-[#566E74] leading-relaxed">
                {n.body}
              </p>
              <p className="text-[11px] text-[#7D959A] tabular-nums">{n.time}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // C35: Của tôi (Mine)
  if (screenId === 'C35') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9] overflow-y-auto pb-4">
        <div className="bg-gradient-to-br from-[#1bd7d2] via-[#16ada8] to-[#0E8380] px-4 pt-6 pb-12 text-white">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate(isLoggedIn ? 'C36' : 'C01')}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-13 h-13 rounded-full bg-white text-[#16ADA8] font-extrabold text-[17px] flex items-center justify-center shadow">
                {isLoggedIn
                  ? (userProfile.nickname || 'NL').slice(0, 2).toUpperCase()
                  : 'VA'}
              </div>
              <div>
                <p className="text-[17px] font-extrabold">
                  {isLoggedIn ? userProfile.nickname : 'Đăng nhập / Đăng ký'}
                </p>
                <p className="text-[12px] opacity-90">
                  {isLoggedIn
                    ? `${userProfile.phone} · Thành viên Bạc`
                    : 'Chạm để đăng nhập nhận ưu đãi 70K'}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('C37')}
              aria-label="Cài đặt"
              className="w-9 h-9 rounded-[20px] bg-white/15 flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>

        <div className="px-4 -mt-8 space-y-4">
          {/* 4 Quick Actions Grid (Wallet, Points, Rank, Deals) */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] shadow-md grid grid-cols-4 gap-2 text-center">
            {[
              { icon: Wallet, label: 'Ví tiền', val: formatVnd(walletBalance), to: 'C65' as const },
              { icon: Sparkles, label: 'Điểm', val: `${points}`, to: 'C66' as const },
              { icon: Crown, label: 'Thẻ VIP', val: '-12%', to: 'C64' as const },
              { icon: Ticket, label: 'Ưu đãi', val: `${coupons.length} mã`, to: 'C62' as const },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.to)}
                  className="py-2 rounded-xl hover:bg-[#EFFBFB] flex flex-col items-center gap-1 cursor-pointer"
                >
                  <Icon className="w-4.5 h-4.5 text-[#16ADA8]" />
                  <span className="text-[11px] font-bold text-[#17252A]">
                    {item.label}
                  </span>
                  <span className="text-[10.5px] font-extrabold text-[#ff2442] tabular-nums">
                    {item.val}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Orders Shortcut Card */}
          <button
            type="button"
            onClick={() => onNavigate('C31')}
            className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#fff1f3] text-[#ff2442] flex items-center justify-center">
                <ReceiptText className="w-4.5 h-4.5" />
              </span>
              <div className="text-left">
                <p className="text-[13.5px] font-extrabold text-[#17252A]">
                  Lịch hẹn của tôi ({orders.length})
                </p>
                <p className="text-[11.5px] text-[#566E74]">
                  Chờ phục vụ, đổi lịch, đánh giá dịch vụ
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#566E74]" />
          </button>

          {/* Become Technician Banner (C73) */}
          <button
            type="button"
            onClick={() => onNavigate('C73')}
            className="w-full p-4 rounded-[20px] bg-gradient-to-r from-[#16ADA8] to-[#0E8581] text-white flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div>
              <p className="text-[14px] font-extrabold">
                Trở thành Chuyên viên Làm đẹp Độc lập
              </p>
              <p className="text-[11.5px] opacity-90 mt-0.5">
                Chủ động khung giờ · Thu nhập hấp dẫn cùng Vavarise
              </p>
            </div>
            <span className="px-3 py-2 rounded-xl bg-[#1bd7d2] text-white text-[11.5px] font-extrabold shrink-0 shadow-xs">
              Tìm hiểu ngay
            </span>
          </button>

          {/* Menu List */}
          <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
            {[
              { icon: Gift, label: 'Điểm danh tích điểm mỗi ngày', to: 'C69' as const },
              { icon: UserCheck, label: 'Mời bạn bè · Tặng ngay 70.000 đ', to: 'C70' as const },
              {
                icon: Star,
                label: 'Bài viết yêu thích',
                badge: savedPostsCount > 0 ? `${savedPostsCount} mẫu` : undefined,
                onClick: () => (onOpenSavedExplore ? onOpenSavedExplore() : onNavigate('C15')),
              },
              { icon: MapPin, label: 'Quản lý địa chỉ dịch vụ', to: 'C43' as const },
              { icon: Star, label: 'KTV đang theo dõi & Đánh giá', to: 'C47' as const },
              { icon: HelpCircle, label: 'Trung tâm trợ giúp & FAQ', to: 'C74' as const },
              { icon: ShieldCheck, label: 'Về Vavarise & Chính sách', to: 'C41' as const },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  type="button"
                  onClick={() => ('onClick' in row && row.onClick ? row.onClick() : onNavigate(row.to))}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#f9f9f9] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-[#16ADA8]" />
                    <span className="text-[13px] font-semibold text-[#17252A]">
                      {row.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {'badge' in row && row.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[#fff1f3] text-[10.5px] font-bold text-[#ff2442] tabular-nums">
                        {row.badge}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-[#8BA3A8]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // C62: Mã ưu đãi
  if (screenId === 'C62') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Mã ưu đãi của tôi" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {coupons.map((cp) => {
            const active = selectedCouponId === cp.id;
            return (
              <div
                key={cp.id}
                className={`p-4 rounded-2xl bg-white border space-y-3 ${
                  active ? 'border-[#ff2442]' : 'border-[#eeeeee]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold text-[#16ADA8]">
                      {cp.categoryLabel}
                    </p>
                    <p className="text-[15px] font-extrabold text-[#17252A] mt-0.5">
                      {cp.title}
                    </p>
                  </div>
                  <span className="text-[16px] font-extrabold text-[#ff2442] tabular-nums shrink-0">
                    -{formatVnd(cp.discountAmount)}
                  </span>
                </div>
                <p className="text-[12px] text-[#566E74]">{cp.desc}</p>
                <div className="pt-2 border-t border-[#f9f9f9] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCouponDetail(cp);
                      onNavigate('C63');
                    }}
                    className="text-[12px] font-bold text-[#16ada8] cursor-pointer"
                  >
                    Chi tiết · HSD {cp.expiry}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyCouponToDraft(cp.id);
                      onToast(`Đã áp dụng mã ${cp.code}`);
                      onBack();
                    }}
                    className={`px-4 py-2 rounded-xl text-[12px] font-bold cursor-pointer transition-colors ${
                      active
                        ? 'bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8]'
                        : 'bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white'
                    }`}
                  >
                    {active ? 'Đang dùng' : 'Dùng ngay'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // C63: Chi tiết mã ưu đãi
  if (screenId === 'C63') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Chi tiết mã ưu đãi" onBack={onBack} />
        <div className="p-4 space-y-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#ff2442] to-[#ff2442] text-white text-center space-y-1">
            <p className="text-[12px] font-bold opacity-90">
              {activeCouponDetail.categoryLabel}
            </p>
            <h2 className="text-[22px] font-extrabold">
              {activeCouponDetail.title}
            </h2>
            <p className="font-mono text-[13px] font-bold pt-1">
              MÃ: {activeCouponDetail.code}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[13px] text-[#566E74]">
            <p>
              <strong className="text-[#17252A]">Điều kiện:</strong> Lịch hẹn tối thiểu{' '}
              {formatVnd(activeCouponDetail.minOrder)}
            </p>
            <p>
              <strong className="text-[#17252A]">Hạn sử dụng:</strong>{' '}
              {activeCouponDetail.expiry}
            </p>
            <p>{activeCouponDetail.desc}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onApplyCouponToDraft(activeCouponDetail.id);
              onNavigate('C25');
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14.5px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer transition-colors"
          >
            Áp dụng đặt lịch ngay
          </button>
        </div>
      </div>
    );
  }

  // C64: Thẻ thành viên VIP
  if (screenId === 'C64') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thẻ thành viên VIP" onBack={onBack} tealMode />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#17252A] via-[#1C383B] to-[#16ADA8] text-white space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-[12px] font-bold text-[#FFB300]">
                <Crown className="w-4 h-4" />
                VAVARISE VIP PASS
              </span>
              <span className="text-[11px] opacity-80">Tại nhà</span>
            </div>
            <h2 className="text-[20px] font-extrabold">
              Giảm 12% mọi lịch hẹn suốt tháng
            </h2>
            <p className="text-[12px] opacity-85">
              Tặng thêm 2 lượt miễn phí di chuyển &amp; ưu tiên khung giờ vàng cuối tuần.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Gói 1 Tháng', price: 99000, save: 'Tiết kiệm 350K' },
              { name: 'Gói 3 Tháng', price: 249000, save: 'Phổ biến nhất' },
            ].map((pkg) => (
              <div
                key={pkg.name}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
              >
                <p className="text-[11px] font-bold text-[#ff2442]">{pkg.save}</p>
                <p className="text-[14px] font-extrabold text-[#17252A]">
                  {pkg.name}
                </p>
                <p className="text-[18px] font-extrabold text-[#16ADA8] tabular-nums">
                  {formatVnd(pkg.price)}
                </p>
                <button
                  type="button"
                  onClick={() => onToast(`Đã kích hoạt ${pkg.name} VIP!`)}
                  className="w-full py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold cursor-pointer transition-colors"
                >
                  Kích hoạt
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // C65: Ví tiền
  if (screenId === 'C65') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Ví Vavarise"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('C68')}
              className="text-[11.5px] font-bold text-white/95 cursor-pointer whitespace-nowrap"
            >
              Lịch sử nạp
            </button>
          }
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white space-y-3 shadow-md">
            <p className="text-[12px] font-semibold opacity-90">
              Số dư khả dụng
            </p>
            <p className="text-[28px] font-extrabold tabular-nums">
              {formatVnd(walletBalance)}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('C67')}
                className="px-4 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-bold shadow-sm cursor-pointer transition-colors"
              >
                Nạp tiền ngay
              </button>
              <button
                type="button"
                onClick={() => onNavigate('C68')}
                className="px-4 py-2 rounded-xl bg-white border border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[13px] font-bold cursor-pointer transition-colors"
              >
                Lịch sử giao dịch
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[13px] font-extrabold text-[#17252A]">
              Biến động gần đây
            </p>
            {topupHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between"
              >
                <div>
                  <p className="text-[13px] font-bold text-[#17252A]">
                    Nạp tiền ví Vavarise
                  </p>
                  <p className="text-[11px] text-[#566E74] tabular-nums">
                    {item.time} · {item.status}
                  </p>
                </div>
                <span className="text-[14px] font-extrabold text-[#16ADA8] tabular-nums">
                  +{formatVnd(item.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // C67: Nạp tiền ví
  if (screenId === 'C67') {
    const val = Number(topupAmount.replace(/\D/g, '')) || 0;
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Nạp tiền"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('C68')}
              className="text-[11.5px] font-bold text-white cursor-pointer whitespace-nowrap"
            >
              Lịch sử nạp tiền
            </button>
          }
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] text-white">
            <p className="text-[12px] opacity-90">Số dư hiện tại</p>
            <p className="text-[24px] font-extrabold tabular-nums mt-0.5">
              {formatVnd(walletBalance)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <label className="block text-[13px] font-extrabold text-[#17252A]">
              Số tiền nạp
            </label>
            <div className="h-12 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center justify-between">
              <input
                type="number"
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value)}
                className="w-full bg-transparent outline-none text-[18px] font-extrabold text-[#17252A] tabular-nums"
              />
              <span className="font-bold text-[#16ADA8]">đ</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[100000, 200000, 500000, 1000000, 2000000, 5000000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setTopupAmount(String(amt))}
                  className={`py-2 rounded-xl border text-[12px] font-bold tabular-nums cursor-pointer transition-colors ${
                    val === amt
                      ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                      : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                  }`}
                >
                  {formatVnd(amt)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => {
              if (val < 50000) {
                onToast('Số tiền nạp tối thiểu là 50.000 đ');
                return;
              }
              onTopupWallet(val);
              onBack();
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[15px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer transition-colors"
          >
            Xác nhận nạp tiền
          </button>
        </footer>
      </div>
    );
  }

  // C68: Lịch sử nạp tiền
  if (screenId === 'C68') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Lịch sử nạp tiền" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {topupHistory.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13.5px] font-extrabold text-[#17252A]">
                  Nạp tiền vào ví
                </span>
                <span className="text-[15px] font-extrabold text-[#16ADA8] tabular-nums">
                  +{formatVnd(item.amount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11.5px] text-[#566E74] tabular-nums">
                <span>{item.time}</span>
                <span className="font-bold text-[#0E8A63]">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // C66 / C69: Điểm thưởng & Điểm danh
  if (screenId === 'C66' || screenId === 'C69') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title={screenId === 'C66' ? 'Điểm thưởng' : 'Điểm danh nhận quà'}
          onBack={onBack}
          tealMode
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white flex items-center justify-between">
            <div>
              <p className="text-[12px] opacity-90">Điểm tích lũy hiện có</p>
              <p className="text-[30px] font-extrabold tabular-nums">
                {points} điểm
              </p>
            </div>
            <button
              type="button"
              onClick={onCheckIn}
              disabled={checkedInToday}
              className={`px-4 py-3 rounded-xl text-[12.5px] font-bold cursor-pointer transition-colors ${
                checkedInToday
                  ? 'bg-white border border-[#1bd7d2] text-[#16ada8]'
                  : 'bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white shadow'
              }`}
            >
              {checkedInToday ? 'Đã điểm danh' : 'Điểm danh +50'}
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <p className="text-[13.5px] font-extrabold text-[#17252A]">
              Chuỗi điểm danh 7 ngày
            </p>
            <div className="grid grid-cols-7 gap-2 text-center">
              {['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7'].map((d, i) => {
                const done = i < 3 || (i === 3 && checkedInToday);
                return (
                  <div
                    key={d}
                    className={`py-2 rounded-xl text-[11px] font-bold ${
                      done
                        ? 'bg-[#16ADA8] text-white'
                        : 'bg-[#f9f9f9] text-[#566E74]'
                    }`}
                  >
                    <p>{d}</p>
                    <p className="text-[10px]">+{i === 6 ? 150 : 50}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // C70: Mời bạn bè
  if (screenId === 'C70') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Mời bạn bè" onBack={onBack} tealMode />
        <div className="p-6 space-y-4 text-center">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#ff2442] to-[#ff2442] text-white space-y-2">
            <Gift className="w-10 h-10 mx-auto" />
            <h2 className="text-[20px] font-extrabold">
              Tặng bạn mới 70.000 đ · Nhận ngay 50.000 đ
            </h2>
            <p className="text-[12.5px] opacity-90">
              Khi bạn bè hoàn tất lịch hẹn làm đẹp đầu tiên trên Vavarise.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between">
            <span className="font-mono text-[15px] font-extrabold text-[#16ada8]">
              VAVA-LAN2026
            </span>
            <button
              type="button"
              onClick={() => onToast('Đã sao chép mã giới thiệu VAVA-LAN2026')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Sao chép</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // C43: Quản lý địa chỉ | C44: Thêm địa chỉ
  if (screenId === 'C43' || screenId === 'C44') {
    if (screenId === 'C44') {
      return (
        <div className="flex flex-col h-full bg-white">
          <MobilePageHeader title="Thêm địa chỉ dịch vụ" onBack={onBack} />
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div>
              <label className="block text-[12.5px] font-bold mb-2">
                Tên gợi nhớ (Tòa nhà / Khu dân cư)
              </label>
              <input
                type="text"
                value={newAddrLabel}
                onChange={(e) => setNewAddrLabel(e.target.value)}
                placeholder="VD: Vinhomes Grand Park · Tòa S1"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none focus:border-[#1bd7d2]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-bold mb-2">
                Địa chỉ chi tiết
              </label>
              <input
                type="text"
                value={newAddrDetail}
                onChange={(e) => setNewAddrDetail(e.target.value)}
                placeholder="Số nhà, tầng, đường, phường..."
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none focus:border-[#1bd7d2]"
              />
            </div>
            <div>
              <p className="text-[12.5px] font-bold mb-2">Nhãn địa chỉ</p>
              <div className="flex gap-2">
                {(['Nhà', 'Công ty', 'Khác'] as const).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setNewAddrTag(tag)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-[12.5px] font-bold border cursor-pointer transition-colors ${
                      newAddrTag === tag
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={newAddrIsDefault || addresses.length === 0}
              onClick={() => {
                if (addresses.length === 0) return;
                setNewAddrIsDefault((v) => !v);
              }}
              className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-[#17252A]">
                  Đặt làm địa chỉ mặc định
                </p>
                <p className="text-[11.5px] text-[#566E74]">
                  Tự động ưu tiên dùng cho các lịch hẹn tiếp theo
                </p>
              </div>
              <span
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                  newAddrIsDefault || addresses.length === 0
                    ? 'bg-[#1bd7d2] justify-end'
                    : 'bg-[#d7dee0] justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
              </span>
            </button>
          </div>
          <footer className="p-4 border-t border-[#eeeeee]">
            <button
              type="button"
              onClick={() => {
                if (!newAddrLabel.trim()) {
                  onToast('Vui lòng nhập tên địa chỉ');
                  return;
                }
                onAddAddress({
                  label: newAddrLabel.trim(),
                  detail: newAddrDetail.trim() || 'Hồ Chí Minh',
                  tag: newAddrTag,
                  city: 'Hồ Chí Minh',
                  contactName: userProfile.nickname,
                  phone: userProfile.phone,
                  isDefault: newAddrIsDefault || addresses.length === 0,
                });
                setNewAddrLabel('');
                setNewAddrDetail('');
                setNewAddrIsDefault(false);
                onBack();
              }}
              className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-bold text-[14.5px] cursor-pointer transition-colors"
            >
              Xác nhận lưu địa chỉ
            </button>
          </footer>
        </div>
      );
    }

    const sortedAddresses = [...addresses].sort(
      (a, b) => Number(b.isDefault) - Number(a.isDefault)
    );

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Địa chỉ của tôi" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="px-3.5 py-2.5 rounded-2xl bg-[#effbfb] border border-[#1bd7d2]/35 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#16ada8] shrink-0 mt-0.5" />
            <p className="text-[11.5px] leading-relaxed text-[#333333]">
              Địa chỉ <span className="font-bold text-[#16ada8]">Mặc định</span> tự
              động áp dụng khi đặt lịch. Chạm vào thẻ bất kỳ để chọn dùng địa chỉ
              khác ngay.
            </p>
          </div>

          {sortedAddresses.map((a) => {
            const isSelected = a.id === selectedAddressId;
            return (
              <div
                key={a.id}
                className={`rounded-2xl border transition-all ${
                  isSelected
                    ? 'bg-[#effbfb] border-[#1bd7d2] shadow-[0_2px_10px_rgba(27,215,210,0.12)]'
                    : 'bg-white border-[#eeeeee]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectAddress(a.id)}
                  className="w-full p-4 pb-3 text-left cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="mt-0.5 shrink-0">
                        {isSelected ? (
                          <CheckCircle2 className="w-[18px] h-[18px] text-[#16ada8]" />
                        ) : (
                          <span className="block w-[18px] h-[18px] rounded-full border-[1.5px] border-[#c8d2d5] bg-white" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-[13.5px] font-extrabold text-[#17252A]">
                            {a.label}
                          </span>
                          {a.isDefault && (
                            <span className="text-[11px] font-bold text-[#00B26A]">
                              · Mặc định
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[12px] text-[#566E74] leading-snug">
                          {a.detail}
                        </p>
                        <p className="mt-1 text-[11.5px] font-medium text-[#6e8287] tabular-nums">
                          {a.contactName} · {a.phone}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#ff2442] shrink-0">
                      {a.tag}
                    </span>
                  </div>
                </button>

                <div className="px-4 py-2.5 border-t border-[#eeeeee]/80 flex items-center justify-between gap-2">
                  {a.isDefault ? (
                    <span className="text-[11.5px] font-bold text-[#00B26A] flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 fill-[#00B26A] text-[#00B26A]" />
                      Mặc định khi đặt lịch
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetDefaultAddress(a.id)}
                      className="min-h-[36px] px-2.5 -ml-2 rounded-xl text-[12px] font-bold text-[#16ada8] hover:bg-white/80 flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" />
                      Đặt làm mặc định
                    </button>
                  )}

                  <div className="flex items-center gap-2 shrink-0">
                    {isSelected ? (
                      <span className="text-[11.5px] font-extrabold text-[#16ada8] px-1">
                        Đang chọn
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectAddress(a.id)}
                        className="min-h-[36px] px-3 rounded-xl bg-[#effbfb] border border-[#1bd7d2]/60 text-[12px] font-bold text-[#16ada8] hover:bg-[#1bd7d2] hover:text-white cursor-pointer transition-colors"
                      >
                        Chọn địa chỉ
                      </button>
                    )}

                    {!a.isDefault && addresses.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Xóa địa chỉ ${a.label}`}
                        onClick={() => onDeleteAddress(a.id)}
                        className="min-w-[36px] min-h-[36px] rounded-xl text-[#8c9ba0] hover:text-[#ff2442] hover:bg-[#fff1f3] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => onNavigate('C44')}
            className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white font-bold text-[13.5px] cursor-pointer transition-colors"
          >
            + Thêm địa chỉ mới
          </button>
        </footer>
      </div>
    );
  }

  // C36: Thông tin cá nhân
  if (screenId === 'C36') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thông tin cá nhân" onBack={onBack} />
        <div className="p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div>
              <label className="text-[12px] font-bold text-[#566E74]">
                Tên hiển thị
              </label>
              <input
                type="text"
                value={userProfile.nickname}
                onChange={(e) => onUpdateProfile({ nickname: e.target.value })}
                className="w-full mt-1 h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold"
              />
            </div>
            <div>
              <label className="text-[12px] font-bold text-[#566E74]">
                Số điện thoại
              </label>
              <input
                type="text"
                value={userProfile.phone}
                onChange={(e) => onUpdateProfile({ phone: e.target.value })}
                className="w-full mt-1 h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold tabular-nums"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onToast('Đã lưu thông tin cá nhân');
              onBack();
            }}
            className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[14px] cursor-pointer transition-colors"
          >
            Lưu thay đổi
          </button>
        </div>
      </div>
    );
  }

  // C37: Cài đặt
  if (screenId === 'C37') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Cài đặt" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
            {[
              { label: 'Chỉnh sửa hồ sơ', to: 'C36' as const },
              { label: 'Tài khoản & bảo mật', to: 'C38' as const },
              { label: 'Về Vavarise', to: 'C41' as const },
              { label: 'Thông tin doanh nghiệp', to: 'C42' as const },
              { label: 'Điều khoản & Chính sách bảo mật', to: 'C75' as const },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.to)}
                className="w-full px-4 py-4 flex items-center justify-between text-[13px] font-semibold text-[#17252A] cursor-pointer"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-[#8BA3A8]" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => onOpenPopup('P02')}
              className="w-full px-4 py-4 flex items-center justify-between text-[13px] font-semibold text-[#17252A] cursor-pointer"
            >
              <span>Ngôn ngữ</span>
              <span className="text-[12px] font-bold text-[#16ADA8]">
                {language} ›
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="w-full h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-bold text-[13.5px] cursor-pointer transition-colors"
          >
            Đăng xuất tài khoản
          </button>
        </div>
      </div>
    );
  }

  // C38, C39, C40: Security, Password, Cancel Account
  if (screenId === 'C38' || screenId === 'C39' || screenId === 'C40') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title={
            screenId === 'C38'
              ? 'Tài khoản & bảo mật'
              : screenId === 'C39'
                ? 'Đổi mật khẩu'
                : 'Hủy & Xóa tài khoản'
          }
          onBack={onBack}
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {screenId === 'C38' && (
            <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
              <div className="px-4 py-4 flex items-center justify-between text-[13px]">
                <span className="font-semibold">Số điện thoại</span>
                <span className="font-bold text-[#16ada8] tabular-nums">
                  {userProfile.phone}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('C39')}
                className="w-full px-4 py-4 flex items-center justify-between text-[13px] font-semibold cursor-pointer"
              >
                <span>Đổi mật khẩu</span>
                <ChevronRight className="w-4 h-4 text-[#8BA3A8]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('C40')}
                className="w-full px-4 py-4 flex items-center justify-between text-[13px] font-semibold text-[#ff2442] cursor-pointer"
              >
                <span>Yêu cầu xóa tài khoản</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {screenId === 'C39' && (
            <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
              <div className="flex items-center gap-2 text-[#16ADA8] font-bold text-[13px]">
                <Lock className="w-4 h-4" />
                <span>Cập nhật mật khẩu mới</span>
              </div>
              <input
                type="password"
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                placeholder="Mật khẩu hiện tại"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
              />
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
              />
              <input
                type="password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!oldPass.trim()) {
                    onToast('Vui lòng nhập mật khẩu hiện tại');
                    return;
                  }
                  if (newPass.trim().length < 6) {
                    onToast('Mật khẩu mới phải có ít nhất 6 ký tự');
                    return;
                  }
                  if (newPass !== confirmPass) {
                    onToast('Mật khẩu xác nhận không khớp');
                    return;
                  }
                  setOldPass('');
                  setNewPass('');
                  setConfirmPass('');
                  onToast('Đổi mật khẩu thành công!');
                  onBack();
                }}
                className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-bold text-[13.5px] cursor-pointer transition-colors"
              >
                Xác nhận đổi mật khẩu
              </button>
            </div>
          )}

          {screenId === 'C40' && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#fff1f3] border border-[#FFCEB0] space-y-1">
                <p className="text-[13px] font-extrabold text-[#C24A08]">
                  Lưu ý trước khi xóa tài khoản vĩnh viễn
                </p>
                <p className="text-[12px] text-[#7D411E] leading-relaxed">
                  Toàn bộ dữ liệu lịch hẹn, điểm thưởng &amp; mã ưu đãi chưa dùng sẽ không thể khôi phục sau 7 ngày xác nhận.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
                <div>
                  <p className="text-[12px] font-bold text-[#17252A] mb-2">
                    Lý do rời Vavarise
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Ít sử dụng dịch vụ tại nhà',
                      'Đổi số điện thoại mới',
                      'Lý do bảo mật cá nhân',
                    ].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setDeleteReason(r)}
                        className={`px-3 py-2 rounded-xl text-[11.5px] font-semibold border cursor-pointer transition-colors ${
                          deleteReason === r
                            ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                            : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#17252A] mb-1">
                    Xác minh OTP gửi tới {userProfile.phone}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={deleteOtp}
                      onChange={(e) => setDeleteOtp(e.target.value.replace(/\D/g, ''))}
                      placeholder="Nhập 6 số OTP"
                      className="flex-1 h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13.5px] font-bold outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(true);
                        setDeleteOtp('261088');
                        onToast('Đã gửi mã OTP 261088 về SĐT của bạn');
                      }}
                      className="px-3 h-10.5 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[12px] font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {otpSent ? 'Đã gửi OTP' : 'Gửi mã OTP'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#17252A] mb-1">
                    Nhập chữ <span className="font-mono text-[#ff2442]">XOA</span> để xác nhận
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
                    placeholder="Gõ XOA"
                    className="w-full h-10.5 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[13.5px] font-bold outline-none uppercase"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (deleteOtp.length < 4) {
                      onToast('Vui lòng nhập đầy đủ mã OTP xác minh');
                      return;
                    }
                    if (deleteConfirmText.trim() !== 'XOA') {
                      onToast('Vui lòng gõ chính xác chữ XOA để xác nhận');
                      return;
                    }
                    setDeleteOtp('');
                    setDeleteConfirmText('');
                    onToast('Đã ghi nhận yêu cầu xóa tài khoản sau 7 ngày');
                    onLogout();
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] cursor-pointer transition-colors"
                >
                  Xác nhận gửi yêu cầu xóa tài khoản
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // C47: Following Technicians
  if (screenId === 'C47') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="KTV đang theo dõi" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {TECHNICIANS.slice(0, 3).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onNavigate('C09')}
              className="w-full p-4 rounded-[20px] bg-white border border-[#eeeeee] flex items-center justify-between cursor-pointer hover:border-[#16ADA8]/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <TechAvatar initials={t.initials} imageUrl={t.avatarUrl} size="sm" />
                <div className="text-left">
                  <p className="text-[13.5px] font-extrabold text-[#17252A]">
                    {t.name}
                  </p>
                  <p className="text-[11.5px] text-[#566E74]">
                    {t.specialtyLabel} · ★ {t.rating} · {t.distanceKm} km
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-lg bg-[#EFFBFB] text-[11.5px] font-bold text-[#16ada8]">
                Đang theo dõi
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // C49: Recently Viewed Services & Techs
  if (screenId === 'C49') {
    const recentServices = ALL_SERVICE_OPTIONS.slice(0, 4);
    const getThumb = (id: string) => {
      if (id.startsWith('lash-')) return VAVA_PRODUCT_PHOTOS.eyelash;
      if (id.startsWith('mu-')) return VAVA_PRODUCT_PHOTOS.makeup;
      if (id.startsWith('spa-')) return VAVA_PRODUCT_PHOTOS.spa;
      return VAVA_PRODUCT_PHOTOS.nails;
    };

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Lịch sử đã xem" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#566E74]">
              Dịch vụ vừa xem gần đây
            </p>
            <span className="text-[11px] font-semibold text-[#16ADA8]">
              {recentServices.length} mục
            </span>
          </div>
          {recentServices.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onViewServiceDetail ? onViewServiceDetail(item) : onNavigate('C23')
              }
              className="w-full p-3 rounded-[20px] bg-white border border-[#eeeeee] flex items-center gap-3 text-left cursor-pointer hover:border-[#16ADA8]/50 transition-colors"
            >
              <img
                src={getThumb(item.id)}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#eeeeee]"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                  {item.name}
                </p>
                <p className="text-[11.5px] text-[#566E74] truncate mt-0.5">
                  {item.durationMin} phút · {item.specLabel}
                </p>
                <p className="text-[13px] font-extrabold text-[#ff2442] tabular-nums mt-1">
                  {formatVnd(item.price)}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#748C92] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // C50: My Reviews
  if (screenId === 'C50') {
    const doneOrders = orders.filter((o) => o.status === 'done' || o.reviewed);
    const pendingReviewOrders = orders.filter(
      (o) => o.status !== 'cancelled' && !o.reviewed
    );

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Đánh giá của tôi" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#16ADA8] to-[#0E8380] text-white flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                Tổng kết phản hồi
              </p>
              <p className="text-[18px] font-extrabold mt-0.5">
                {doneOrders.length} đánh giá đã gửi
              </p>
              <p className="text-[11.5px] text-[#FFE2CF] font-semibold mt-0.5">
                +50 điểm thưởng cho mỗi đánh giá kèm nhận xét
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[#ff2442] flex items-center justify-center shrink-0">
              <Star className="w-6 h-6 fill-white text-white" />
            </div>
          </div>

          {pendingReviewOrders.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#566E74] px-1">
                Chờ đánh giá ({pendingReviewOrders.length})
              </p>
              {pendingReviewOrders.slice(0, 2).map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-white border border-[#eeeeee] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                      {ord.serviceName}
                    </p>
                    <p className="text-[11.5px] text-[#566E74] mt-0.5">
                      KTV {ord.techName} · {ord.scheduleTime} · {ord.scheduleDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onReviewOrder ? onReviewOrder(ord.id) : onNavigate('C33')
                    }
                    className="px-3 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11.5px] font-extrabold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Đánh giá
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-[#566E74] px-1">
              Lịch sử đánh giá
            </p>
            {doneOrders.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] text-center text-[12.5px] text-[#566E74]">
                Bạn chưa gửi đánh giá dịch vụ nào.
              </div>
            ) : (
              doneOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                      {ord.serviceName}
                    </p>
                    <div className="flex items-center gap-0.5 text-[#ff2442] shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#ff2442]" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[12px] text-[#566E74] leading-relaxed">
                    KTV {ord.techName} phục vụ tận tâm, đúng giờ, dụng cụ vệ sinh sạch sẽ và làm đúng mẫu yêu cầu.
                  </p>
                  <p className="text-[11px] text-[#748C92]">
                    {ord.scheduleDate} · Mã đơn #{ord.code}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  // C71, C73, C74, C41, C42, C75: Info, Recruit, FAQ, About
  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader
        title={
          screenId === 'C74'
            ? 'Câu hỏi thường gặp'
            : screenId === 'C73'
              ? 'Tuyển dụng KTV'
              : screenId === 'C42'
                ? 'Thông tin doanh nghiệp'
                : screenId === 'C75'
                  ? 'Điều khoản & Chính sách'
                  : 'Về Vavarise'
        }
        onBack={onBack}
      />
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {screenId === 'C73' ? (
          <div className="rounded-2xl overflow-hidden bg-white border border-[#eeeeee]">
            <img
              src={VAVA_PRODUCT_PHOTOS.partner}
              alt="Gia nhập đội ngũ Vavarise"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover object-top"
            />
            <div className="p-4 space-y-3">
              <p className="text-[14.5px] font-extrabold text-[#16ada8]">
                Gia nhập Vavarise · Kết nối khách hàng, tự do tăng thu nhập
              </p>
              <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                Chủ động chọn khung giờ nhận lịch, thu nhập minh bạch, rút tiền về tài khoản Ngân hàng nhanh chóng ngay sau khi hoàn thành dịch vụ.
              </p>
              {onSwitchToSvc && (
                <button
                  type="button"
                  onClick={() => {
                    onSwitchToSvc();
                    onNavigate('S01');
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-extrabold cursor-pointer shadow-[0_6px_16px_-6px_rgba(34,213,202,0.55)] transition-colors"
                >
                  Trải nghiệm Giao diện Kỹ thuật viên (SVC) ngay
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] flex flex-col items-center text-center space-y-2">
            <VavaBrandLogo variant="long" className="h-8 w-auto" />
            <p className="text-[12.5px] text-[#566E74] leading-relaxed">
              Vavarise là nền tảng đặt lịch làm đẹp &amp; chăm sóc sức khỏe tại nhà chuẩn chuyên viên hàng đầu Việt Nam.
            </p>
          </div>
        )}

        {screenId === 'C74' ? (
          FAQ_ITEMS.map((f) => (
            <div
              key={f.q}
              className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
            >
              <p className="text-[13.5px] font-extrabold text-[#16ada8]">
                {f.q}
              </p>
              <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                {f.a}
              </p>
            </div>
          ))
        ) : (
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12.5px] text-[#566E74] leading-relaxed">
            <p className="font-bold text-[#17252A]">
              CÔNG TY TNHH POLARIS INNOVATION VIỆT NAM
            </p>
            <p>Mã số doanh nghiệp: 0319022238</p>
            <p>Địa chỉ: Khu đô thị Thủ Thiêm, TP. Thủ Đức, TP. Hồ Chí Minh</p>
            <p>Email hỗ trợ: support@vavarise.com</p>
            <div className="pt-2 flex items-center gap-2 text-[#ff2442] font-bold">
              <Clock className="w-4 h-4" />
              <span>Hỗ trợ khách hàng 08:00 – 22:00 hàng ngày</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
