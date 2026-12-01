import React, { useMemo, useRef, useState } from 'react';
import { LocationFill as MapPin } from '../VavaArt';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Bell,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  History,
  Image as ImageIcon,
  Landmark,
  MessageCircle,
  PhoneCall,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  SendHorizontal,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Ticket,
  Trash2,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import {
  BOOKING_DAYS,
  formatVnd,
  TECHNICIANS,
  TIME_PERIODS,
  VAVA_PRODUCT_PHOTOS,
  VIETNAM_BANKS,
} from '../../../data/appMockData';
import {
  ChatConversation,
  OrderItem,
  OrderStatusKey,
  ScreenId,
  SvcBankCard,
  SvcIncomeEntry,
  SvcWithdrawRecord,
} from '../../../types/app';
import { MobilePageHeader, TechAvatar } from '../VavaArt';

interface SvcScreensProps {
  screenId: 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09' | 'S10';
  orders: OrderItem[];
  activeOrderId: string;
  onSelectOrder: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatusKey, label: string) => void;
  svcBalance: number;
  svcIncomeLogs: SvcIncomeEntry[];
  bankCards: SvcBankCard[];
  onAddBankCard: (card: Omit<SvcBankCard, 'id'>) => void;
  onSetDefaultBank: (id: string) => void;
  onDeleteBankCard: (id: string) => void;
  withdrawRecords: SvcWithdrawRecord[];
  onSubmitWithdraw: (payload: {
    amount: number;
    bankShortName: string;
    accountNumber: string;
    holderName: string;
  }) => void;
  serviceRangeKm: number | null;
  onChangeServiceRangeKm: (km: number | null) => void;
  chats: ChatConversation[];
  activeChatTechId: string;
  onSendSvcChatMsg: (
    techId: string,
    kind: 'text' | 'image' | 'product' | 'order',
    text?: string,
    metaPrimary?: string,
    metaSecondary?: string
  ) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onSwitchToCus: () => void;
  onToast: (msg: string) => void;
}

const MIN_WITHDRAW = 100000;

function stripVietnameseAccents(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase();
}

