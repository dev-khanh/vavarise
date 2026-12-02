import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Flag,
  History,
  Image as ImageIcon,
  Info,
  Landmark,
  Lock,
  MessageCircle,
  Navigation,
  PhoneCall,
  Play,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Search,
  SendHorizontal,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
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
  OrderRuleEvent,
  OrderStatusKey,
  ScreenId,
  SvcBankCard,
  SvcIncomeEntry,
  SvcWithdrawRecord,
} from '../../../types/app';
import {
  computeOrderMilestones,
  evaluateArriveAction,
  evaluateEndAction,
  evaluateMoveAction,
  evaluateStartAction,
  formatSecToHM,
  formatSecToHMS,
  getOrderDurationMinutes,
  parseTimeToSec,
  TimelineActionEval,
} from '../../../utils/orderTimelineRules';
import { MobilePageHeader, TechAvatar } from '../VavaArt';

interface SvcScreensProps {
  screenId: 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09' | 'S10';
  orders: OrderItem[];
  activeOrderId: string;
  onSelectOrder: (id: string) => void;
  onPatchOrder: (orderId: string, patch: Partial<OrderItem>) => void;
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
  onPatchOrder,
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
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '']);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpError, setOtpError] = useState(false);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLockedUntil, setPinLockedUntil] = useState<number | null>(null);
  const [lockRemainingSec, setLockRemainingSec] = useState(0);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [clientConfirmSent, setClientConfirmSent] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);

  // S02 Real System Clock (read-only, synced every second) & Rule Popup
  const getSystemNowSec = () => {
    const d = new Date();
    return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  };
  const [systemNowSec, setSystemNowSec] = useState<number>(getSystemNowSec);
  const [qaScenarioOpen, setQaScenarioOpen] = useState(false);
  const [rulePopup, setRulePopup] = useState<{
    evalResult: TimelineActionEval;
    step: 'move' | 'arrive' | 'start' | 'end';
    timeLabel: string;
  } | null>(null);

  useEffect(() => {
    setSystemNowSec(getSystemNowSec());
    const timer = window.setInterval(() => {
      setSystemNowSec(getSystemNowSec());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setOtpDigits(['', '', '']);
    setOtpError(false);
    setPinAttempts(0);
    setPinLockedUntil(null);
    setLockRemainingSec(0);
    setQrScannerOpen(false);
    setClientConfirmSent(false);
    setRulePopup(null);
  }, [activeOrderId, screenId]);

  useEffect(() => {
    if (!pinLockedUntil) {
      setLockRemainingSec(0);
      return;
    }
    const updateRemaining = () => {
      const diff = Math.ceil((pinLockedUntil - Date.now()) / 1000);
      if (diff <= 0) {
        setPinLockedUntil(null);
        setPinAttempts(0);
        setLockRemainingSec(0);
      } else {
        setLockRemainingSec(diff);
      }
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 1000);
    return () => window.clearInterval(timer);
  }, [pinLockedUntil]);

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

  // S02: SVC Chi tiết đơn & Quy trình mốc giờ + Check-in mã 3 số
  if (screenId === 'S02') {
    const ord = orders.find((o) => o.id === activeOrderId) ?? orders[0];
    const platformFee = Math.round(ord.packageTotal * 0.15);
    const pitTax = Math.round(ord.packageTotal * 0.025);
    const netPayout = ord.packageTotal - platformFee - pitTax;

    const durationMin = getOrderDurationMinutes(ord);
    const milestones = computeOrderMilestones(
      ord.scheduleTime,
      durationMin,
      ord.startedAt
    );
    const nowSec = systemNowSec;
    const systemTimeStr = formatSecToHMS(nowSec);
    const hasStarted = Boolean(ord.startedAt || ord.status === 'active' || ord.status === 'done' || ord.status === 'review');

    const moveEval = evaluateMoveAction(nowSec, milestones);
    const arriveEval = evaluateArriveAction(nowSec, milestones);
    const startEval = evaluateStartAction(nowSec, milestones);
    const endEval = evaluateEndAction(nowSec, milestones, hasStarted);

    const recordRuleEvent = (
      step: 'move' | 'arrive' | 'start' | 'end',
      evalResult: TimelineActionEval,
      timeLabel: string,
      extraPatch?: Partial<OrderItem>
    ) => {
      const nextEvent: OrderRuleEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        step,
        timeLabel,
        severity: evalResult.severity,
        title: evalResult.title,
        detail: evalResult.message,
        adminRuleNote: evalResult.adminRuleNote,
      };
      onPatchOrder(ord.id, {
        ...extraPatch,
        ruleEvents: [nextEvent, ...(ord.ruleEvents ?? [])],
      });
    };

    const handlePressMove = () => {
      if (ord.isOperationLocked) {
        setRulePopup({
          step: 'move',
          timeLabel: formatSecToHMS(nowSec),
          evalResult: {
            allowed: false,
            outcome: 'rule3_locked',
            severity: 'blocked',
            title: 'Thao tác đơn đang bị khóa',
            message:
              'Đơn hàng đã bị khóa thao tác do vi phạm mốc giờ. Vui lòng liên hệ trung tâm CSKH để được hỗ trợ giải quyết.',
          },
        });
        return;
      }
      const timeLabel = formatSecToHMS(nowSec);
      if (!moveEval.allowed) {
        if (moveEval.outcome === 'blocked_past_t') {
          recordRuleEvent('move', moveEval, timeLabel);
        }
        setRulePopup({ step: 'move', timeLabel, evalResult: moveEval });
        return;
      }
      recordRuleEvent('move', moveEval, timeLabel, {
        movingAt: timeLabel,
        statusLabel: 'Đang di chuyển',
      });
      onToast(`Đã xác nhận di chuyển lúc ${timeLabel}`);
    };

    const handlePressArrive = () => {
      if (ord.isOperationLocked) {
        setRulePopup({
          step: 'arrive',
          timeLabel: formatSecToHMS(nowSec),
          evalResult: {
            allowed: false,
            outcome: 'rule3_locked',
            severity: 'blocked',
            title: 'Thao tác đơn đang bị khóa',
            message:
              'Đơn hàng đã bị khóa thao tác do vi phạm mốc giờ. Vui lòng liên hệ trung tâm CSKH để được hỗ trợ giải quyết.',
          },
        });
        return;
      }
      const timeLabel = formatSecToHMS(nowSec);
      if (!arriveEval.allowed) {
        if (arriveEval.outcome === 'blocked_past_t') {
          recordRuleEvent('arrive', arriveEval, timeLabel);
        }
        setRulePopup({ step: 'arrive', timeLabel, evalResult: arriveEval });
        return;
      }
      recordRuleEvent('arrive', arriveEval, timeLabel, {
        arrivedAt: timeLabel,
        statusLabel: 'Đã đến điểm hẹn',
      });
      onToast(`Đã xác nhận có mặt lúc ${timeLabel}`);
    };

    const executeStartWithRules = () => {
      const timeLabel = formatSecToHMS(nowSec);
      if (ord.isOperationLocked) {
        setRulePopup({
          step: 'start',
          timeLabel,
          evalResult: {
            allowed: false,
            outcome: 'rule3_locked',
            severity: 'blocked',
            title: "Khóa thao tác do trễ > 30' (Rule 3)",
            message:
              "Hệ thống ghi nhận bạn đã bắt đầu phục vụ trễ hơn 30' so với giờ bắt đầu. Thao tác đơn sẽ bị khóa vui lòng liên hệ với trung tâm CSKH để được hỗ trợ giải quyết, vui lòng xem tại trung tâm vi phạm của KTV",
          },
        });
        return;
      }

      if (startEval.outcome === 'early') {
        setQrScannerOpen(false);
        setRulePopup({ step: 'start', timeLabel, evalResult: startEval });
        return;
      }

      if (startEval.outcome === 'rule3_locked') {
        setQrScannerOpen(false);
        recordRuleEvent('start', startEval, timeLabel, {
          isOperationLocked: true,
          statusLabel: "Đã khóa thao tác (trễ >30')",
        });
        setRulePopup({ step: 'start', timeLabel, evalResult: startEval });
        return;
      }

      setOtpDigits(['', '', '']);
      setPinAttempts(0);
      setPinLockedUntil(null);
      setOtpError(false);
      setQrScannerOpen(false);

      const nextStatusLabel =
        startEval.outcome === 'rule1'
          ? "Đang phục vụ (Trễ <15')"
          : startEval.outcome === 'rule2'
            ? "Đang phục vụ (Vi phạm ≥15')"
            : 'Đang phục vụ';

      recordRuleEvent('start', startEval, timeLabel, {
        startedAt: timeLabel,
        status: 'active',
        statusLabel: nextStatusLabel,
      });

      if (startEval.outcome === 'rule1' || startEval.outcome === 'rule2') {
        setRulePopup({ step: 'start', timeLabel, evalResult: startEval });
      } else {
        onToast(`Bắt đầu phục vụ lúc ${timeLabel}`);
      }
    };

    const handlePressEnd = () => {
      const timeLabel = formatSecToHMS(nowSec);
      if (ord.isOperationLocked) {
        setRulePopup({
          step: 'end',
          timeLabel,
          evalResult: {
            allowed: false,
            outcome: 'rule3_locked',
            severity: 'blocked',
            title: 'Thao tác đơn đang bị khóa',
            message:
              'Đơn hàng đang bị khóa thao tác. Vui lòng liên hệ trung tâm CSKH để được hỗ trợ giải quyết.',
          },
        });
        return;
      }
      if (!endEval.allowed) {
        if (endEval.outcome === 'blocked_cutoff') {
          recordRuleEvent('end', endEval, timeLabel);
        }
        setRulePopup({ step: 'end', timeLabel, evalResult: endEval });
        return;
      }
      setCollectedCashInput(String(ord.remainingCash));
      setCompleteModalOrder(ord);
    };

    const handleResetDemoOrder = () => {
      setOtpDigits(['', '', '']);
      setOtpError(false);
      setPinAttempts(0);
      setPinLockedUntil(null);
      setClientConfirmSent(false);
      setRulePopup(null);
      onPatchOrder(ord.id, {
        status: 'pending',
        statusLabel: 'Chờ phục vụ',
        movingAt: undefined,
        arrivedAt: undefined,
        startedAt: undefined,
        endedAt: undefined,
        isOperationLocked: false,
        ruleEvents: [],
      });
      onToast('Đã đặt lại đơn về trạng thái ban đầu');
    };

    // QA helper: shift demo order schedule T (or startedAt) relative to fixed real system clock
    const applyOrderScenario = (
      mode: 'ready_all' | 'early_move' | 'rule1' | 'rule2' | 'rule3' | 'ready_end'
    ) => {
      const clampMinute = (s: number) => ((s % 86400) + 86400) % 86400;
      const toHM = (s: number) => formatSecToHM(clampMinute(s));
      const toHMS = (s: number) => formatSecToHMS(clampMinute(s));
      setOtpDigits(['', '', '']);
      setOtpError(false);
      setRulePopup(null);

      if (mode === 'ready_all') {
        const nextT = toHM(nowSec + 15 * 60);
        onPatchOrder(ord.id, {
          scheduleTime: nextT,
          status: 'pending',
          statusLabel: 'Chờ phục vụ',
          movingAt: undefined,
          arrivedAt: undefined,
          startedAt: undefined,
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã tạo đơn mẫu giờ hẹn T = ${nextT} (đúng khung thao tác)`);
      } else if (mode === 'early_move') {
        const nextT = toHM(nowSec + 150 * 60);
        onPatchOrder(ord.id, {
          scheduleTime: nextT,
          status: 'pending',
          statusLabel: 'Chờ phục vụ',
          movingAt: undefined,
          arrivedAt: undefined,
          startedAt: undefined,
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã tạo đơn mẫu giờ hẹn T = ${nextT} (chưa tới khung -2h)`);
      } else if (mode === 'rule1') {
        const nextT = toHM(nowSec - 8 * 60);
        onPatchOrder(ord.id, {
          scheduleTime: nextT,
          status: 'pending',
          statusLabel: 'Đã đến điểm hẹn',
          movingAt: toHMS(nowSec - 45 * 60),
          arrivedAt: toHMS(nowSec - 20 * 60),
          startedAt: undefined,
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã tạo đơn mẫu T = ${nextT} (trễ 8p · Rule 1)`);
      } else if (mode === 'rule2') {
        const nextT = toHM(nowSec - 20 * 60);
        onPatchOrder(ord.id, {
          scheduleTime: nextT,
          status: 'pending',
          statusLabel: 'Đã đến điểm hẹn',
          movingAt: toHMS(nowSec - 50 * 60),
          arrivedAt: toHMS(nowSec - 25 * 60),
          startedAt: undefined,
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã tạo đơn mẫu T = ${nextT} (trễ 20p · Rule 2)`);
      } else if (mode === 'rule3') {
        const nextT = toHM(nowSec - 35 * 60);
        onPatchOrder(ord.id, {
          scheduleTime: nextT,
          status: 'pending',
          statusLabel: 'Đã đến điểm hẹn',
          movingAt: toHMS(nowSec - 65 * 60),
          arrivedAt: toHMS(nowSec - 40 * 60),
          startedAt: undefined,
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã tạo đơn mẫu T = ${nextT} (trễ 35p · Rule 3 khóa)`);
      } else if (mode === 'ready_end') {
        const minRequiredSec = Math.ceil(durationMin * 0.75 * 60);
        const targetT = clampMinute(nowSec - minRequiredSec - 120);
        onPatchOrder(ord.id, {
          scheduleTime: toHM(targetT),
          status: 'active',
          statusLabel: 'Đang phục vụ',
          movingAt: toHMS(targetT - 30 * 60),
          arrivedAt: toHMS(targetT - 10 * 60),
          startedAt: toHMS(targetT),
          endedAt: undefined,
          isOperationLocked: false,
          ruleEvents: [],
        });
        onToast(`Đã đặt đơn mẫu đang phục vụ đủ ≥75% thời lượng`);
      }
    };

    const isPinLocked = lockRemainingSec > 0;
    const joinedPin = otpDigits.join('');

    const verifyPin = (code: string) => {
      if (pinLockedUntil && Date.now() < pinLockedUntil) {
        onToast(`Đang tạm khóa nhập mã. Vui lòng thử lại sau ${lockRemainingSec}s`);
        return;
      }
      if (code.length < 3) {
        const firstEmpty = otpDigits.findIndex((d) => !d);
        otpRefs.current[firstEmpty >= 0 ? firstEmpty : 0]?.focus();
        onToast('Vui lòng nhập đủ 3 số xác nhận từ khách hàng');
        return;
      }
      if (code !== ord.safetyPin) {
        const nextAttempts = pinAttempts + 1;
        setPinAttempts(nextAttempts);
        setOtpError(true);
        window.setTimeout(() => setOtpError(false), 500);
        setOtpDigits(['', '', '']);
        if (nextAttempts >= 5) {
          setPinLockedUntil(Date.now() + 60 * 1000);
          setLockRemainingSec(60);
          onToast('Nhập sai quá 5 lần. Tạm khóa 60 giây, hãy dùng Quét QR.');
        } else {
          window.setTimeout(() => otpRefs.current[0]?.focus(), 40);
          onToast(`Mã 3 số chưa khớp (còn ${5 - nextAttempts} lần thử)`);
        }
        return;
      }
      executeStartWithRules();
    };

    const handleDigitChange = (idx: number, raw: string) => {
      if (isPinLocked || ord.isOperationLocked) return;
      const digitsOnly = raw.replace(/\D/g, '');
      if (!digitsOnly) {
        const next = [...otpDigits];
        next[idx] = '';
        setOtpDigits(next);
        return;
      }
      if (digitsOnly.length > 1) {
        const chars = digitsOnly.slice(0, 3).split('');
        const next = ['', '', ''];
        chars.forEach((c, i) => {
          next[i] = c;
        });
        setOtpDigits(next);
        if (chars.length === 3) {
          otpRefs.current[2]?.blur();
          verifyPin(next.join(''));
        } else {
          otpRefs.current[chars.length]?.focus();
        }
        return;
      }
      const next = [...otpDigits];
      next[idx] = digitsOnly;
      setOtpDigits(next);
      if (idx < 2) {
        otpRefs.current[idx + 1]?.focus();
      } else {
        const complete = next.join('');
        if (complete.length === 3) {
          otpRefs.current[2]?.blur();
          verifyPin(complete);
        }
      }
    };

    const handleDigitKeyDown = (
      idx: number,
      e: React.KeyboardEvent<HTMLInputElement>
    ) => {
      if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
        const next = [...otpDigits];
        next[idx - 1] = '';
        setOtpDigits(next);
        otpRefs.current[idx - 1]?.focus();
      }
      if (e.key === 'Enter') {
        verifyPin(otpDigits.join(''));
      }
    };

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
          <div
            className={`p-4 rounded-2xl text-white space-y-2 ${
              ord.isOperationLocked
                ? 'bg-gradient-to-br from-[#FF2442] to-[#C81632]'
                : 'bg-gradient-to-br from-[#1bd7d2] to-[#16ada8]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-bold opacity-90">
                Trạng thái hiện tại
              </span>
              <span className="font-mono text-[11.5px] font-bold">
                #{ord.code}
              </span>
            </div>
            <p className="text-[18px] font-extrabold leading-snug">
              {ord.statusLabel}
            </p>
            <p className="text-[12px] opacity-95 tabular-nums">
              {ord.scheduleDate} · Giờ hẹn {formatSecToHM(milestones.tSec)} ({durationMin}p)
            </p>
            {ord.isOperationLocked && (
              <div className="pt-1 flex items-center justify-between gap-2 border-t border-white/25">
                <span className="text-[11px] font-semibold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  Đơn đang bị khóa thao tác do trễ &gt; 30&apos;
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('S18')}
                  className="px-2.5 py-1 rounded-lg bg-white text-[#FF2442] text-[11px] font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Liên hệ CSKH
                </button>
              </div>
            )}
          </div>

          {/* Read-only System Clock Bar (synced to real device/server time) */}
          <div className="p-3.5 rounded-2xl bg-white border border-[#eeeeee] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#EFFBFB] text-[#16ADA8] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-[#566E74] leading-tight">
                    Giờ hệ thống hiện tại
                  </p>
                  <p className="text-[15px] font-extrabold text-[#17252A] font-mono tabular-nums leading-tight mt-0.5">
                    {systemTimeStr}
                    <span className="ml-2 font-sans text-[11px] font-semibold text-[#748C92]">
                      · Giờ hẹn T={formatSecToHM(milestones.tSec)}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetDemoOrder}
                className="h-9 px-2.5 rounded-lg bg-[#f4f7f7] hover:bg-[#effbfb] text-[#566E74] hover:text-[#16ada8] text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                title="Đặt lại quy trình đơn"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset đơn</span>
              </button>
            </div>

            <div className="pt-2 border-t border-[#f2f4f4] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#748C92]">
                Đồng bộ tự động theo đồng hồ hệ thống (không thể chỉnh sửa)
              </span>
              <button
                type="button"
                onClick={() => setQaScenarioOpen((v) => !v)}
                className="text-[11px] font-bold text-[#5077AA] hover:text-[#16ADA8] cursor-pointer shrink-0 whitespace-nowrap"
              >
                {qaScenarioOpen ? 'Ẩn mẫu đơn' : 'Đổi giờ hẹn mẫu'}
              </button>
            </div>

            {qaScenarioOpen && (
              <div className="pt-1 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {[
                  { id: 'ready_all' as const, label: 'Đúng khung (T=Now+15p)' },
                  { id: 'early_move' as const, label: 'Quá sớm (<T-2h)' },
                  { id: 'rule1' as const, label: 'Trễ 8p (Rule 1)' },
                  { id: 'rule2' as const, label: 'Trễ 20p (Rule 2)' },
                  { id: 'rule3' as const, label: 'Trễ 35p (Rule 3)' },
                  { id: 'ready_end' as const, label: 'Đủ 75% End' },
                ].map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => applyOrderScenario(sc.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#f9f9f9] hover:bg-[#EFFBFB] border border-[#e6ebeb] hover:border-[#1bd7d2] text-[11px] font-bold text-[#17252A] shrink-0 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 4-Stage Sequential Journey Card (no stacked inline step buttons) */}
          {(() => {
            const currentStage: 'locked' | 'move' | 'arrive' | 'start' | 'end' | 'finished' =
              ord.isOperationLocked
                ? 'locked'
                : ord.status === 'pending' && !ord.movingAt
                  ? 'move'
                  : ord.status === 'pending' && !ord.arrivedAt
                    ? 'arrive'
                    : ord.status === 'pending'
                      ? 'start'
                      : ord.status === 'active'
                        ? 'end'
                        : 'finished';

            const steps = [
              {
                key: 'move',
                num: 1,
                label: 'Di chuyển',
                windowText: `${formatSecToHM(milestones.moveOpenSec)}–${formatSecToHM(milestones.moveCloseSec)}`,
                doneAt: ord.movingAt,
                active: currentStage === 'move',
              },
              {
                key: 'arrive',
                num: 2,
                label: 'Đã đến',
                windowText: `${formatSecToHM(milestones.arriveOpenSec)}–${formatSecToHM(milestones.arriveCloseSec)}`,
                doneAt: ord.arrivedAt,
                active: currentStage === 'arrive',
              },
              {
                key: 'start',
                num: 3,
                label: 'Bấm Start',
                windowText: `${formatSecToHM(milestones.startOpenSec)}–${formatSecToHM(milestones.startCloseSec)}`,
                doneAt: ord.startedAt,
                active: currentStage === 'start',
              },
              {
                key: 'end',
                num: 4,
                label: 'Bấm End',
                windowText: `≥${formatSecToHM(milestones.minEndSec)}`,
                doneAt: ord.endedAt,
                active: currentStage === 'end',
              },
            ];

            return (
              <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-4 shadow-[0_8px_20px_-14px_rgba(23,37,42,0.12)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-extrabold text-[#17252A] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#16ADA8] shrink-0" />
                    <span>Hành trình thực hiện đơn</span>
                  </p>
                  <span className="text-[11px] font-bold text-[#566E74] tabular-nums">
                    T = {formatSecToHM(milestones.tSec)} ({durationMin}p)
                  </span>
                </div>

                {/* 4-Step Sequential Progress Grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  {steps.map((st) => {
                    const isDone = Boolean(st.doneAt);
                    return (
                      <div
                        key={st.key}
                        className={`p-2 rounded-xl border text-center space-y-1 transition-colors ${
                          isDone
                            ? 'bg-[#F3FBF7] border-[#CBEFD9]'
                            : st.active
                              ? 'bg-[#EFFBFB] border-[#1bd7d2]'
                              : 'bg-[#f9f9f9] border-[#eeeeee]'
                        }`}
                      >
                        <div className="flex justify-center">
                          <span
                            className={`w-5 h-5 rounded-full text-[10.5px] font-extrabold flex items-center justify-center ${
                              isDone
                                ? 'bg-[#00B26A] text-white'
                                : st.active
                                  ? 'bg-[#1bd7d2] text-white'
                                  : 'bg-[#E2E8EA] text-[#748C92]'
                            }`}
                          >
                            {isDone ? '✓' : st.num}
                          </span>
                        </div>
                        <p
                          className={`text-[10.5px] font-extrabold leading-tight ${
                            isDone
                              ? 'text-[#008A52]'
                              : st.active
                                ? 'text-[#0F7D79]'
                                : 'text-[#748C92]'
                          }`}
                        >
                          {st.label}
                        </p>
                        <p className="font-mono text-[9.5px] font-bold text-[#566E74] tabular-nums leading-tight">
                          {st.doneAt ? st.doneAt.slice(0, 5) : st.windowText}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Stage 1 Detail: Chờ bắt đầu di chuyển */}
                {currentStage === 'move' && (
                  <div className="p-3.5 rounded-xl bg-[#f9f9f9] space-y-1.5">
                    <p className="text-[12.5px] font-extrabold text-[#17252A]">
                      Bước 1/4 · Chuẩn bị xuất phát
                    </p>
                    <p className="text-[11.5px] text-[#566E74] leading-relaxed">
                      Khung giờ hợp lệ: <strong className="text-[#17252A] tabular-nums">{formatSecToHM(milestones.moveOpenSec)} – {formatSecToHM(milestones.moveCloseSec)}</strong> (sớm tối đa 2 giờ, không muộn hơn giờ hẹn {formatSecToHM(milestones.tSec)}).
                    </p>
                    <p
                      className={`text-[11px] font-bold tabular-nums ${
                        moveEval.severity === 'ok'
                          ? 'text-[#00B26A]'
                          : moveEval.severity === 'warning'
                            ? 'text-[#B45309]'
                            : 'text-[#FF2442]'
                      }`}
                    >
                      {moveEval.outcome === 'ok'
                        ? `Mốc ${systemTimeStr}: Hợp lệ — Bấm nút cố định bên dưới để di chuyển`
                        : moveEval.outcome === 'early'
                          ? `Mốc ${systemTimeStr}: Cảnh báo — Chưa đến ${formatSecToHM(milestones.moveOpenSec)}`
                          : `Mốc ${systemTimeStr}: Bị chặn — Đã quá giờ hẹn ${formatSecToHM(milestones.tSec)}`}
                    </p>
                  </div>
                )}

                {/* Stage 2 Detail: Đang di chuyển -> chờ xác nhận đã đến */}
                {currentStage === 'arrive' && (
                  <div className="p-3.5 rounded-xl bg-[#EFFBFB] space-y-1.5">
                    <p className="text-[12.5px] font-extrabold text-[#0F7D79] flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5 shrink-0" />
                      <span>Bước 2/4 · Đang trên đường đến điểm hẹn</span>
                    </p>
                    <p className="text-[11.5px] text-[#3D5258] leading-relaxed">
                      Đã xuất phát lúc <strong className="tabular-nums">{ord.movingAt}</strong>. Khi tới địa chỉ khách, bấm nút cố định bên dưới trong khung <strong className="tabular-nums">{formatSecToHM(milestones.arriveOpenSec)} – {formatSecToHM(milestones.arriveCloseSec)}</strong>.
                    </p>
                    <p
                      className={`text-[11px] font-bold tabular-nums ${
                        arriveEval.severity === 'ok'
                          ? 'text-[#00B26A]'
                          : arriveEval.severity === 'warning'
                            ? 'text-[#B45309]'
                            : 'text-[#FF2442]'
                      }`}
                    >
                      {arriveEval.outcome === 'ok'
                        ? `Mốc ${systemTimeStr}: Hợp lệ — Sẵn sàng xác nhận đã đến`
                        : arriveEval.outcome === 'early'
                          ? `Mốc ${systemTimeStr}: Cảnh báo — Chưa đến ${formatSecToHM(milestones.arriveOpenSec)}`
                          : `Mốc ${systemTimeStr}: Bị chặn — Đã quá giờ hẹn ${formatSecToHM(milestones.tSec)}`}
                    </p>
                  </div>
                )}

                {/* Stage 3 Detail: Đã đến -> Nhập mã 3 số / QR để Bấm Start */}
                {currentStage === 'start' && (
                  <div className="space-y-3 pt-1">
                    <div className="px-3 py-2.5 rounded-xl bg-[#f9f9f9] text-[11px] space-y-1">
                      <p className="font-extrabold text-[#17252A]">
                        Bước 3/4 · Đã đến lúc {ord.arrivedAt} — Xác thực mã 3 số để Bấm Start
                      </p>
                      <p
                        className={`font-bold tabular-nums ${
                          startEval.severity === 'ok'
                            ? 'text-[#00B26A]'
                            : startEval.severity === 'warning'
                              ? 'text-[#B45309]'
                              : startEval.severity === 'violation'
                                ? 'text-[#EA580C]'
                                : 'text-[#FF2442]'
                        }`}
                      >
                        {startEval.outcome === 'ok' && `Mốc ${systemTimeStr}: Hợp lệ — Start bình thường (${formatSecToHM(milestones.startOpenSec)}–${formatSecToHM(milestones.tSec)})`}
                        {startEval.outcome === 'early' && `Mốc ${systemTimeStr}: Cảnh báo — Chưa đến cửa sổ Start (${formatSecToHM(milestones.startOpenSec)})`}
                        {startEval.outcome === 'rule1' && `Mốc ${systemTimeStr}: Rule 1 (Trễ <15') — Cho Start + Popup nhắc nhở`}
                        {startEval.outcome === 'rule2' && `Mốc ${systemTimeStr}: Rule 2 (Trễ 15'–30') — Cho Start + Popup vi phạm`}
                        {startEval.outcome === 'rule3_locked' && `Mốc ${systemTimeStr}: Rule 3 (Trễ >30') — BỊ CHẶN & Khóa thao tác`}
                      </p>
                      <p className="text-[#566E74] tabular-nums">
                        Demo PIN khách: <strong className="font-mono text-[#17252A]">{ord.safetyPin}</strong> · GPS khớp điểm hẹn
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11.5px] text-[#566E74] text-center">
                        Nhập 3 số trên màn hình khách hoặc quét QR rồi bấm nút Start cố định bên dưới
                      </p>
                      <motion.div
                        animate={otpError ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
                        transition={{ duration: 0.32 }}
                        className="grid grid-cols-3 gap-3 max-w-[210px] mx-auto"
                      >
                        {[0, 1, 2].map((idx) => (
                          <input
                            key={idx}
                            ref={(el) => {
                              otpRefs.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={3}
                            disabled={isPinLocked || ord.isOperationLocked}
                            value={otpDigits[idx]}
                            onChange={(e) => handleDigitChange(idx, e.target.value)}
                            onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                            aria-label={`Số thứ ${idx + 1} của mã 3 số`}
                            className={`h-13 w-full rounded-xl text-center font-mono text-[22px] font-extrabold tabular-nums outline-none transition-all ${
                              isPinLocked || ord.isOperationLocked
                                ? 'bg-[#f4f6f6] border border-[#e2e7e8] text-[#9EB0B4] cursor-not-allowed'
                                : otpError
                                  ? 'bg-[#FFF5F6] border-[1.5px] border-[#FF2442] text-[#FF2442]'
                                  : otpDigits[idx]
                                    ? 'bg-[#EFFBFB] border-[1.5px] border-[#1bd7d2] text-[#17252A]'
                                    : 'bg-[#f9f9f9] border border-[#DDE7E9] text-[#17252A] focus:border-[#1bd7d2] focus:bg-white'
                            }`}
                          />
                        ))}
                      </motion.div>

                      {isPinLocked && (
                        <p className="text-[11.5px] text-[#FF2442] font-semibold text-center tabular-nums">
                          Tạm khóa nhập mã ({lockRemainingSec}s) · Hãy dùng Quét QR hoặc gửi yêu cầu qua app
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setQrScannerOpen(true)}
                        className="h-10 px-3 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb] text-[11.5px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <QrCode className="w-4 h-4 shrink-0" />
                        <span>Quét QR khách</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!clientConfirmSent) {
                            setClientConfirmSent(true);
                            onToast('Đã gửi yêu cầu xác nhận đến ứng dụng của khách');
                          } else {
                            executeStartWithRules();
                          }
                        }}
                        className="h-10 px-3 rounded-xl bg-[#f4f7f7] hover:bg-[#effbfb] text-[#3D5258] text-[11.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>{clientConfirmSent ? 'Khách đã xác nhận' : 'Gửi xác nhận app'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Stage 4 Detail: Đang thực hiện -> Quy tắc 75% & Hạn chót End */}
                {currentStage === 'end' && (
                  <div className="p-3.5 rounded-xl bg-[#EFFBFB] border border-[#16ADA8]/40 space-y-1.5">
                    <p className="text-[12.5px] font-extrabold text-[#0F7D79]">
                      Bước 4/4 · Đang thực hiện dịch vụ (Start: {ord.startedAt ?? formatSecToHMS(milestones.tSec)})
                    </p>
                    <div className="text-[11px] text-[#3D5258] space-y-0.5 tabular-nums">
                      <p>
                        Mốc tính 75%: <strong>{formatSecToHM(milestones.anchorStartSec)}</strong> (min(Start, T)) → Được End từ <strong>{formatSecToHM(milestones.minEndSec)}</strong>
                      </p>
                      <p>
                        Kết thúc dự kiến: {formatSecToHM(milestones.scheduledEndSec)} · Hạn chót End: <strong>{formatSecToHM(milestones.hardEndCutoffSec)}</strong> (+30p)
                      </p>
                    </div>
                    <p
                      className={`text-[11px] font-bold tabular-nums ${
                        endEval.allowed
                          ? 'text-[#00B26A]'
                          : endEval.severity === 'warning'
                            ? 'text-[#B45309]'
                            : 'text-[#FF2442]'
                      }`}
                    >
                      {endEval.outcome === 'ok' && `Mốc ${systemTimeStr}: Đạt ≥75% — Bấm nút cố định bên dưới để End`}
                      {endEval.outcome === 'early' && `Mốc ${systemTimeStr}: Cảnh báo — Chưa đủ 75% (cần ≥ ${formatSecToHM(milestones.minEndSec)})`}
                      {endEval.outcome === 'blocked_cutoff' && `Mốc ${systemTimeStr}: Bị chặn — Quá hạn chót ${formatSecToHM(milestones.hardEndCutoffSec)}`}
                    </p>
                  </div>
                )}

                {/* Finished State */}
                {currentStage === 'finished' && (
                  <div className="p-3.5 rounded-xl bg-[#F3FBF7] border border-[#CBEFD9] space-y-1">
                    <p className="text-[12.5px] font-extrabold text-[#008A52]">
                      Đơn hàng đã hoàn tất hành trình
                    </p>
                    <p className="text-[11px] text-[#3D5258] tabular-nums">
                      Di chuyển: {ord.movingAt ?? '—'} · Đã đến: {ord.arrivedAt ?? '—'} · Start: {ord.startedAt ?? '—'} · End: {ord.endedAt ?? '—'}
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Trạng thái / Lịch sử đơn & Cảnh báo Admin Rules */}
          <div className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-extrabold text-[#17252A] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#16ADA8]" />
                <span>Lịch sử thao tác &amp; Admin Rules</span>
              </p>
              <span className="text-[11px] font-bold text-[#748C92] tabular-nums">
                {(ord.ruleEvents ?? []).length} sự kiện
              </span>
            </div>

            {(!ord.ruleEvents || ord.ruleEvents.length === 0) ? (
              <p className="text-[11.5px] text-[#748C92] leading-relaxed">
                Chưa có sự kiện hay cảnh báo nào được ghi nhận. Bấm nút hành động cố định bên dưới để đi qua từng bước và xem log ghi nhận rule.
              </p>
            ) : (
              <div className="space-y-2">
                {ord.ruleEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-xl border text-[11.5px] space-y-1 ${
                      ev.severity === 'ok'
                        ? 'bg-[#F3FBF7] border-[#CBEFD9]'
                        : ev.severity === 'warning'
                          ? 'bg-[#FFFBEB] border-[#FDE68A]'
                          : 'bg-[#FFF5F6] border-[#FECDD3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-extrabold ${
                          ev.severity === 'ok'
                            ? 'text-[#008A52]'
                            : ev.severity === 'warning'
                              ? 'text-[#B45309]'
                              : 'text-[#D91B36]'
                        }`}
                      >
                        {ev.title}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-[#566E74] tabular-nums">
                        {ev.timeLabel}
                      </span>
                    </div>
                    <p className="text-[#3D5258] leading-snug">{ev.detail}</p>
                    {ev.adminRuleNote && (
                      <p className="text-[10.5px] font-semibold text-[#566E74] pt-1 border-t border-black/5">
                        {ev.adminRuleNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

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

        {/* Single Fixed Bottom Action Button (transitions step-by-step per stage) */}
        {(() => {
          let label = '';
          let subNote = '';
          let toneClass = 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white';
          let handleClick = () => {};

          if (ord.isOperationLocked) {
            label = 'Đơn bị khóa · Liên hệ CSKH';
            subNote = "Trễ quá 30' so với giờ bắt đầu — cần CSKH hỗ trợ mở khóa";
            toneClass = 'bg-[#FF2442] hover:bg-[#E01C38] text-white';
            handleClick = () => onNavigate('S18');
          } else if (ord.status === 'pending' && !ord.movingAt) {
            label = 'Bắt đầu di chuyển';
            subNote = `Bước 1/4 · Cửa sổ ${formatSecToHM(milestones.moveOpenSec)}–${formatSecToHM(milestones.moveCloseSec)}`;
            toneClass = moveEval.allowed
              ? 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white'
              : moveEval.severity === 'warning'
                ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                : 'bg-[#FF2442] hover:bg-[#E01C38] text-white';
            handleClick = handlePressMove;
          } else if (ord.status === 'pending' && !ord.arrivedAt) {
            label = 'Xác nhận đã đến';
            subNote = `Bước 2/4 · Cửa sổ ${formatSecToHM(milestones.arriveOpenSec)}–${formatSecToHM(milestones.arriveCloseSec)}`;
            toneClass = arriveEval.allowed
              ? 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white'
              : arriveEval.severity === 'warning'
                ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                : 'bg-[#FF2442] hover:bg-[#E01C38] text-white';
            handleClick = handlePressArrive;
          } else if (ord.status === 'pending') {
            label = 'Bấm Start · Bắt đầu phục vụ';
            subNote = `Bước 3/4 · Cửa sổ ${formatSecToHM(milestones.startOpenSec)}–${formatSecToHM(milestones.startCloseSec)} (cần mã 3 số)`;
            toneClass =
              startEval.outcome === 'rule3_locked'
                ? 'bg-[#FF2442] hover:bg-[#E01C38] text-white'
                : startEval.outcome === 'early'
                  ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                  : 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white';
            handleClick = () => {
              if (startEval.outcome === 'early' || startEval.outcome === 'rule3_locked') {
                executeStartWithRules();
                return;
              }
              verifyPin(joinedPin);
            };
          } else if (ord.status === 'active') {
            label = 'Bấm End · Hoàn tất dịch vụ';
            subNote = `Bước 4/4 · Đủ 75% từ ${formatSecToHM(milestones.minEndSec)} · Chót ${formatSecToHM(milestones.hardEndCutoffSec)}`;
            toneClass = endEval.allowed
              ? 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white'
              : endEval.severity === 'warning'
                ? 'bg-[#F59E0B] hover:bg-[#D97706] text-white'
                : 'bg-[#FF2442] hover:bg-[#E01C38] text-white';
            handleClick = handlePressEnd;
          } else {
            return null;
          }

          return (
            <div className="shrink-0 bg-white border-t border-[#eeeeee] px-4 pt-2.5 pb-4 space-y-1.5 shadow-[0_-8px_20px_-14px_rgba(23,37,42,0.12)]">
              <p className="text-[11px] font-semibold text-[#566E74] text-center tabular-nums truncate">
                {subNote}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={handleClick}
                className={`w-full h-12 rounded-[20px] text-[14px] font-extrabold flex items-center justify-center cursor-pointer transition-colors whitespace-nowrap ${toneClass}`}
              >
                {label}
              </motion.button>
            </div>
          );
        })()}

        {/* Popup Rule Cảnh báo / Vi phạm / Khóa thao tác cho KTV */}
        <AnimatePresence>
          {rulePopup && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-[#17252A]/60 backdrop-blur-[2px] flex items-center justify-center p-5"
              onClick={() => setRulePopup(null)}
            >
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.92, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full rounded-3xl bg-white p-5 space-y-4 shadow-2xl"
              >
                <div className="flex flex-col items-center text-center space-y-2.5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      rulePopup.evalResult.severity === 'warning'
                        ? 'bg-[#FFF4E5] text-[#D97706]'
                        : 'bg-[#FFE8EC] text-[#FF2442]'
                    }`}
                  >
                    {rulePopup.evalResult.outcome === 'rule3_locked' ? (
                      <Lock className="w-6 h-6" />
                    ) : rulePopup.evalResult.severity === 'warning' ? (
                      <AlertTriangle className="w-6 h-6" />
                    ) : (
                      <ShieldAlert className="w-6 h-6" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-[15px] font-extrabold text-[#17252A]">
                      {rulePopup.evalResult.title}
                    </p>
                    <p className="font-mono text-[11.5px] font-bold text-[#748C92] tabular-nums">
                      Thời điểm thao tác: {rulePopup.timeLabel}
                    </p>
                  </div>
                  <p className="text-[12.5px] text-[#3D5258] leading-relaxed">
                    {rulePopup.evalResult.message}
                  </p>
                </div>

                <div className="space-y-2">
                  {(rulePopup.evalResult.severity === 'blocked' ||
                    rulePopup.evalResult.outcome === 'rule3_locked') && (
                    <button
                      type="button"
                      onClick={() => {
                        setRulePopup(null);
                        onNavigate('S18');
                      }}
                      className="w-full h-11 rounded-[20px] bg-[#FF2442] hover:bg-[#E01C38] text-white text-[13px] font-extrabold cursor-pointer"
                    >
                      Liên hệ trung tâm CSKH
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setRulePopup(null)}
                    className={`w-full h-11 rounded-[20px] text-[13px] font-extrabold cursor-pointer ${
                      rulePopup.evalResult.severity === 'blocked' ||
                      rulePopup.evalResult.outcome === 'rule3_locked'
                        ? 'bg-white border-[1.5px] border-[#DDE7E9] text-[#566E74] hover:bg-[#f9f9f9]'
                        : 'bg-[#1bd7d2] hover:bg-[#16ada8] text-white'
                    }`}
                  >
                    Đã hiểu
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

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
                      const timeLabel = formatSecToHMS(nowSec);
                      recordRuleEvent('end', endEval, timeLabel, {
                        endedAt: timeLabel,
                      });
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
        {/* In-app QR Scanner Overlay for S02 */}
        <AnimatePresence>
          {qrScannerOpen && ord.status === 'pending' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-[#101C1F]/95 text-white flex flex-col justify-between p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[15px] font-extrabold">Quét mã QR Check-in</p>
                  <p className="text-[11.5px] text-white/70">
                    Đơn #{ord.code} · {ord.serviceName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setQrScannerOpen(false)}
                  aria-label="Đóng trình quét QR"
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col items-center space-y-5">
                <div className="relative w-56 h-56 rounded-3xl bg-white/5 border border-white/15 flex items-center justify-center overflow-hidden">
                  <span className="absolute top-3 left-3 w-7 h-7 border-t-[3px] border-l-[3px] border-[#1bd7d2] rounded-tl-xl" />
                  <span className="absolute top-3 right-3 w-7 h-7 border-t-[3px] border-r-[3px] border-[#1bd7d2] rounded-tr-xl" />
                  <span className="absolute bottom-3 left-3 w-7 h-7 border-b-[3px] border-l-[3px] border-[#1bd7d2] rounded-bl-xl" />
                  <span className="absolute bottom-3 right-3 w-7 h-7 border-b-[3px] border-r-[3px] border-[#1bd7d2] rounded-br-xl" />
                  <QrCode className="w-24 h-24 text-white/35" />
                  <motion.div
                    animate={{ y: [-76, 76, -76] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute left-5 right-5 h-0.5 bg-[#1bd7d2] shadow-[0_0_12px_#1bd7d2]"
                  />
                </div>
                <p className="text-[12.5px] text-white/80 text-center max-w-[260px] leading-relaxed">
                  Đưa camera vào mã QR trên màn hình Chi tiết lịch hẹn của khách hàng để xác thực tự động.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={executeStartWithRules}
                  className="w-full h-12 rounded-[20px] bg-[#1bd7d2] hover:bg-[#16ada8] text-white text-[13.5px] font-extrabold cursor-pointer transition-colors"
                >
                  Xác nhận quét QR thành công
                </button>
                <button
                  type="button"
                  onClick={() => setQrScannerOpen(false)}
                  className="w-full h-11 rounded-[20px] bg-white/10 hover:bg-white/15 text-white text-[12.5px] font-bold cursor-pointer transition-colors"
                >
                  Quay lại nhập 3 số
                </button>
              </div>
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
          'Chị cho em xin mã 3 số nhé',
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
