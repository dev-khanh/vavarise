import { OrderItem } from '../types/app';

export interface OrderMilestones {
  tSec: number;
  durationMinutes: number;
  durationSec: number;
  moveOpenSec: number;
  moveCloseSec: number;
  arriveOpenSec: number;
  arriveCloseSec: number;
  startOpenSec: number;
  startCloseSec: number;
  scheduledEndSec: number;
  hardEndCutoffSec: number;
  min75DurationSec: number;
  anchorStartSec: number;
  minEndSec: number;
}

export interface TimelineActionEval {
  allowed: boolean;
  outcome:
    | 'ok'
    | 'early'
    | 'blocked_past_t'
    | 'rule1'
    | 'rule2'
    | 'rule3_locked'
    | 'not_started'
    | 'blocked_cutoff';
  severity: 'ok' | 'warning' | 'violation' | 'blocked';
  title: string;
  message: string;
  adminRuleNote?: string;
}

export function parseTimeToSec(timeStr: string): number {
  const clean = timeStr.trim();
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) {
    return 16 * 3600;
  }
  const h = Math.max(0, Math.min(23, parts[0] ?? 0));
  const m = Math.max(0, Math.min(59, parts[1] ?? 0));
  const s = Math.max(0, Math.min(59, parts[2] ?? 0));
  return h * 3600 + m * 60 + s;
}