export const SvcScreens: React.FC<SvcScreensProps> = ({
  screenId,
  orders,
  activeOrderId,
  onSelectOrder,
  onUpdateOrderStatus,
  svcBalance,
  svcIncomeLogs,
  bankCards,
  onAddBankCard,
  onSetDefaultBank,
  onDeleteBankCard,
  withdrawRecords,
  onSubmitWithdraw,
  serviceRangeKm,
  onChangeServiceRangeKm,
  chats,
  activeChatTechId,
  onSendSvcChatMsg,
  onNavigate,
  onBack,
  onSwitchToCus,
  onToast,
}) => {
  const [orderTab, setOrderTab] = useState<'all' | OrderStatusKey>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [hideBalance, setHideBalance] = useState(false);

  // Withdraw S04 states (Bank Transfer ONLY, no e-wallets)
  const [withdrawRaw, setWithdrawRaw] = useState('500000');
  const [withdrawMode, setWithdrawMode] = useState<'saved' | 'manual'>('saved');
  const [selectedBankCardId, setSelectedBankCardId] = useState(bankCards[0]?.id ?? '');
  const [manualBankCode, setManualBankCode] = useState('VCB');
  const [manualAccount, setManualAccount] = useState('');
  const [manualHolder, setManualHolder] = useState('NGUYEN THUY LINH');
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [bankSearch, setBankSearch] = useState('');
  const [withdrawConfirmOpen, setWithdrawConfirmOpen] = useState(false);

  // Add Bank S07 states
  const [newBankCode, setNewBankCode] = useState('MB');
  const [newBankAccount, setNewBankAccount] = useState('');
  const [newBankHolder, setNewBankHolder] = useState('NGUYEN THUY LINH');

  // Schedule S08 states
  const [scheduleDayIdx, setScheduleDayIdx] = useState(0);
  const [closedDays, setClosedDays] = useState<Record<number, boolean>>({});
  const [disabledSlots, setDisabledSlots] = useState<Record<string, boolean>>({
    '0-05:00': true,
    '0-05:30': true,
  });

  // SOS S09 modal & realtime location
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [realtimeLocOn, setRealtimeLocOn] = useState(true);

  // S01 / S02 modals
  const [selectedMonth, setSelectedMonth] = useState<'11/2026' | '10/2026'>('11/2026');
  const [rejectOrderTarget, setRejectOrderTarget] = useState<OrderItem | null>(null);
  const [rejectReason, setRejectReason] = useState('Trùng lịch cá nhân');
  const [completeModalOrder, setCompleteModalOrder] = useState<OrderItem | null>(null);
  const [collectedCashInput, setCollectedCashInput] = useState('');

  // Chat S10
  const [svcChatDraft, setSvcChatDraft] = useState('');
  const [svcChatDrawerOpen, setSvcChatDrawerOpen] = useState(false);
  const svcChatRef = useRef<HTMLDivElement | null>(null);

  const svcProfile = TECHNICIANS[0];

  const filteredBanks = useMemo(() => {
    const q = bankSearch.trim().toLowerCase();
    if (!q) return VIETNAM_BANKS;
    return VIETNAM_BANKS.filter(
      (b) =>
        b.shortName.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q)
    );
  }, [bankSearch]);

  // S01: SVC Danh sách đơn đặt
  if (screenId === 'S01') {
    const q = orderSearch.trim().toLowerCase();
    const list = orders.filter((o) => {
      const matchTab = orderTab === 'all' || o.status === orderTab;
      const matchSearch =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.serviceName.toLowerCase().includes(q) ||
        o.addressLabel.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9] overflow-x-hidden">
        <header className="bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] px-4 pt-4 pb-3 text-white shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-white/85 truncate">
                Cổng Kỹ thuật viên Vavarise
              </p>
              <h1 className="text-[16px] font-extrabold truncate">
                Quản lý đơn hàng ({orders.length})
              </h1>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={onSwitchToCus}
              className="px-3 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-[11px] font-extrabold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              Chế độ Khách ›
            </motion.button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-white/95 text-[#17252A] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#6B8288] shrink-0" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Tìm mã đơn, dịch vụ, khu vực..."
                className="w-full min-w-0 bg-transparent outline-none text-[12.5px]"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setSelectedMonth((m) => (m === '11/2026' ? '10/2026' : '11/2026'))
              }
              className="h-10 px-3 rounded-xl bg-white/20 text-white text-[11.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
            >
              {selectedMonth} ▾
            </button>
          </div>
        </header>

        {/* Status Tabs with animated active indicator */}
        <div className="bg-white border-b border-[#eeeeee] px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {[
            { id: 'all' as const, label: 'Tất cả' },
            { id: 'pending' as const, label: 'Chờ phục vụ' },
            { id: 'active' as const, label: 'Đang làm' },
            { id: 'done' as const, label: 'Hoàn thành' },
            { id: 'cancelled' as const, label: 'Đã hủy' },
          ].map((tab) => {
            const active = orderTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOrderTab(tab.id)}
                className={`relative px-3 py-2 rounded-xl text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-white' : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="s01-order-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#1bd7d2]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {list.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white border border-[#eeeeee] text-center space-y-2">
              <ReceiptText className="w-8 h-8 text-[#16ADA8] mx-auto opacity-70" />
              <p className="text-[13px] font-bold text-[#17252A]">
                Chưa có đơn đặt nào ở mục này
              </p>
              <p className="text-[11.5px] text-[#566E74]">
                Hãy kiểm tra lịch làm việc &amp; bán kính nhận đơn ở tab Lịch làm.
              </p>
            </div>
          ) : (
            list.map((ord, idx) => {
              const netIncome = Math.round(ord.packageTotal * 0.825);
              return (
                <motion.div
                  key={ord.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3 shadow-[0_8px_20px_-14px_rgba(23,37,42,0.12)]"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#f9f9f9]">
                    <span className="font-mono text-[11.5px] font-bold text-[#566E74] shrink-0">
                      #{ord.code}
                    </span>
                    <span
                      className={`text-[11.5px] font-extrabold truncate ${
                        ord.status === 'pending'
                          ? 'text-[#ff2442]'
                          : ord.status === 'active'
                            ? 'text-[#16ADA8]'
                            : 'text-[#566E74]'
                      }`}
                    >
                      {ord.statusLabel}
                    </span>
                  </div>

                  <div>
                    <p className="text-[14px] font-extrabold text-[#17252A] leading-snug">
                      {ord.serviceName}
                    </p>
                    <p className="text-[12px] text-[#566E74] mt-1 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                      <span className="tabular-nums truncate">
                        {ord.scheduleDate} · {ord.scheduleTime}
                      </span>
                    </p>
                    <p className="text-[12px] text-[#566E74] mt-0.5 flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                      <span className="truncate">{ord.addressLabel}</span>
                    </p>
                  </div>

                  {/* Clean separated payout row + non-overflowing button grid */}
                  <div className="pt-2 border-t border-[#f9f9f9] space-y-3">
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-[11.5px] font-semibold text-[#566E74]">
                        Thực nhận dự kiến
                      </span>
                      <span className="text-[15px] font-extrabold text-[#16ADA8]">
                        {formatVnd(netIncome)}
                      </span>
                    </div>

                    <div
                      className={`grid gap-2 ${
                        ord.status === 'pending' ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      {ord.status === 'pending' && (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setRejectOrderTarget(ord)}
                          className="h-9 px-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer whitespace-nowrap truncate"
                        >
                          Từ chối
                        </motion.button>
                      )}
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onNavigate('S10')}
                        className="h-9 px-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer whitespace-nowrap truncate"
                      >
                        Nhắn khách
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          onSelectOrder(ord.id);
                          onNavigate('S02');
                        }}
                        className="h-9 px-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11.5px] font-extrabold cursor-pointer whitespace-nowrap truncate shadow-xs"
                      >
                        {ord.status === 'pending' ? 'Check-in' : 'Chi tiết'}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Popup lý do từ chối đơn (Biến thể s2) */}
        <AnimatePresence>
          {rejectOrderTarget && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-end"
              onClick={() => setRejectOrderTarget(null)}
            >
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-t-3xl bg-white p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-extrabold text-[#17252A]">
                    Lý do từ chối đơn #{rejectOrderTarget.code}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRejectOrderTarget(null)}
                    className="cursor-pointer"
                  >
                    <X className="w-5 h-5 text-[#566E74]" />
                  </button>
                </div>
                <div className="space-y-2">
                  {[
                    'Trùng lịch cá nhân đột xuất',
                    'Khoảng cách di chuyển quá xa',
                    'Khách thay đổi yêu cầu ngoài gói',
                    'Lý do sức khỏe cá nhân',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRejectReason(r)}
                      className={`w-full px-4 py-3 rounded-xl border text-left text-[12.5px] font-semibold cursor-pointer ${
                        rejectReason === r
                          ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                          : 'bg-white border-[#1bd7d2]/55 text-[#16ada8] hover:bg-[#effbfb]'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateOrderStatus(
                      rejectOrderTarget.id,
                      'cancelled',
                      `Từ chối (${rejectReason})`
                    );
                    setRejectOrderTarget(null);
                  }}
                  className="w-full h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13.5px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
                >
                  Xác nhận từ chối đơn
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S02: SVC Chi tiết đơn & Check-in mã an toàn
  if (screenId === 'S02') {
    const ord = orders.find((o) => o.id === activeOrderId) ?? orders[0];
    const platformFee = Math.round(ord.packageTotal * 0.15);
    const pitTax = Math.round(ord.packageTotal * 0.025);
    const netPayout = ord.packageTotal - platformFee - pitTax;

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title={`Đơn #${ord.code}`}
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('S10')}
              className="text-[11.5px] font-bold text-white cursor-pointer whitespace-nowrap"
            >
              Chat khách
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Status Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-bold opacity-90">
                Trạng thái hiện tại
              </span>
              <span className="font-mono text-[11.5px] font-bold">
                #{ord.code}
              </span>
            </div>
            <p className="text-[18px] font-extrabold">{ord.statusLabel}</p>
            <p className="text-[12px] opacity-95 tabular-nums">
              {ord.scheduleDate} · {ord.scheduleTime}
            </p>
          </div>

          {/* Interactive Arrival Check-in & 4-Digit Safety PIN */}
          {ord.status === 'pending' && (
            <div className="p-4 rounded-2xl bg-white border border-[#FFCEB0] space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-extrabold text-[#17252A] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#ff2442]" />
                  <span>Xác thực mã an toàn khi đến nơi</span>
                </p>
                <span className="font-mono text-[11px] font-bold text-[#16ADA8]">
                  Demo PIN: {ord.safetyPin}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập 4 số từ khách"
                  className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[14.5px] font-extrabold tracking-widest outline-none focus:border-[#16ADA8] tabular-nums"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    if (pinInput.trim() !== ord.safetyPin) {
                      onToast(`Mã PIN chưa khớp (Mã đúng của khách: ${ord.safetyPin})`);
                      return;
                    }
                    setPinInput('');
                    onUpdateOrderStatus(ord.id, 'active', 'Đang phục vụ');
                  }}
                  className="px-4 h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-extrabold cursor-pointer whitespace-nowrap shrink-0"
                >
                  Bắt đầu làm
                </motion.button>
              </div>
            </div>
          )}

          {ord.status === 'active' && (
            <div className="p-4 rounded-2xl bg-[#EFFBFB] border border-[#16ADA8] flex items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-extrabold text-[#0F7D79]">
                  Đang thực hiện liệu trình tại nhà
                </p>
                <p className="text-[11.5px] text-[#566E74]">
                  Xác nhận thu tiền còn lại &amp; hoàn tất đơn để nhận thu nhập.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCollectedCashInput(String(ord.remainingCash));
                  setCompleteModalOrder(ord);
                }}
                className="px-4 h-10 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-extrabold shrink-0 cursor-pointer"
              >
                Hoàn tất
              </button>
            </div>
          )}

          {/* Action shortcuts matching Figma Booking & Hoàn tất */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onNavigate('S16')}
              className="py-3 px-3 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[12px] font-extrabold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
            >
              + Bù đơn / Thêm giờ
            </button>
            <button
              type="button"
              onClick={() => onNavigate('S19')}
              className="py-3 px-3 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[12px] font-extrabold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
            >
              Đánh giá khách hàng
            </button>
          </div>

          {/* Customer & Location Info */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2">
            <p className="text-[13px] font-extrabold text-[#17252A]">
              Thông tin Khách hàng &amp; Địa điểm
            </p>
            <div className="text-[12.5px] text-[#566E74] space-y-2">
              <p>
                <strong className="text-[#17252A]">Khách hàng:</strong> Chị Ngọc Lan
              </p>
              <p>
                <strong className="text-[#17252A]">Dịch vụ:</strong> {ord.serviceName}
              </p>
              <p>
                <strong className="text-[#17252A]">Địa chỉ:</strong> {ord.addressLabel}
              </p>
              <p>
                <strong className="text-[#17252A]">Ghi chú:</strong> {ord.note}
              </p>
            </div>
          </div>

          {/* Transparent Payout Breakdown */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12.5px]">
            <p className="text-[13px] font-extrabold text-[#17252A] pb-1 border-b border-[#f9f9f9]">
              Chi tiết quyết toán KTV
            </p>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#566E74]">Giá dịch vụ niêm yết</span>
              <span className="font-bold">{formatVnd(ord.packageTotal)}</span>
            </div>
            {ord.extraFee > 0 && (
              <div className="flex justify-between tabular-nums">
                <span className="text-[#566E74]">Bù đơn ({ord.extraMinutes} phút)</span>
                <span className="font-bold text-[#ff2442]">+{formatVnd(ord.extraFee)}</span>
              </div>
            )}
            <div className="flex justify-between tabular-nums">
              <span className="text-[#566E74]">Phí nền tảng (15%)</span>
              <span className="font-bold text-[#566E74]">-{formatVnd(platformFee)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#566E74]">Thuế TNCN khấu trừ (2.5%)</span>
              <span className="font-bold text-[#566E74]">-{formatVnd(pitTax)}</span>
            </div>
            <div className="pt-2 border-t border-[#f9f9f9] flex justify-between items-center tabular-nums">
              <span className="font-extrabold text-[#17252A]">Thực nhận KTV</span>
              <span className="text-[17px] font-extrabold text-[#16ADA8]">
                {formatVnd(netPayout + Math.round(ord.extraFee * 0.825))}
              </span>
            </div>
          </div>
        </div>

        {/* Popup xác nhận thu tiền còn lại (confirmOrder) */}
        <AnimatePresence>
          {completeModalOrder && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-center justify-center p-6"
              onClick={() => setCompleteModalOrder(null)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
              >
                <p className="text-[15.5px] font-extrabold text-[#17252A] text-center">
                  Xác nhận thu tiền còn lại
                </p>
                <div className="p-3 rounded-2xl bg-[#f9f9f9] flex items-center justify-between text-[13px]">
                  <span className="text-[#566E74]">Tiền còn lại cần thu</span>
                  <span className="font-extrabold text-[#16ADA8] tabular-nums">
                    {formatVnd(completeModalOrder.remainingCash)}
                  </span>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={collectedCashInput}
                  onChange={(e) => setCollectedCashInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập số tiền thực nhận"
                  className="w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[14px] font-extrabold tabular-nums outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCompleteModalOrder(null)}
                    className="h-10.5 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[13px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateOrderStatus(completeModalOrder.id, 'done', 'Hoàn thành');
                      setCompleteModalOrder(null);
                    }}
                    className="h-10.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-extrabold cursor-pointer"
                  >
                    Xác nhận hoàn thành
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S03: SVC Ví thu nhập
  if (screenId === 'S03') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Thu nhập Kỹ thuật viên"
          onBack={onBack}
          tealMode
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('S05')}
              className="text-[11.5px] font-bold text-white cursor-pointer whitespace-nowrap"
            >
              Lịch sử rút
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-[#1bd7d2] via-[#16ada8] to-[#0E8380] text-white space-y-3 shadow-md"
          >
            <div className="animate-vava-shimmer absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <span className="text-[12px] font-bold opacity-90">
                Số dư khả dụng có thể rút
              </span>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                aria-label="Ẩn/hiện số dư"
                className="w-8 h-8 rounded-[20px] bg-white/15 flex items-center justify-center cursor-pointer shrink-0"
              >
                {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="relative z-10 text-[27px] font-extrabold tabular-nums tracking-tight">
              {hideBalance ? '•••••••• đ' : formatVnd(svcBalance)}
            </p>
            <div className="flex items-center gap-2 pt-1 relative z-10">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('S04')}
                className="flex-1 min-w-0 h-11 px-3 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12.5px] font-extrabold cursor-pointer shadow-sm whitespace-nowrap truncate"
              >
                Rút tiền Ngân hàng
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('S06')}
                className="h-11 px-3 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[12px] font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                Thẻ NH ({bankCards.length})
              </motion.button>
            </div>
          </motion.div>

          <div className="p-4 rounded-2xl bg-[#fff1f3] border border-[#FFCEB0] flex items-center gap-3">
            <Landmark className="w-4.5 h-4.5 text-[#ff2442] shrink-0" />
            <p className="text-[11.5px] font-semibold text-[#A93E06] leading-snug">
              Hệ thống hiện chỉ hỗ trợ rút tiền trực tiếp về Tài khoản Ngân hàng chính chủ (đã bỏ ví điện tử).
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[13.5px] font-extrabold text-[#17252A]">
                Thu nhập từ lịch hẹn gần đây
              </p>
              <button
                type="button"
                onClick={() => onNavigate('S05')}
                className="text-[11.5px] font-bold text-[#16ada8] cursor-pointer"
              >
                Lịch sử rút tiền ›
              </button>
            </div>

            {svcIncomeLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                      {log.serviceName}
                    </p>
                    <p className="text-[11px] font-mono text-[#566E74]">
                      #{log.orderCode} · {log.time}
                    </p>
                  </div>
                  <span className="text-[14px] font-extrabold text-[#16ADA8] tabular-nums shrink-0">
                    +{formatVnd(log.netAmount)}
                  </span>
                </div>
                <p className="text-[11px] text-[#566E74] tabular-nums">
                  Giá gói {formatVnd(log.grossAmount)} · Phí {formatVnd(log.platformFee)} · Thuế {formatVnd(log.taxAmount)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // S04: SVC Rút tiền Ngân hàng (ONLY Bank Transfer + Full Real-time UI/UX Validation)
  if (screenId === 'S04') {
    const amountNum = Number(withdrawRaw.replace(/\D/g, '')) || 0;
    const selectedCard = bankCards.find((c) => c.id === selectedBankCardId) ?? bankCards[0];
    const manualBank =
      VIETNAM_BANKS.find((b) => b.code === manualBankCode) ?? VIETNAM_BANKS[0];

    const targetBankShort =
      withdrawMode === 'saved' && selectedCard
        ? selectedCard.shortName
        : manualBank.shortName;
    const targetAccount =
      withdrawMode === 'saved' && selectedCard
        ? selectedCard.accountNumber
        : manualAccount.replace(/\s+/g, '');
    const targetHolder =
      withdrawMode === 'saved' && selectedCard
        ? selectedCard.holderName
        : stripVietnameseAccents(manualHolder.trim());

    // UI/UX Real-time Validations
    const amountError =
      amountNum <= 0
        ? 'Vui lòng nhập số tiền muốn rút'
        : amountNum < MIN_WITHDRAW
          ? `Số tiền rút tối thiểu là ${formatVnd(MIN_WITHDRAW)}`
          : amountNum > svcBalance
            ? `Vượt quá số dư khả dụng (${formatVnd(svcBalance)})`
            : null;

    const accountDigits = targetAccount.replace(/\D/g, '');
    const accountError =
      withdrawMode === 'manual'
        ? accountDigits.length < 6 || accountDigits.length > 19
          ? 'Số tài khoản ngân hàng phải gồm 6–19 chữ số'
          : null
        : !selectedCard
          ? 'Vui lòng chọn thẻ ngân hàng liên kết'
          : null;

    const holderError =
      withdrawMode === 'manual' && targetHolder.length < 3
        ? 'Nhập tên chủ tài khoản không dấu khớp CCCD'
        : null;

    const isWithdrawValid = !amountError && !accountError && !holderError;

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Rút tiền về Ngân hàng"
          onBack={onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('S05')}
              className="text-[11.5px] font-bold text-[#16ada8] cursor-pointer whitespace-nowrap"
            >
              Lịch sử
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Bank-Only Banner (No E-Wallets) */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#EFFBFB] to-white border border-[#CBECEB] flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#16ADA8] text-white flex items-center justify-center shrink-0">
                <Landmark className="w-4.5 h-4.5" />
              </span>
              <div>
                <p className="text-[12.5px] font-extrabold text-[#17252A]">
                  Chuyển khoản Ngân hàng (24/7)
                </p>
                <p className="text-[11px] text-[#566E74]">
                  Khả dụng: <strong className="text-[#16ada8] tabular-nums">{formatVnd(svcBalance)}</strong> · Miễn phí rút
                </p>
              </div>
            </div>
            <span className="text-[11px] font-extrabold text-[#ff2442] shrink-0">
              0đ phí
            </span>
          </div>

          {/* Amount Input + Quick Chips */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[12.5px] font-extrabold text-[#17252A]">
                Số tiền muốn rút
              </label>
              <button
                type="button"
                onClick={() => setWithdrawRaw(String(svcBalance))}
                className="text-[11.5px] font-bold text-[#16ada8] cursor-pointer"
              >
                Rút tối đa
              </button>
            </div>

            <div
              className={`h-12 px-4 rounded-xl bg-[#f9f9f9] border flex items-center justify-between gap-2 ${
                amountError ? 'border-[#ff2442] bg-[#FFF8F4]' : 'border-[#1bd7d2]'
              }`}
            >
              <input
                type="text"
                inputMode="numeric"
                value={amountNum > 0 ? amountNum.toLocaleString('vi-VN') : ''}
                onChange={(e) => setWithdrawRaw(e.target.value.replace(/\D/g, ''))}
                placeholder="Nhập số tiền (tối thiểu 100.000)"
                className="w-full bg-transparent outline-none text-[18px] font-extrabold text-[#17252A] tabular-nums"
              />
              <span className="text-[13px] font-extrabold text-[#566E74] shrink-0">
                VNĐ
              </span>
            </div>

            {amountError && (
              <p className="text-[11.5px] font-semibold text-[#ff2442] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{amountError}</span>
              </p>
            )}

            <div className="grid grid-cols-4 gap-2">
              {[
                { label: '100K', val: 100000 },
                { label: '200K', val: 200000 },
                { label: '500K', val: 500000 },
                { label: 'Tất cả', val: svcBalance },
              ].map((chip) => {
                const active = amountNum === chip.val;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => setWithdrawRaw(String(chip.val))}
                    className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer tabular-nums transition-colors ${
                      active
                        ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                        : 'bg-white border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bank Account Selection (Saved Cards vs Manual Entry) */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-extrabold text-[#17252A]">
                Tài khoản Ngân hàng nhận tiền
              </p>
              <button
                type="button"
                onClick={() => onNavigate('S07')}
                className="text-[11.5px] font-bold text-[#16ada8] cursor-pointer"
              >
                + Thêm thẻ mới
              </button>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#f9f9f9] gap-1">
              <button
                type="button"
                onClick={() => setWithdrawMode('saved')}
                className={`py-2 rounded-xl text-[12px] font-bold cursor-pointer ${
                  withdrawMode === 'saved'
                    ? 'bg-[#1bd7d2] text-white shadow-xs'
                    : 'bg-white border border-[#1bd7d2]/55 text-[#16ada8]'
                }`}
              >
                Thẻ đã liên kết ({bankCards.length})
              </button>
              <button
                type="button"
                onClick={() => setWithdrawMode('manual')}
                className={`py-2 rounded-xl text-[12px] font-bold cursor-pointer ${
                  withdrawMode === 'manual'
                    ? 'bg-[#1bd7d2] text-white shadow-xs'
                    : 'bg-white border border-[#1bd7d2]/55 text-[#16ada8]'
                }`}
              >
                Nhập STK mới
              </button>
            </div>

            {withdrawMode === 'saved' ? (
              <div className="space-y-2">
                {bankCards.map((card) => {
                  const active = card.id === selectedBankCardId;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => setSelectedBankCardId(card.id)}
                      className={`w-full p-3 rounded-[20px] border text-left flex items-center justify-between cursor-pointer ${
                        active
                          ? 'border-[#16ADA8] bg-[#EFFBFB]'
                          : 'border-[#eeeeee] bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#16ADA8] text-white text-[10.5px] font-extrabold flex items-center justify-center shrink-0">
                          {card.bankCode}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-extrabold text-[#17252A] truncate">
                            {card.shortName} · ****{card.accountNumber.slice(-4)}
                          </p>
                          <p className="text-[11px] text-[#566E74] truncate">
                            {card.holderName}
                          </p>
                        </div>
                      </div>
                      {active && <CheckCircle2 className="w-4.5 h-4.5 text-[#16ADA8] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setBankPickerOpen(true)}
                  className="w-full h-11 px-3 rounded-[20px] bg-[#f9f9f9] border border-[#eeeeee] flex items-center justify-between text-[13px] font-bold text-[#17252A] cursor-pointer"
                >
                  <span>
                    {manualBank.shortName} ({manualBank.code})
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#16ADA8]" />
                </button>

                <div>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={manualAccount}
                    onChange={(e) => setManualAccount(e.target.value.replace(/\D/g, ''))}
                    placeholder="Số tài khoản ngân hàng (6–19 số)"
                    className={`w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border text-[13px] font-bold outline-none tabular-nums ${
                      accountError ? 'border-[#ff2442]' : 'border-[#eeeeee] focus:border-[#16ADA8]'
                    }`}
                  />
                  {accountError && (
                    <p className="mt-1 text-[11px] font-semibold text-[#ff2442]">
                      {accountError}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    type="text"
                    value={manualHolder}
                    onChange={(e) => setManualHolder(e.target.value)}
                    placeholder="TÊN CHỦ TÀI KHOẢN (KHÔNG DẤU)"
                    className={`w-full h-11 px-3 rounded-xl bg-[#f9f9f9] border text-[13px] font-bold outline-none uppercase ${
                      holderError ? 'border-[#ff2442]' : 'border-[#eeeeee] focus:border-[#16ADA8]'
                    }`}
                  />
                  {holderError && (
                    <p className="mt-1 text-[11px] font-semibold text-[#ff2442]">
                      {holderError}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Payout Preview */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2 text-[12px]">
            <div className="flex justify-between tabular-nums">
              <span className="text-[#566E74]">Số tiền yêu cầu rút</span>
              <span className="font-bold">{formatVnd(amountNum)}</span>
            </div>
            <div className="flex justify-between tabular-nums">
              <span className="text-[#566E74]">Phí chuyển khoản Ngân hàng</span>
              <span className="font-bold text-[#16ADA8]">0 đ (Miễn phí)</span>
            </div>
            <div className="pt-2 border-t border-[#f9f9f9] flex justify-between items-center tabular-nums">
              <span className="font-extrabold text-[#17252A]">Thực nhận về tài khoản</span>
              <span className="text-[16px] font-extrabold text-[#ff2442]">
                {formatVnd(isWithdrawValid ? amountNum : 0)}
              </span>
            </div>
          </div>
        </div>

        <footer className="p-4 bg-white border-t border-[#eeeeee] shrink-0">
          <button
            type="button"
            disabled={!isWithdrawValid}
            onClick={() => setWithdrawConfirmOpen(true)}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[14.5px] shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)] cursor-pointer"
          >
            Kiểm tra &amp; Rút {amountNum > 0 ? formatVnd(amountNum) : 'tiền'}
          </button>
        </footer>

        {/* Bank Picker Sheet */}
        <AnimatePresence>
          {bankPickerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 bg-[#17252A]/50 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setBankPickerOpen(false)}
            >
              <motion.div
                initial={{ y: 40, opacity: 0.7 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-[26px] p-6 space-y-3 max-h-[75%] flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-extrabold text-[#17252A]">
                    Chọn Ngân hàng nhận tiền
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBankPickerOpen(false)}
                    className="w-8 h-8 rounded-[20px] bg-[#f9f9f9] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="h-10 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#6B8288]" />
                  <input
                    type="text"
                    value={bankSearch}
                    onChange={(e) => setBankSearch(e.target.value)}
                    placeholder="Tìm Vietcombank, Techcombank, MB..."
                    className="w-full bg-transparent outline-none text-[12.5px]"
                  />
                </div>
                <div className="flex-1 overflow-y-auto divide-y divide-[#f9f9f9]">
                  {filteredBanks.map((b) => (
                    <button
                      key={b.code}
                      type="button"
                      onClick={() => {
                        setManualBankCode(b.code);
                        setNewBankCode(b.code);
                        setBankPickerOpen(false);
                        setBankSearch('');
                      }}
                      className="w-full py-3 flex items-center justify-between text-left cursor-pointer hover:bg-[#f9f9f9]"
                    >
                      <div>
                        <p className="text-[13px] font-extrabold text-[#17252A]">
                          {b.shortName}
                        </p>
                        <p className="text-[11px] text-[#566E74]">{b.fullName}</p>
                      </div>
                      <span className="font-mono text-[11.5px] font-extrabold text-[#16ADA8]">
                        {b.code}
                      </span>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Final Withdraw Confirm Modal */}
        <AnimatePresence>
          {withdrawConfirmOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/55 backdrop-blur-[2px] flex items-center justify-center p-6"
              onClick={() => setWithdrawConfirmOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
              >
                <div className="text-center space-y-1">
                  <p className="text-[11.5px] font-bold text-[#16ADA8] uppercase">
                    Xác nhận lệnh rút tiền
                  </p>
                  <p className="text-[24px] font-extrabold text-[#ff2442] tabular-nums">
                    {formatVnd(amountNum)}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#f9f9f9] border border-[#eeeeee] space-y-2 text-[12px]">
                  <p className="flex justify-between">
                    <span className="text-[#566E74]">Ngân hàng:</span>
                    <strong className="text-[#17252A]">{targetBankShort}</strong>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#566E74]">Số tài khoản:</span>
                    <strong className="font-mono text-[#17252A]">{targetAccount}</strong>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#566E74]">Chủ tài khoản:</span>
                    <strong className="text-[#17252A]">{targetHolder}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWithdrawConfirmOpen(false)}
                    className="h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] font-bold text-[13px] text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
                  >
                    Kiểm tra lại
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWithdrawConfirmOpen(false);
                      onSubmitWithdraw({
                        amount: amountNum,
                        bankShortName: targetBankShort,
                        accountNumber: targetAccount,
                        holderName: targetHolder,
                      });
                      onNavigate('S05');
                    }}
                    className="h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[13px] cursor-pointer"
                  >
                    Xác nhận rút
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S05: Lịch sử rút tiền Ngân hàng (NO Alipay/WeChat!)
  if (screenId === 'S05') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Lịch sử rút tiền" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {withdrawRecords.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#16ADA8] shrink-0" />
                  <span className="text-[13.5px] font-extrabold text-[#17252A]">
                    {r.bankShortName} · ****{r.accountLast4}
                  </span>
                </div>
                <span className="text-[11.5px] font-bold text-[#16ADA8]">
                  {r.statusLabel}
                </span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#566E74]">{r.holderName}</span>
                <span className="text-[15px] font-extrabold text-[#ff2442] tabular-nums">
                  -{formatVnd(r.amount)}
                </span>
              </div>
              <p className="text-[11px] text-[#7D959A] tabular-nums">{r.createdAt}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // S06: Danh sách Ngân hàng liên kết
  if (screenId === 'S06') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Tài khoản Ngân hàng" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {bankCards.map((card) => (
            <div
              key={card.id}
              className={`p-4 rounded-2xl border space-y-3 ${
                card.isDefault
                  ? 'bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] border-transparent text-white shadow-md'
                  : 'bg-white border-[#eeeeee] text-[#17252A]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4.5 h-4.5" />
                  <span className="text-[14px] font-extrabold">{card.shortName}</span>
                </div>
                {card.isDefault ? (
                  <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-white/20">
                    Mặc định
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetDefaultBank(card.id)}
                    className="text-[11.5px] font-bold text-[#16ada8] cursor-pointer"
                  >
                    Đặt mặc định
                  </button>
                )}
              </div>

              <p className="font-mono text-[16px] font-extrabold tracking-wider tabular-nums">
                •••• •••• {card.accountNumber.slice(-4)}
              </p>

              <div className="flex items-center justify-between text-[11.5px] opacity-90">
                <span>{card.holderName}</span>
                {bankCards.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteBankCard(card.id)}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      card.isDefault ? 'text-white/90' : 'text-[#16ada8]'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Gỡ thẻ</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            onClick={() => onNavigate('S07')}
            className="w-full h-11.5 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            + Liên kết tài khoản Ngân hàng mới
          </button>
        </footer>
      </div>
    );
  }

  // S07: Thêm tài khoản Ngân hàng
  if (screenId === 'S07') {
    const pickedBank = VIETNAM_BANKS.find((b) => b.code === newBankCode) ?? VIETNAM_BANKS[0];
    const accClean = newBankAccount.replace(/\D/g, '');
    const holderClean = stripVietnameseAccents(newBankHolder.trim());
    const valid = accClean.length >= 6 && accClean.length <= 19 && holderClean.length >= 3;

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Thêm tài khoản Ngân hàng" onBack={onBack} />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div>
              <label className="block text-[12px] font-bold text-[#17252A] mb-1">
                Chọn Ngân hàng
              </label>
              <div className="grid grid-cols-2 gap-2">
                {VIETNAM_BANKS.slice(0, 6).map((b) => (
                  <button
                    key={b.code}
                    type="button"
                    onClick={() => setNewBankCode(b.code)}
                    className={`px-3 py-2 rounded-xl border text-left text-[12px] font-bold cursor-pointer ${
                      newBankCode === b.code
                        ? 'bg-[#1bd7d2] border-[#1bd7d2] text-white'
                        : 'bg-white border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {b.shortName}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#17252A] mb-1">
                Số tài khoản ({pickedBank.shortName})
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={newBankAccount}
                onChange={(e) => setNewBankAccount(e.target.value.replace(/\D/g, ''))}
                placeholder="Nhập 6–19 chữ số"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] font-mono text-[14px] font-bold outline-none focus:border-[#16ADA8] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#17252A] mb-1">
                Tên chủ tài khoản (khớp CCCD)
              </label>
              <input
                type="text"
                value={newBankHolder}
                onChange={(e) => setNewBankHolder(e.target.value)}
                placeholder="VD: NGUYEN THUY LINH"
                className="w-full h-11 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13.5px] font-bold uppercase outline-none focus:border-[#16ADA8]"
              />
            </div>
          </div>
        </div>
        <footer className="p-4 bg-white border-t border-[#eeeeee]">
          <button
            type="button"
            disabled={!valid}
            onClick={() => {
              onAddBankCard({
                bankCode: pickedBank.code,
                bankName: pickedBank.fullName,
                shortName: pickedBank.shortName,
                accountNumber: accClean,
                holderName: holderClean,
                isDefault: false,
              });
              setNewBankAccount('');
              onBack();
            }}
            className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] disabled:opacity-45 text-white font-extrabold text-[14px] cursor-pointer shadow-[0_8px_18px_-6px_rgba(34,213,202,0.55)]"
          >
            Lưu tài khoản Ngân hàng
          </button>
        </footer>
      </div>
    );
  }

  // S08: Lịch làm việc & Cự ly phục vụ (timeManage + serviceRange)
  if (screenId === 'S08') {
    const isDayClosed = Boolean(closedDays[scheduleDayIdx]);

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader title="Lịch làm việc & Cự ly" onBack={onBack} tealMode />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Distance Range Selector (Fixes nullkm!) */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-extrabold text-[#17252A]">
                Bán kính nhận đơn tận nơi
              </p>
              <span className="text-[12.5px] font-extrabold text-[#ff2442] tabular-nums">
                {serviceRangeKm !== null ? `${serviceRangeKm} km` : 'Chưa thiết lập'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[1, 3, 5, 10, 15, 20].map((km) => {
                const active = serviceRangeKm === km;
                return (
                  <motion.button
                    key={km}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      onChangeServiceRangeKm(km);
                      onToast(`Đã đặt bán kính phục vụ: ${km} km`);
                    }}
                    className={`py-3 rounded-xl text-[12px] font-bold border cursor-pointer tabular-nums whitespace-nowrap transition-colors ${
                      active
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white shadow-xs'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {km} km
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* 5-day Schedule Selector */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-extrabold text-[#17252A]">
                Khung giờ mở nhận lịch
              </p>
              <button
                type="button"
                onClick={() => {
                  setClosedDays((prev) => ({
                    ...prev,
                    [scheduleDayIdx]: !prev[scheduleDayIdx],
                  }));
                  onToast(
                    isDayClosed ? 'Đã mở lại nhận đơn ngày này' : 'Đã đặt nghỉ cả ngày'
                  );
                }}
                className={`px-3 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                  isDayClosed
                    ? 'bg-[#1bd7d2] text-white'
                    : 'bg-white border border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb]'
                }`}
              >
                {isDayClosed ? 'Mở nhận đơn' : 'Nghỉ cả ngày'}
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {BOOKING_DAYS.map((d, idx) => {
                const active = scheduleDayIdx === idx;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => setScheduleDayIdx(idx)}
                    className={`py-2 rounded-xl border text-center cursor-pointer ${
                      active
                        ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                        : 'border-[#1bd7d2]/60 bg-white text-[#16ada8]'
                    }`}
                  >
                    <p className="text-[10.5px] font-bold">{d.label}</p>
                    <p className="text-[14px] font-extrabold tabular-nums">{d.dayNum}</p>
                  </button>
                );
              })}
            </div>

            {isDayClosed ? (
              <div className="p-6 rounded-xl bg-[#fff1f3] text-center text-[12.5px] font-bold text-[#C24A08]">
                Ngày {BOOKING_DAYS[scheduleDayIdx].full} đang tắt nhận lịch hẹn
              </div>
            ) : (
              <div className="space-y-3">
                {TIME_PERIODS.map((p) => (
                  <div key={p.id} className="space-y-2">
                    <p className="text-[11.5px] font-bold text-[#566E74]">
                      {p.label} ({p.range})
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {p.slots.map((slot) => {
                        const key = `${scheduleDayIdx}-${slot}`;
                        const closed = Boolean(disabledSlots[key]);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setDisabledSlots((prev) => ({
                                ...prev,
                                [key]: !prev[key],
                              }))
                            }
                            className={`py-2 rounded-xl text-[12px] font-bold border cursor-pointer tabular-nums ${
                              closed
                                ? 'border-[#eeeeee] bg-[#F4F7F7] text-[#9EB0B4] line-through'
                                : 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // S09: Hồ sơ Kỹ thuật viên & Tiện ích + SOS (Fixes nullkm & empty SOS hint!)
  if (screenId === 'S09') {
    const distanceDisplay =
      serviceRangeKm !== null && Number.isFinite(serviceRangeKm)
        ? `${serviceRangeKm} km`
        : '-- km';

    return (
      <div className="relative flex flex-col h-full bg-[#f9f9f9] overflow-y-auto overflow-x-hidden pb-4">
        <div className="bg-gradient-to-br from-[#1bd7d2] via-[#16ada8] to-[#0E8380] px-4 pt-4 pb-10 text-white">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <TechAvatar
                initials={svcProfile.initials}
                imageUrl={svcProfile.avatarUrl}
                size="lg"
              />
              <div className="min-w-0">
                <p className="text-[16px] font-extrabold truncate">{svcProfile.name}</p>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onNavigate('S23')}
                    className="text-[10px] font-extrabold px-2 py-0.5 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Đã xác thực
                  </button>
                  <span className="text-[11px] opacity-95 tabular-nums whitespace-nowrap">
                    ★ {svcProfile.rating} · {distanceDisplay}
                  </span>
                </div>
                <p className="text-[11px] opacity-85 mt-0.5 tabular-nums truncate">
                  +84 990 001 002
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => onNavigate('S14')}
                className="px-3 py-2 rounded-xl bg-white/20 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
              >
                Sửa
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => onNavigate('S13')}
                aria-label="Cài đặt"
                className="w-8 h-8 rounded-[20px] bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
              >
                <Settings className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        <div className="px-4 -mt-6 space-y-3">
          {/* Realtime Location + Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="p-4 rounded-2xl bg-white border border-[#eeeeee] shadow-md space-y-3"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#f9f9f9]">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-extrabold text-[#16ada8] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                  <span className="truncate">Định vị thời gian thực</span>
                </p>
                <p className="text-[11px] text-[#566E74] truncate mt-0.5">
                  174/14 Lý Tự Trọng, Quận 1, TP.HCM
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={realtimeLocOn}
                onClick={() => {
                  setRealtimeLocOn((v) => !v);
                  onToast(
                    realtimeLocOn ? 'Đã tắt định vị thời gian thực' : 'Đã bật định vị thời gian thực'
                  );
                }}
                className={`w-11 h-6 rounded-[20px] p-0.5 transition-colors cursor-pointer shrink-0 ${
                  realtimeLocOn ? 'bg-[#1bd7d2]' : 'bg-[#eeeeee]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    realtimeLocOn ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('S08')}
                className="p-3 rounded-[20px] bg-white border border-[#1bd7d2]/60 text-left cursor-pointer hover:bg-[#effbfb] min-w-0"
              >
                <p className="text-[10.5px] font-bold text-[#566E74] truncate">Quản lý thời gian</p>
                <p className="text-[12px] font-extrabold text-[#16ada8] mt-0.5 whitespace-nowrap">
                  Mở 08:30 – 21:00 ›
                </p>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('S08')}
                className="p-3 rounded-[20px] bg-white border border-[#1bd7d2]/60 text-left cursor-pointer hover:bg-[#effbfb] min-w-0"
              >
                <p className="text-[10.5px] font-bold text-[#566E74] truncate">Phạm vi nhận đơn</p>
                <p className="text-[13px] font-extrabold text-[#16ada8] tabular-nums mt-0.5 whitespace-nowrap">
                  {distanceDisplay} · Cài đặt ›
                </p>
              </motion.button>
            </div>
          </motion.div>

          {/* Active SOS Safety Bar with animated pulse */}
          <div className="p-4 rounded-2xl bg-[#fff1f3] border border-[#FFCEB0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="relative shrink-0">
                <span className="animate-vava-orange-ripple absolute inset-0 rounded-xl bg-[#ff2442]/45 pointer-events-none" />
                <span className="relative block px-3 py-1 rounded-xl bg-[#ff2442] text-white text-[11.5px] font-extrabold">
                  SOS
                </span>
              </div>
              <p className="text-[11.5px] font-semibold text-[#7D411E] leading-snug line-clamp-2">
                Gửi GPS khẩn cấp cho Tổng đài An toàn 24/7
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setSosModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11.5px] font-extrabold whitespace-nowrap cursor-pointer shrink-0 shadow-xs"
            >
              Báo động
            </motion.button>
          </div>

          {/* 4x2 Quick Grid matching Figma Tiện ích — crisp 1-line labels */}
          <div className="p-3 rounded-2xl bg-white border border-[#eeeeee] grid grid-cols-4 gap-2 text-center">
            {[
              { icon: Sparkles, label: 'Dịch vụ', to: 'S25' as const },
              { icon: Tag, label: 'Cá tính', to: 'S24' as const },
              { icon: MapPin, label: 'Vị trí', to: 'S25' as const },
              { icon: Wallet, label: 'Hoa hồng', to: 'S27' as const },
              { icon: Ticket, label: 'Mã giảm', to: 'S21' as const },
              { icon: ImageIcon, label: 'Cộng đồng', to: 'S20' as const },
              { icon: ReceiptText, label: 'Bù đơn', to: 'S16' as const },
              { icon: TrendingUp, label: 'Tiếp thị', to: 'S28' as const },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.label}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onNavigate(item.to)}
                  className="py-2 px-1 rounded-xl hover:bg-[#f9f9f9] flex flex-col items-center gap-1 cursor-pointer min-w-0"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#EFFBFB] text-[#16ADA8] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-[10.5px] font-bold text-[#17252A] leading-tight whitespace-nowrap truncate max-w-full">
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Functional Links */}
          <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
            {[
              { icon: FileText, label: 'Quy tắc & Hướng dẫn người mới', to: 'S26' as const },
              { icon: Star, label: 'Đánh giá của khách hàng', to: 'S19' as const },
              { icon: Bell, label: 'Hộp thư & Thông báo chung', to: 'S17' as const },
              { icon: MessageCircle, label: 'Đội hỗ trợ CSKH Vavarise', to: 'S18' as const },
              { icon: Building2, label: 'Nâng cấp lên Nhà cung cấp (NCC)', to: 'S23' as const },
              { icon: ShieldAlert, label: 'Danh sách đen khách hàng', to: 'S22' as const },
              { icon: CreditCard, label: `Rút tiền & Ngân hàng (${bankCards.length})`, to: 'S04' as const },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onNavigate(item.to)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#f9f9f9] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-[#16ADA8]" />
                    <span className="text-[12.5px] font-semibold text-[#17252A]">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#8BA3A8]" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onSwitchToCus}
            className="w-full h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] font-extrabold text-[13px] cursor-pointer"
          >
            Chuyển sang Giao diện Khách hàng (CUS)
          </button>
        </div>

        {/* SOS Modal */}
        <AnimatePresence>
          {sosModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#17252A]/60 backdrop-blur-[2px] flex items-center justify-center p-6"
              onClick={() => setSosModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-6 space-y-4 shadow-2xl text-center"
              >
                <span className="w-12 h-12 rounded-2xl bg-[#fff1f3] text-[#ff2442] flex items-center justify-center mx-auto">
                  <PhoneCall className="w-6 h-6" />
                </span>
                <h3 className="text-[16px] font-extrabold text-[#17252A]">
                  Trung tâm An toàn KTV 24/7
                </h3>
                <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                  Tọa độ GPS hiện tại (Quận 1, TP.HCM) đã sẵn sàng gửi đến Bộ phận An toàn &amp; Tổng đài 1900 636 888.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setSosModalOpen(false)}
                    className="h-11 rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[13px] font-bold text-[#16ada8] hover:bg-[#effbfb] cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSosModalOpen(false);
                      onToast('Đã gửi tín hiệu GPS & kết nối Tổng đài An toàn!');
                    }}
                    className="h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-extrabold cursor-pointer"
                  >
                    Gửi SOS ngay
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // S10: SVC Chat với Khách hàng (Synced live with CUS C59!)
  const conv = chats.find((c) => c.techId === activeChatTechId) ?? chats[0];
  const sendSvcText = (override?: string) => {
    const txt = (override ?? svcChatDraft).trim();
    if (!txt) return;
    onSendSvcChatMsg(conv.techId, 'text', txt);
    if (!override) setSvcChatDraft('');
    window.setTimeout(() => {
      svcChatRef.current?.scrollTo({
        top: svcChatRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }, 60);
  };

  return (
    <div className="flex flex-col h-full bg-[#f9f9f9]">
      <MobilePageHeader
        title="Khách: Chị Ngọc Lan"
        onBack={onBack}
        tealMode
        rightSlot={
          <button
            type="button"
            onClick={() => {
              onSwitchToCus();
              onNavigate('C59');
            }}
            className="px-2 py-1 rounded-xl bg-white/20 text-[10.5px] font-extrabold text-white cursor-pointer whitespace-nowrap"
          >
            Góc Khách
          </button>
        }
      />

      {/* Active Order Context Banner */}
      <div className="px-4 py-2 bg-white border-b border-[#eeeeee] flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold text-[#16ada8] truncate">
            Đơn #{orders[0]?.code} · {orders[0]?.serviceName}
          </p>
          <p className="text-[10.5px] text-[#566E74] truncate">
            {orders[0]?.scheduleDate} · {orders[0]?.scheduleTime}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('S02')}
          className="px-3 py-1 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11px] font-extrabold shrink-0 cursor-pointer"
        >
          Xem đơn
        </button>
      </div>

      {/* Chat Messages (SVC perspective: sender === 'svc' on right) */}
      <div ref={svcChatRef} className="flex-1 overflow-y-auto p-4 space-y-3">
        {conv.messages.map((m) => {
          const isOwn = m.sender === 'svc';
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
                    Gói dịch vụ đề xuất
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
                    alt={m.metaPrimary || 'Ảnh mẫu'}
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

      {/* SVC Quick Reply Chips */}
      <div className="px-3 py-2 bg-[#F8FCFC] border-t border-[#EBF6F5] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        {[
          'Dạ em đang trên đường qua ạ',
          'Em đã tới sảnh tòa nhà rồi ạ',
          'Chị cho em xin mã PIN 4 số nhé',
        ].map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendSvcText(q)}
            className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2]/60 hover:bg-[#effbfb] text-[11px] font-semibold text-[#16ada8] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <footer className="bg-white border-t border-[#eeeeee] shrink-0">
        <div className="p-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSvcChatDrawerOpen((v) => !v)}
            aria-label="Đính kèm"
            className="w-9 h-9 rounded-[20px] bg-white border border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
          </button>
          <input
            type="text"
            value={svcChatDraft}
            onChange={(e) => setSvcChatDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendSvcText()}
            placeholder="Nhắn tin cho khách hàng..."
            className="flex-1 min-w-0 h-9 px-3 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] text-[13px] outline-none"
          />
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => sendSvcText()}
            aria-label="Gửi"
            className="w-9 h-9 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <SendHorizontal className="w-4 h-4" />
          </motion.button>
        </div>

        {svcChatDrawerOpen && (
          <div className="px-4 py-3 border-t border-[#EBF6F5] grid grid-cols-3 gap-3 bg-[#F8FCFC]">
            <button
              type="button"
              onClick={() => {
                onSendSvcChatMsg(conv.techId, 'image', undefined, 'Bảng màu gel thực tế');
                setSvcChatDrawerOpen(false);
              }}
              className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
            >
              <ImageIcon className="w-4.5 h-4.5 text-[#16ADA8]" />
              <span className="text-[11px] font-bold text-[#17252A]">Hình ảnh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSendSvcChatMsg(
                  conv.techId,
                  'product',
                  undefined,
                  'Dưỡng biểu bì chuyên sâu',
                  '50.000 đ'
                );
                setSvcChatDrawerOpen(false);
              }}
              className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-4.5 h-4.5 text-[#16ADA8]" />
              <span className="text-[11px] font-bold text-[#17252A]">Dịch vụ thêm</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSendSvcChatMsg(
                  conv.techId,
                  'order',
                  undefined,
                  `#${orders[0]?.code || 'VAVA26112001'}`,
                  'Xác nhận lịch hẹn'
                );
                setSvcChatDrawerOpen(false);
              }}
              className="py-2 rounded-xl bg-white border border-[#eeeeee] flex flex-col items-center gap-1 cursor-pointer"
            >
              <ReceiptText className="w-4.5 h-4.5 text-[#ff2442]" />
              <span className="text-[11px] font-bold text-[#17252A]">Thẻ đơn</span>
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
