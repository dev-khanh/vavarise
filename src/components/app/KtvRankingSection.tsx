import React, { useMemo, useState } from 'react';
import { LocationFill as MapPin } from './VavaArt';
import { motion } from 'motion/react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Hand,
  Eye,
  Palette,
  Flower2,
  Crown,
  Flame,
  Heart,
  Search,
  Sprout,
  Star,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { TECHNICIANS } from '../../data/appMockData';
import { CategoryKey, Technician } from '../../types/app';
import { VerifiedBadge } from './VavaArt';

export type RankingTabKey = 'all' | 'new' | 'hot' | 'favorite' | 'nearby';

interface KtvRankingSectionProps {
  onViewProfile?: (techId: string) => void;
  onBookTech: (tech: Technician) => void;
  showSearch?: boolean;
  maxItems?: number;
}

const RANK_TABS: Array<{
  key: RankingTabKey;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  iconColor?: string;
}> = [
  { key: 'all', label: 'Tất cả' },
  { key: 'new', label: 'KTV mới', icon: Sprout, iconColor: 'text-[#16ADA8]' },
  { key: 'hot', label: 'KTV hot', icon: Flame, iconColor: 'text-[#ff2442]' },
  {
    key: 'favorite',
    label: 'KTV ưa chuộng',
    icon: Star,
    iconColor: 'text-[#FFB300]',
  },
  { key: 'nearby', label: 'Gần bạn', icon: MapPin, iconColor: 'text-[#16ADA8]' },
];

const QUICK_CATEGORIES: Array<{
  key: CategoryKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'nails', label: 'Nails', icon: Hand },
  { key: 'eyelash', label: 'Nối mi', icon: Eye },
  { key: 'makeup', label: 'Makeup', icon: Palette },
  { key: 'spa', label: 'Spa', icon: Flower2 },
];

const formatEtaRange = (distanceKm: number): string => {
  if (distanceKm <= 1.2) return '5 – 10 phút';
  if (distanceKm <= 1.6) return '8 – 12 phút';
  if (distanceKm <= 2.0) return '10 – 15 phút';
  return '15 – 20 phút';
};