export function formatSecToHMS(totalSec: number): string {
  const clamped = ((Math.round(totalSec) % 86400) + 86400) % 86400;
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatSecToHM(totalSec: number): string {
  const clamped = ((Math.round(totalSec) % 86400) + 86400) % 86400;
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getOrderDurationMinutes(ord: OrderItem): number {
  if (typeof ord.durationMinutes === 'number' && ord.durationMinutes > 0) {
    return ord.durationMinutes;
  }
  const match = ord.serviceName.match(/(\d+)\s*p\b/i);
  if (match) {
    const parsed = Number(match[1]);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return 120;
}

export function computeOrderMilestones(
  scheduleTime: string,
  durationMinutes: number,
  startedAt?: string
): OrderMilestones {
  const tSec = parseTimeToSec(scheduleTime);
  const durationSec = durationMinutes * 60;
  const min75DurationSec = Math.round(durationSec * 0.75);
  const anchorStartSec = startedAt ? Math.min(parseTimeToSec(startedAt), tSec) : tSec;

  return {
    tSec,
    durationMinutes,
    durationSec,
    moveOpenSec: tSec - 2 * 3600,
    moveCloseSec: tSec,
    arriveOpenSec: tSec - 3600,
    arriveCloseSec: tSec,
    startOpenSec: tSec - 30 * 60,
    startCloseSec: tSec + 30 * 60,
    scheduledEndSec: tSec + durationSec,
    hardEndCutoffSec: tSec + durationSec + 30 * 60,
    min75DurationSec,
    anchorStartSec,
    minEndSec: anchorStartSec + min75DurationSec,
  };
}

export function evaluateMoveAction(
  nowSec: number,
  m: OrderMilestones
): TimelineActionEval {
  if (nowSec < m.moveOpenSec) {
    return {
      allowed: false,
      outcome: 'early',
      severity: 'warning',
      title: 'CẢNH BÁO — CHƯA ĐẾN GIỜ',
      message: `Chưa đến khung giờ di chuyển. Bạn chỉ có thể bấm "Bắt đầu di chuyển" trong cửa sổ ${formatSecToHM(m.moveOpenSec)} – ${formatSecToHM(m.moveCloseSec)} (tối đa sớm 2 giờ trước giờ hẹn).`,
    };
  }
  if (nowSec > m.moveCloseSec) {
    return {
      allowed: false,
      outcome: 'blocked_past_t',
      severity: 'blocked',
      title: 'BỊ CHẶN — ĐÃ QUÁ GIỜ HẸN',
      message: `Đã quá giờ hệ thống (${formatSecToHM(m.tSec)}). Thao tác "Bắt đầu di chuyển" bị chặn và hệ thống đã ghi nhận cảnh báo Admin Rules. Vui lòng liên hệ CSKH nếu cần hỗ trợ.`,
      adminRuleNote: `Admin Rules: Bấm di chuyển lúc ${formatSecToHMS(nowSec)} (quá giờ hẹn ${formatSecToHM(m.tSec)}) — Bị chặn, chờ quy định chi tiết.`,
    };
  }
  return {
    allowed: true,
    outcome: 'ok',
    severity: 'ok',
    title: 'Bắt đầu di chuyển thành công',
    message: `Đã ghi nhận di chuyển lúc ${formatSecToHMS(nowSec)} (trong cửa sổ ${formatSecToHM(m.moveOpenSec)}–${formatSecToHM(m.moveCloseSec)}).`,
  };
}

export function evaluateArriveAction(
  nowSec: number,
  m: OrderMilestones
): TimelineActionEval {
  if (nowSec < m.arriveOpenSec) {
    return {
      allowed: false,
      outcome: 'early',
      severity: 'warning',
      title: 'CẢNH BÁO — CHƯA ĐẾN GIỜ',
      message: `Chưa đến khung giờ xác nhận có mặt. Bạn chỉ có thể bấm "Xác nhận đã đến" trong cửa sổ ${formatSecToHM(m.arriveOpenSec)} – ${formatSecToHM(m.arriveCloseSec)} (tối đa sớm 1 giờ trước giờ hẹn).`,
    };
  }
  if (nowSec > m.arriveCloseSec) {
    return {
      allowed: false,
      outcome: 'blocked_past_t',
      severity: 'blocked',
      title: 'BỊ CHẶN — ĐÃ QUÁ GIỜ HẸN',
      message: `Đã quá giờ hệ thống (${formatSecToHM(m.tSec)}). Thao tác "Xác nhận đã đến" bị chặn và hệ thống đã ghi nhận cảnh báo Admin Rules. Vui lòng liên hệ CSKH nếu cần hỗ trợ.`,
      adminRuleNote: `Admin Rules: Xác nhận đã đến lúc ${formatSecToHMS(nowSec)} (quá giờ hẹn ${formatSecToHM(m.tSec)}) — Bị chặn, chờ quy định chi tiết.`,
    };
  }
  return {
    allowed: true,
    outcome: 'ok',
    severity: 'ok',
    title: 'Xác nhận đã đến thành công',
    message: `Đã ghi nhận KTV có mặt lúc ${formatSecToHMS(nowSec)} (trong cửa sổ ${formatSecToHM(m.arriveOpenSec)}–${formatSecToHM(m.arriveCloseSec)}).`,
  };
}

export function evaluateStartAction(
  nowSec: number,
  m: OrderMilestones
): TimelineActionEval {
  if (nowSec < m.startOpenSec) {
    return {
      allowed: false,
      outcome: 'early',
      severity: 'warning',
      title: 'CẢNH BÁO — CHƯA ĐẾN GIỜ',
      message: `Ngoài cửa sổ Start (${formatSecToHM(m.startOpenSec)} – ${formatSecToHM(m.startCloseSec)}). Bạn chỉ được bấm Start từ ${formatSecToHM(m.startOpenSec)} (trước giờ hẹn 30 phút).`,
    };
  }

  const lateSec = nowSec - m.tSec;

  if (lateSec <= 0) {
    return {
      allowed: true,
      outcome: 'ok',
      severity: 'ok',
      title: 'Bắt đầu phục vụ thành công',
      message: `Start đúng giờ lúc ${formatSecToHMS(nowSec)}. Hạn End tối thiểu (75%) là ${formatSecToHMS(Math.min(nowSec, m.tSec) + m.min75DurationSec)}.`,
    };
  }

  if (lateSec < 15 * 60) {
    return {
      allowed: true,
      outcome: 'rule1',
      severity: 'warning',
      title: 'Nhắc nhở bắt đầu trễ (Rule 1)',
      message:
        'Hệ thống cảnh báo nhắc nhở bạn đã bắt đầu phục vụ trễ hơn so với giờ bắt đầu. Vui lòng xem tại trung tâm vi phạm của KTV',
      adminRuleNote: `Rule 1 (Trễ <15'): Bấm Start lúc ${formatSecToHMS(nowSec)} (trễ ${Math.floor(lateSec / 60)}p${lateSec % 60 > 0 ? ` ${lateSec % 60}s` : ''}) · Chờ xác nhận rule cảnh báo.`,
    };
  }

  if (lateSec <= 30 * 60) {
    return {
      allowed: true,
      outcome: 'rule2',
      severity: 'violation',
      title: "Ghi nhận vi phạm trễ ≥ 15' (Rule 2)",
      message:
        "Hệ thống ghi nhận bạn đã bắt đầu phục vụ trễ hơn 15' so với giờ bắt đầu. Vui lòng xem tại trung tâm vi phạm của KTV",
      adminRuleNote: `Rule 2 (Vi phạm 15'–30'): Bấm Start lúc ${formatSecToHMS(nowSec)} (trễ ${Math.floor(lateSec / 60)}p${lateSec % 60 > 0 ? ` ${lateSec % 60}s` : ''}) · Rule chờ duyệt.`,
    };
  }

  return {
    allowed: false,
    outcome: 'rule3_locked',
    severity: 'blocked',
    title: "Khóa thao tác do trễ > 30' (Rule 3)",
    message:
      "Hệ thống ghi nhận bạn đã bắt đầu phục vụ trễ hơn 30' so với giờ bắt đầu. Thao tác đơn sẽ bị khóa vui lòng liên hệ với trung tâm CSKH để được hỗ trợ giải quyết, vui lòng xem tại trung tâm vi phạm của KTV",
    adminRuleNote: `Rule 3 (Trễ >30' - Khóa): Bấm Start lúc ${formatSecToHMS(nowSec)} ngoài cửa sổ ${formatSecToHM(m.startCloseSec)} · Khóa thao tác đơn.`,
  };
}

export function evaluateEndAction(
  nowSec: number,
  m: OrderMilestones,
  hasStarted: boolean
): TimelineActionEval {
  if (!hasStarted) {
    return {
      allowed: false,
      outcome: 'not_started',
      severity: 'blocked',
      title: 'BỊ CHẶN — CHƯA BẮT ĐẦU DỊCH VỤ',
      message: `Đơn hàng chưa bấm Start thành công nên không thể bấm End.`,
    };
  }

  if (nowSec < m.minEndSec) {
    const min75Min = Math.round(m.min75DurationSec / 60);
    return {
      allowed: false,
      outcome: 'early',
      severity: 'warning',
      title: 'CẢNH BÁO — CHƯA ĐẾN GIỜ END',
      message: `Chưa đủ tối thiểu 75% thời lượng (${min75Min} phút tính từ mốc ${formatSecToHMS(m.anchorStartSec)}). Hạn End sớm nhất là ${formatSecToHMS(m.minEndSec)}.`,
    };
  }

  if (nowSec > m.hardEndCutoffSec) {
    return {
      allowed: false,
      outcome: 'blocked_cutoff',
      severity: 'blocked',
      title: 'BỊ CHẶN — QUÁ HẠN CHÓT END',
      message: `Đã quá hạn chót End (${formatSecToHMS(m.hardEndCutoffSec)}, tức giờ kết thúc dự kiến + 30 phút). Thao tác End bị chặn, vui lòng liên hệ CSKH để hỗ trợ.`,
      adminRuleNote: `Bị chặn End lúc ${formatSecToHMS(nowSec)} do quá hạn chót ${formatSecToHMS(m.hardEndCutoffSec)}.`,
    };
  }

  return {
    allowed: true,
    outcome: 'ok',
    severity: 'ok',
    title: 'Đủ điều kiện hoàn tất đơn',
    message: `Đã đạt ≥ 75% thời lượng và trong hạn chót ${formatSecToHM(m.hardEndCutoffSec)}.`,
  };
}