export const KtvRankingSection: React.FC<KtvRankingSectionProps> = ({
  onViewProfile,
  onBookTech,
  showSearch = false,
  maxItems,
}) => {
  const [rankTab, setRankTab] = useState<RankingTabKey>('all');
  const [catFilter, setCatFilter] = useState<CategoryKey | 'all'>('all');
  const [query, setQuery] = useState('');

  const rankedList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = TECHNICIANS.filter((t) => {
      if (catFilter !== 'all' && t.specialty !== catFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.specialtyLabel.toLowerCase().includes(q) ||
        t.skills.some((s) => s.toLowerCase().includes(q))
      );
    });

    const sorted = [...base].sort((a, b) => {
      if (rankTab === 'nearby') return a.distanceKm - b.distanceKm;
      if (rankTab === 'favorite') return b.likes - a.likes;
      if (rankTab === 'hot') return b.completedOrders - a.completedOrders;
      if (rankTab === 'new') return a.completedOrders - b.completedOrders;
      // 'all': balanced top ranking (rating + completedOrders)
      return b.rating * 100 + b.completedOrders - (a.rating * 100 + a.completedOrders);
    });

    return typeof maxItems === 'number' ? sorted.slice(0, maxItems) : sorted;
  }, [rankTab, catFilter, query, maxItems]);

  return (
    <div className="space-y-3">
      {showSearch && (
        <div className="h-10 px-3 rounded-2xl bg-white border border-[#eeeeee] focus-within:border-[#16ADA8] flex items-center gap-2 shadow-2xs">
          <Search className="w-4 h-4 text-[#16ADA8] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm KTV hoặc dịch vụ"
            className="w-full bg-transparent outline-none text-[12.5px] text-[#17252A] placeholder:text-[#7A9095]"
          />
        </div>
      )}

      {/* Row 1: Filter Tabs (Tất cả / KTV mới / KTV hot / KTV ưa chuộng / Gần bạn) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 pb-0.5">
        {RANK_TABS.map((tab) => {
          const active = rankTab === tab.key;
          const IconComp = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRankTab(tab.key)}
              className={`inline-flex items-center gap-1 relative px-3 py-2 rounded-xl text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active
                  ? 'bg-[#1bd7d2] text-white shadow-[0_6px_14px_-6px_rgba(34,213,202,0.65)]'
                  : 'bg-white border border-[#1bd7d2]/70 text-[#16ada8] hover:bg-[#effbfb]'
              }`}
            >
              {IconComp && (
                <IconComp
                  className={`w-3.5 h-3.5 shrink-0 ${
                    active ? 'text-white' : tab.iconColor ?? 'text-[#1bd7d2]'
                  }`}
                />
              )}
              <span>{tab.label}</span>
              {tab.key === 'new' && (
                <span className="absolute -top-2 -right-1 px-1.5 h-4 rounded-full bg-[#ff2442] text-white text-[9px] font-extrabold leading-4 tabular-nums">
                  -70K
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Row 2: Category Quick Chips (Nails / Nối mi / Makeup / Spa) */}
      <div className="grid grid-cols-4 gap-2">
        {QUICK_CATEGORIES.map((c) => {
          const active = catFilter === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setCatFilter((prev) => (prev === c.key ? 'all' : c.key))}
              className={`px-1 py-2 rounded-xl border flex items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-all ${
                active
                  ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white shadow-2xs'
                  : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:border-[#1bd7d2] hover:bg-[#effbfb]'
              }`}
            >
              <c.icon className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Rich Portrait Ranking Cards */}
      {rankedList.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white border border-[#eeeeee] text-center space-y-1">
          <p className="text-[13px] font-bold text-[#17252A]">
            Chưa có KTV phù hợp bộ lọc
          </p>
          <p className="text-[11.5px] text-[#566E74]">
            Thử bấm lại danh mục hoặc chọn tab Tất cả nhé.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rankedList.map((tech, idx) => {
            const etaText = formatEtaRange(tech.distanceKm);
            const slotTime = tech.earliestSlot.split(' ').pop();
            const slotDay = tech.earliestSlot.replace(` ${slotTime}`, '');
            const slotD = new Date();
            if (slotDay !== 'Hôm nay') slotD.setDate(slotD.getDate() + 1);
            const slotDate = `${String(slotD.getDate()).padStart(2, '0')}/${String(slotD.getMonth() + 1).padStart(2, '0')}`;

            let cornerLabel = `Top #${idx + 1}`;
            let cornerClass =
              idx === 0 ? 'bg-[#ff2442]' : idx === 1 ? 'bg-[#FFB300]' : idx === 2 ? 'bg-[#5077AA]' : 'bg-[#16ADA8]';
            let CornerIcon: React.ComponentType<{ className?: string }> | null =
              idx === 0 ? Crown : null;

            if (rankTab === 'new') {
              cornerLabel = idx === 2 ? 'Đề xuất' : idx === 1 ? 'KTV mới' : 'Mới gia nhập';
              cornerClass = idx === 2 ? 'bg-[#ff2442]' : 'bg-[#16ADA8]';
              CornerIcon = idx === 2 ? ThumbsUp : Sprout;
            } else if (rankTab === 'hot') {
              cornerLabel = idx === 2 ? 'Hot' : 'KTV Hot';
              cornerClass = 'bg-[#ff2442]';
              CornerIcon = Flame;
            } else if (rankTab === 'favorite') {
              cornerLabel = idx % 2 === 0 ? 'Khách yêu thích' : 'Ưa chuộng';
              cornerClass = idx === 0 ? 'bg-[#E14B6A]' : 'bg-[#ff2442]';
              CornerIcon = idx === 0 ? Heart : Crown;
            } else if (rankTab === 'nearby') {
              cornerLabel =
                idx === 0 || idx === 3
                  ? 'Gần bạn'
                  : idx === 1
                    ? 'Đến nhanh'
                    : 'Trong khu vực';
              cornerClass = idx === 0 || idx === 3 ? 'bg-[#ff2442]' : 'bg-[#16ADA8]';
              CornerIcon = idx === 1 ? Zap : MapPin;
            }

            const rightSubPill =
              idx === 0
                ? rankTab === 'nearby'
                  ? { label: 'Ưu tiên', cls: 'border-[#FFC8A8] bg-[#fff1f3] text-[#D9530A]' }
                  : rankTab === 'hot'
                    ? { label: 'Hot', cls: 'border-[#FFC8A8] bg-[#fff1f3] text-[#D9530A]' }
                    : rankTab === 'favorite'
                      ? { label: 'Ưa chuộng', cls: 'border-[#FFC8A8] bg-[#fff1f3] text-[#D9530A]' }
                      : { label: 'Đề xuất', cls: 'border-[#FFC8A8] bg-[#fff1f3] text-[#D9530A]' }
                : null;

            return (
              <motion.article
                key={tech.id}
                role="button"
                tabIndex={0}
                onClick={() => onViewProfile?.(tech.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onViewProfile?.(tech.id);
                  }
                }}
                whileTap={{ scale: 0.985 }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.035, duration: 0.22 }}
                className="p-3 rounded-2xl bg-white border border-[#eeeeee] hover:border-[#16ADA8] shadow-[0_8px_20px_-14px_rgba(23,37,42,0.16)] flex items-stretch gap-3 cursor-pointer transition-colors"
              >
                <div className="w-24 shrink-0 flex flex-col justify-between gap-2">
                {/* Left Portrait Photo + Corner Ribbon */}
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#EFFBFB]">
                  <img
                    src={tech.avatarUrl}
                    alt={tech.name}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                  <span
                    className={`absolute top-0 left-0 px-2 py-0.5 rounded-br-xl text-[9.5px] font-extrabold text-white flex items-center gap-0.5 shadow-xs ${cornerClass}`}
                  >
                    {CornerIcon && <CornerIcon className="w-2.5 h-2.5 shrink-0" />}
                    <span className="truncate max-w-[74px]">{cornerLabel}</span>
                  </span>

                  {rankTab === 'hot' && (
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#ff2442] text-white text-[9px] font-extrabold flex items-center gap-0.5 shadow-sm">
                      <Crown className="w-2.5 h-2.5 shrink-0" />
                      <span>{idx === 2 ? 'Đánh giá cao' : 'Đặt nhiều'}</span>
                    </span>
                  )}
                </div>
                  {/* Booking button under photo */}
                  <div className="mb-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookTech(tech);
                      }}
                      className="w-full h-8 rounded-xl bg-[#1bd7d2] hover:bg-[#16ada8] text-white text-[12px] font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition-colors"
                    >
                      <span>Đặt lịch</span>
                    </button>
                  </div>
                </div>

                {/* Right Details + Full-Click Booking CTA */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="contents">
                    {/* Name + Verified + Status Badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-[14px] font-extrabold text-[#17252A] truncate">
                          {tech.name}
                        </span>
                        {tech.verified && (
                          <VerifiedBadge className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {rightSubPill && (
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[9px] font-bold whitespace-nowrap ${rightSubPill.cls}`}
                          >
                            {rightSubPill.label}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF9F1] text-[#118C4F] text-[9.5px] font-bold whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#19B368]" />
                          {rankTab === 'nearby'
                            ? idx % 2 === 0
                              ? 'Online'
                              : 'Trong khu vực'
                            : 'Còn lịch'}
                        </span>
                      </div>
                    </div>

                    {/* Rating + Completed Customers */}
                    <div className="flex items-center gap-2 text-[12px] text-[#566E74] tabular-nums flex-wrap">
                      <span className="inline-flex items-center gap-0.5 font-extrabold text-[#ff2442]">
                        <Star className="w-3 h-3 fill-[#FFB300] text-[#FFB300]" />
                        {tech.rating.toFixed(1)}
                      </span>
                      <span className="text-[#CBDADB]">|</span>
                      <span>
                        Đã phục vụ <strong className="text-[#17252A]">{tech.completedOrders}</strong> khách
                      </span>
                    </div>

                    {/* Extra Loves Badge on KTV ưa chuộng */}
                    {rankTab === 'favorite' && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF0F3] border border-[#FFD6DF] text-[#D6335C] text-[10px] font-bold tabular-nums">
                          <Heart className="w-2.5 h-2.5 fill-[#E14B6A] text-[#E14B6A]" />
                          {tech.likes.toLocaleString('vi-VN')} lượt yêu thích
                        </span>
                      </div>
                    )}

                    {/* Structured Info Rows */}
                    <div className="contents text-[12px] text-[#455C61]">
                      <p className="flex items-start gap-2 min-w-0">
                        <Briefcase className="w-4 h-4 text-[#7A9095] shrink-0 mt-0.5" />
                        <span>
                          Dịch vụ:{' '}
                          <span className="text-[#16ADA8] font-bold">
                            {QUICK_CATEGORIES.find((c) => c.key === tech.specialty)?.label}
                          </span>
                        </span>
                      </p>
                      <p className="flex items-center gap-2 min-w-0 flex-wrap">
                        <MapPin className="w-4 h-4 text-[#16ADA8] shrink-0" />
                        <span>
                          Cách bạn <strong className="text-[#17252A]">{tech.distanceKm} km</strong>
                        </span>
                        {rankTab === 'nearby' ? (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#fff1f3] text-[#D9530A] text-[9.5px] font-bold">
                            <Zap className="w-2.5 h-2.5 shrink-0" />
                            Đến nhanh ~ {etaText}
                          </span>
                        ) : null}
                      </p>
                      <p className="flex items-start gap-2 min-w-0">
                        <Calendar className="w-4 h-4 text-[#7A9095] shrink-0 mt-0.5" />
                        <span>
                          Lịch trống: {slotDate}
                          <span className="block font-semibold text-[#17252A]">
                            {slotDay}: {slotTime} – 21:00
                          </span>
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
};
