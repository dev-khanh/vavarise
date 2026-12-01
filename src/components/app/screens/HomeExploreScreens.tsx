import React, { useEffect, useRef, useState } from 'react';
import { LocationFill as MapPin } from '../VavaArt';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  Gift,
  Globe,
  Hash,
  Heart,
  Navigation,
  Play,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Ticket,
  X,
} from 'lucide-react';
import {
  ALL_CITIES_AZ,
  ALL_SERVICE_OPTIONS,
  EXPLORE_POSTS,
  EXPLORE_TOPICS,
  formatVnd,
  GOONG_PLACE_SUGGESTIONS,
  POPULAR_CITIES,
  SERVICE_CATEGORIES,
  SERVICE_STANDARDS,
  TECHNICIANS,
  VAVA_PRODUCT_PHOTOS,
} from '../../../data/appMockData';
import heroPosterMain from '../../../assets/images/hero_poster_main.png';
import {
  AddressItem,
  CategoryKey,
  ExplorePost,
  PopupId,
  ScreenId,
  ServiceOption,
} from '../../../types/app';
import {
  CATEGORY_ICON_PHOTOS,
  MobilePageHeader,
  ServiceArtworkCard,
  TechAvatar,
  VavaBrandLogo,
} from '../VavaArt';
import { KtvRankingSection } from '../KtvRankingSection';

interface HomeExploreScreensProps {
  screenId: 'C04' | 'C05' | 'C06' | 'C07' | 'C15' | 'C16' | 'C17';
  selectedCity: string;
  onSelectCity: (city: string) => void;
  addresses: AddressItem[];
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  selectedPost: ExplorePost;
  onSelectPost: (post: ExplorePost) => void;
  likedPosts: Record<string, boolean>;
  onToggleLikePost: (postId: string) => void;
  savedPosts: Record<string, boolean>;
  onToggleSavePost: (postId: string) => void;
  exploreTab: 'follow' | 'discover' | 'nearby' | 'collected';
  onChangeExploreTab: (tab: 'follow' | 'discover' | 'nearby' | 'collected') => void;
  followedTechs: Record<string, boolean>;
  onToggleFollowTech: (techId: string) => void;
  onNavigate: (to: ScreenId) => void;
  onBack: () => void;
  onSelectTech: (techId: string) => void;
  onOpenQuickProduct: (opt: ServiceOption) => void;
  onStartBookFromExplore: (cat: CategoryKey, optionId: string, techId: string) => void;
  onOpenPopup: (popup: PopupId) => void;
  onToast: (msg: string) => void;
  voucherClaimed?: boolean;
  onOpenWelcomeVoucher?: () => void;
}

export const HomeExploreScreens: React.FC<HomeExploreScreensProps> = ({
  screenId,
  selectedCity,
  onSelectCity,
  addresses,
  selectedAddressId,
  onSelectAddress,
  selectedPost,
  onSelectPost,
  likedPosts,
  onToggleLikePost,
  savedPosts,
  onToggleSavePost,
  exploreTab,
  onChangeExploreTab,
  followedTechs,
  onToggleFollowTech,
  onNavigate,
  onBack,
  onSelectTech,
  onOpenQuickProduct,
  onStartBookFromExplore,
  onOpenPopup,
  onToast,
  voucherClaimed = false,
  onOpenWelcomeVoucher,
}) => {
  const [homeCategory, setHomeCategory] = useState<'all' | CategoryKey>('all');
  const [exploreViewMode, setExploreViewMode] = useState<'feed' | 'video'>('feed');
  const [storyTechId, setStoryTechId] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState('');
  const [activeTopic, setActiveTopic] = useState<string>(EXPLORE_TOPICS[0].tag);
  const [mapQuery, setMapQuery] = useState('');
  const [selectedGoongId, setSelectedGoongId] = useState(GOONG_PLACE_SUGGESTIONS[0].id);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const heroSwipeStartX = useRef<number | null>(null);

  const heroSlides = [
    {
      id: 'welcome-70k',
      imageUrl: heroPosterMain,
      alt: 'Thư giãn riêng tư, chủ động khung giờ - Ưu đãi 70.000đ đơn đầu tiên',
      eyebrow: 'Ưu đãi đơn đầu tiên · Giảm 70.000 đ',
      title: 'Làm đẹp tại nhà chỉ từ 280K',
      cta: 'Đặt lịch ngay',
      target: 'C18' as ScreenId,
    },
    {
      id: 'nails-home',
      imageUrl: VAVA_PRODUCT_PHOTOS.nails,
      alt: 'Làm móng gel chuẩn Hàn Quốc tại nhà',
      eyebrow: 'Làm móng tại nhà · Sơn gel Hàn Quốc',
      title: 'Bền màu 3 tuần · Tiệt trùng UV',
      cta: 'Chọn mẫu',
      target: 'C18' as ScreenId,
    },
    {
      id: 'spa-home',
      imageUrl: VAVA_PRODUCT_PHOTOS.spa,
      alt: 'Spa trị liệu và thư giãn đá nóng tại nhà',
      eyebrow: 'Spa & Trị liệu cổ vai gáy',
      title: 'Đá nóng & tinh dầu hữu cơ tận nơi',
      cta: 'Khám phá',
      target: 'C20' as ScreenId,
    },
    {
      id: 'lash-home',
      imageUrl: VAVA_PRODUCT_PHOTOS.eyelash,
      alt: 'Nối mi thiết kế tự nhiên tại nhà',
      eyebrow: 'Nối mi thiết kế chuẩn tự nhiên',
      title: 'Nhẹ như không · Giữ form 4 tuần',
      cta: 'Đặt ngay',
      target: 'C21' as ScreenId,
    },
  ];

  useEffect(() => {
    if (screenId !== 'C04' || heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [screenId, heroPaused, heroSlides.length]);

  const activeHeroSlide = heroSlides[heroSlideIdx] ?? heroSlides[0];

  const currentAddr =
    addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  const activeGoongPlace =
    GOONG_PLACE_SUGGESTIONS.find((p) => p.id === selectedGoongId) ??
    GOONG_PLACE_SUGGESTIONS[0];
  const filteredGoongSuggestions = GOONG_PLACE_SUGGESTIONS.filter((p) => {
    const q = mapQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.label.toLowerCase().includes(q) ||
      p.detail.toLowerCase().includes(q) ||
      p.district.toLowerCase().includes(q)
    );
  });

  if (screenId === 'C04') {
    const filteredTechs = TECHNICIANS.filter((t) =>
      homeCategory === 'all' ? true : t.specialty === homeCategory
    ).slice(0, 4);

    return (
      <div className="flex flex-col h-full bg-[#f9f9f9] overflow-y-auto pb-4">
        {/* Top Brand + Location + Language */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#eeeeee] px-4 py-3 flex items-center justify-between gap-2">
          <VavaBrandLogo variant="long" className="h-6 w-auto shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('C05')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#EFFBFB] border border-[#CFECEB] text-[11.5px] font-bold text-[#16ADA8] max-w-[148px] cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
              <span className="truncate">{currentAddr?.label.split('·')[0] || selectedCity}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPopup('P02')}
              aria-label="Chọn ngôn ngữ"
              className="w-8 h-8 rounded-[20px] border border-[#eeeeee] bg-white flex items-center justify-center text-[#16ADA8] cursor-pointer shrink-0"
            >
              <Globe className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="px-4 pt-3 space-y-4">
          {/* Smooth GPU Hero Slide Carousel (80% Teal + 20% Orange) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
            onPointerDown={(e) => {
              heroSwipeStartX.current = e.clientX;
              setHeroPaused(true);
            }}
            onPointerUp={(e) => {
              if (heroSwipeStartX.current !== null) {
                const dx = e.clientX - heroSwipeStartX.current;
                if (dx < -36) {
                  setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
                } else if (dx > 36) {
                  setHeroSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
                }
              }
              heroSwipeStartX.current = null;
              setHeroPaused(false);
            }}
            onPointerCancel={() => {
              heroSwipeStartX.current = null;
              setHeroPaused(false);
            }}
            className="relative rounded-[22px] overflow-hidden shadow-[0_14px_30px_-16px_rgba(22,173,168,0.45)] border border-[#eeeeee] bg-white select-none touch-pan-y"
          >
            <div className="relative h-[184px] w-full overflow-hidden">
              <motion.div
                className="flex h-full will-change-transform"
                animate={{ x: `-${heroSlideIdx * 100}%` }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              >
                {heroSlides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="relative w-full h-full shrink-0 overflow-hidden"
                  >
                    <img
                      src={slide.imageUrl}
                      alt={slide.alt}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className={`w-full h-full object-cover object-center transition-transform duration-[4500ms] ease-out ${
                        idx === heroSlideIdx ? 'scale-[1.03]' : 'scale-100'
                      }`}
                    />
                  </div>
                ))}
              </motion.div>

              {/* Soft Edge Vignette + Floating Indicator Pills */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#0D6E6B]/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-2.5 right-3 z-10 flex items-center gap-2 px-2 py-1 rounded-full bg-black/25 backdrop-blur-sm">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setHeroSlideIdx(idx)}
                    className={`h-1.5 rounded-[20px] transition-all duration-300 ease-out cursor-pointer ${
                      idx === heroSlideIdx
                        ? 'w-4 bg-white'
                        : 'w-1.5 bg-white/55 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="px-4 py-3 bg-gradient-to-r from-[#16ADA8] via-[#19C4BF] to-[#1BD7D2] flex items-center justify-between gap-2 text-white">
              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeHeroSlide.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="text-[14px] font-medium text-white truncate">
                      {activeHeroSlide.eyebrow}
                    </p>
                    <p className="text-[14px] font-bold text-white/95 truncate">
                      {activeHeroSlide.title}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(activeHeroSlide.target)}
                className="relative overflow-hidden px-4 py-2 rounded-xl bg-white hover:bg-[#EFFBFB] active:bg-[#D1F7F6] text-[#16ADA8] text-[14px] font-bold shadow-sm shrink-0 whitespace-nowrap cursor-pointer active:scale-[0.96] transition-all"
              >
                <span className="animate-vava-shimmer absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-[#1bd7d2]/25 to-transparent pointer-events-none" />
                <span className="relative z-10">{activeHeroSlide.cta}</span>
              </button>
            </div>
          </motion.div>

          {/* Service Standards Banner (C07) - Highlighted Animation */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -1, scale: 1.005 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => onNavigate('C07')}
            className="relative overflow-hidden w-full px-4 py-3 rounded-xl bg-gradient-to-r from-[#E7F0FF] via-[#F5F9FF] to-white flex items-center justify-between gap-3 text-left cursor-pointer shadow-[0_8px_22px_-12px_rgba(8,102,255,0.5)] transition-colors"
          >
            <span className="animate-vava-shimmer absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/80 to-transparent pointer-events-none" />

            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <span className="animate-vava-teal-ripple absolute inset-0 rounded-xl bg-[#0866FF]/40 pointer-events-none" />
                <motion.span
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative w-9 h-9 rounded-xl bg-[#0866FF] text-white flex items-center justify-center shadow-[0_4px_12px_-3px_rgba(8,102,255,0.7)]"
                >
                  <ShieldCheck className="w-4.5 h-4.5" />
                </motion.span>
              </div>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#0866FF] truncate">
                  Tiêu chuẩn phục vụ tại Vavarise
                </p>
                <p className="text-[11px] text-[#456367] font-medium truncate">
                  Dụng cụ tiệt trùng UV · KTV xác thực · Minh bạch
                </p>
              </div>
            </div>

            <span className="relative z-10 w-7 h-7 rounded-full bg-[#0866FF] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ChevronRight className="w-4 h-4" />
            </span>
          </motion.button>

          {/* 4 Core Service Categories (2x2 Bento Photo Cards) */}
          <section className="space-y-2">
            <h2 className="text-[15px] font-extrabold text-[#17252A]">
              Hôm nay bạn muốn trải nghiệm gì?
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['makeup', 'nails', 'eyelash', 'spa'] as CategoryKey[])
                .map((key) => SERVICE_CATEGORIES.find((c) => c.key === key))
                .filter((cat): cat is (typeof SERVICE_CATEGORIES)[number] => Boolean(cat))
                .map((cat, idx) => {
                  const isFeatured = cat.key === 'makeup';
                  const requiredPrices = Object.values(cat.groups).flatMap((groups) =>
                    groups
                      .filter((g) => g.required)
                      .flatMap((g) => g.items.map((item) => item.price))
                  );
                  const minPrice =
                    requiredPrices.length > 0 ? Math.min(...requiredPrices) : 280000;
                  const photoSrc = CATEGORY_ICON_PHOTOS[cat.key];

                  return (
                    <motion.button
                      key={cat.key}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 * idx, duration: 0.24 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onNavigate(cat.screenId)}
                      className={`relative h-28 rounded-[20px] overflow-hidden border text-left cursor-pointer transition-all shadow-[0_6px_14px_-10px_rgba(23,37,42,0.18)] border-[#eeeeee] bg-white hover:border-[#1bd7d2]`}
                    >
                      {/* Right Blended Product Photo */}
                      <div className="pointer-events-none absolute inset-y-0 right-0 w-[50%] overflow-hidden">
                        <img
                          src={photoSrc}
                          alt=""
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-contain object-right"
                        />
                        <div className="absolute inset-y-0 left-0 w-[70%] bg-gradient-to-r from-white via-white/65 to-transparent" />
                      </div>

                      {/* Featured Orange Corner Star Ribbon */}
                      {isFeatured && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 right-0 z-[1] w-10 h-10 bg-[#ff2d92] [clip-path:polygon(0_0,100%_0,100%_100%)] flex items-start justify-end p-1.5"
                        >
                          <Star className="w-3 h-3 fill-white text-white" />
                        </span>
                      )}

                      {/* Left Text + Price + Circular Arrow */}
                      <div className="relative z-10 h-full w-[64%] p-3 flex flex-col justify-between">
                        <div>
                          <p
                            className={`text-[14px] font-extrabold leading-tight line-clamp-2 text-[#17252A]`}
                          >
                            {cat.name}
                          </p>
                          <p
                            className={`mt-1 text-[12px] font-bold tabular-nums whitespace-nowrap text-[#16ADA8]`}
                          >
                            Từ {formatVnd(minPrice)}
                          </p>
                        </div>

                        <span className="w-8 h-8 rounded-full shrink-0 bg-[#1bd7d2] text-white flex items-center justify-center shadow-2xs">
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
            </div>
          </section>

          {/* Interactive Voucher 70K Strip */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.25 }}
            onClick={() =>
              voucherClaimed ? onNavigate('C62') : onOpenWelcomeVoucher?.()
            }
            className="relative overflow-hidden w-full px-4 py-3 rounded-xl bg-gradient-to-r from-[#fff1f3] via-white to-[#EFFBFB] border border-[#ff2d92] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#ff2d92] transition-colors shadow-sm"
          >
            <span className="animate-vava-shimmer absolute inset-y-0 w-14 bg-gradient-to-r from-transparent via-[#ff2442]/15 to-transparent pointer-events-none" />
            <div className="flex items-center gap-3 min-w-0 relative z-10">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ff2d92] to-[#ff2d92] text-white flex items-center justify-center shrink-0 shadow-sm">
                {voucherClaimed ? (
                  <Ticket className="w-4.5 h-4.5" />
                ) : (
                  <Gift className="w-4.5 h-4.5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#17252A] truncate">
                  {voucherClaimed
                    ? 'Voucher VAVA70K (-70K) đã sẵn sàng'
                    : 'Quà mở ứng dụng · Giảm 70K'}
                </p>
                <p className="text-[11px] text-[#999999] font-semibold truncate">
                  {voucherClaimed
                    ? 'Chạm để xem Ví mã ưu đãi của bạn'
                    : 'Áp dụng cho lịch hẹn đầu tiên tại nhà'}
                </p>
              </div>
            </div>
            <span className="relative z-10 px-3 py-2 rounded-lg bg-[#ff2d92] text-white text-[11px] font-extrabold shrink-0 whitespace-nowrap">
              {voucherClaimed ? 'Xem mã' : 'Nhận ngay'}
            </span>
          </motion.button>

          {/* Featured Service Products Gallery (Below first viewport fold) */}
          <section className="pt-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15.5px] font-extrabold text-[#17252A]">
                Dịch vụ đặt lịch nổi bật
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('C22')}
                className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#16ada8] cursor-pointer"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1">
              {[
                ALL_SERVICE_OPTIONS.find((o) => o.id === 'nail-tip'),
                ALL_SERVICE_OPTIONS.find((o) => o.id === 'lash-classic'),
                ALL_SERVICE_OPTIONS.find((o) => o.id === 'mu-party'),
                ALL_SERVICE_OPTIONS.find((o) => o.id === 'spa-neck'),
              ]
                .filter((x): x is ServiceOption => Boolean(x))
                .map((prod, idx) => (
                  <motion.button
                    key={prod.id}
                    type="button"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * idx, duration: 0.25 }}
                    onClick={() => onOpenQuickProduct(prod)}
                    className="w-[154px] shrink-0 rounded-[20px] bg-white border border-[#eeeeee] overflow-hidden text-left shadow-sm hover:border-[#16ADA8] transition-colors cursor-pointer flex flex-col"
                  >
                    <div className="relative h-24 w-full overflow-hidden bg-[#EFFBFB]">
                      {prod.imageUrl && (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover object-center"
                        />
                      )}
                      {prod.tag && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#ff2442] text-white text-[9.5px] font-extrabold shadow-sm">
                          {prod.tag}
                        </span>
                      )}
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between gap-1">
                      <p className="text-[12px] font-bold text-[#17252A] line-clamp-2 leading-snug">
                        {prod.name}
                      </p>
                      <div className="flex items-center justify-between tabular-nums">
                        <span className="text-[12.5px] font-extrabold text-[#ff2442]">
                          {formatVnd(prod.price)}
                        </span>
                        <span className="text-[10.5px] text-[#566E74]">
                          {prod.durationMin}p
                        </span>
                      </div>
                    </div>
                  </motion.button>
                ))}
            </div>
          </section>

          {/* Recommended Technicians */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15.5px] font-extrabold text-[#17252A]">
                Chuyên viên gợi ý
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('C08')}
                className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#16ada8] cursor-pointer"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Category Filter Strip */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setHomeCategory('all')}
                className={`px-4 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  homeCategory === 'all'
                    ? 'bg-[#1bd7d2] text-white shadow-sm'
                    : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                }`}
              >
                Tất cả
              </button>
              {SERVICE_CATEGORIES.map((cat) => {
                const active = homeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setHomeCategory(cat.key)}
                    className={`px-4 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1bd7d2] text-white shadow-sm'
                        : 'bg-white border border-[#1bd7d2]/60 text-[#16ada8] hover:bg-[#effbfb]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Technician Horizontal / Grid Showcase */}
            <div className="grid grid-cols-2 gap-3">
              {filteredTechs.map((tech, idx) => (
                <motion.div
                  key={tech.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-2xl bg-white border border-[#eeeeee] p-3 flex flex-col justify-between gap-3 shadow-[0_8px_20px_-14px_rgba(23,37,42,0.16)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTech(tech.id);
                      onNavigate('C09');
                    }}
                    className="text-left cursor-pointer space-y-2"
                  >
                    <div className="flex items-center gap-3">
                      <TechAvatar
                        initials={tech.initials}
                        imageUrl={tech.avatarUrl}
                        verified={tech.verified}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-extrabold text-[#17252A] truncate">
                          {tech.name}
                        </p>
                        <p className="text-[11px] font-medium text-[#566E74] truncate">
                          {tech.specialtyLabel}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11.5px] tabular-nums">
                      <span className="inline-flex items-center gap-1 font-bold text-[#ff2442]">
                        <Star className="w-3.5 h-3.5 fill-[#FFB300] text-[#FFB300]" />
                        {tech.rating.toFixed(1)} ({tech.reviewCount})
                      </span>
                      <span className="text-[#566E74]">{tech.distanceKm} km</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const opt =
                        ALL_SERVICE_OPTIONS.find((o) =>
                          tech.specialty === 'nails'
                            ? o.id === 'nail-tip'
                            : tech.specialty === 'spa'
                              ? o.id === 'spa-neck'
                              : tech.specialty === 'eyelash'
                                ? o.id === 'lash-classic'
                                : o.id === 'mu-party'
                        ) ?? ALL_SERVICE_OPTIONS[0];
                      onSelectTech(tech.id);
                      onOpenQuickProduct(opt);
                    }}
                    className="w-full py-2 rounded-xl bg-white border-[1.5px] border-[#1bd7d2] hover:bg-[#1bd7d2] text-[#16ada8] hover:text-white text-[11.5px] font-bold transition-colors cursor-pointer"
                  >
                    Đặt nhanh
                  </button>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Bảng xếp hạng KTV (Top Chuyên viên Vavarise) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15.5px] font-extrabold text-[#17252A]">
                Bảng xếp hạng KTV
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('C14')}
                className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#16ada8] cursor-pointer"
              >
                <span>Xem tất cả</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <KtvRankingSection
              maxItems={4}
              onViewProfile={(techId) => {
                onSelectTech(techId);
                onNavigate('C09');
              }}
              onBookTech={(tech) => {
                const opt =
                  ALL_SERVICE_OPTIONS.find((o) =>
                    tech.specialty === 'nails'
                      ? o.id === 'nail-tip'
                      : tech.specialty === 'spa'
                        ? o.id === 'spa-neck'
                        : tech.specialty === 'eyelash'
                          ? o.id === 'lash-classic'
                          : o.id === 'mu-party'
                  ) ?? ALL_SERVICE_OPTIONS[0];
                onSelectTech(tech.id);
                onOpenQuickProduct(opt);
              }}
            />
          </section>
        </div>
      </div>
    );
  }

  // C05: Chọn địa chỉ dịch vụ (Interactive Goong Map Picker)
  if (screenId === 'C05') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Chọn địa chỉ dịch vụ"
          onBack={onBack}
          rightSlot={
            <button
              type="button"
              onClick={() => onNavigate('C43')}
              className="text-[12.5px] font-bold text-[#16ada8] cursor-pointer whitespace-nowrap"
            >
              Quản lý
            </button>
          }
        />

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* City + Live Goong Autocomplete Input */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('C06')}
              className="px-3 min-h-[42px] rounded-[20px] bg-white border-[1.5px] border-[#1bd7d2] text-[12.5px] font-bold text-[#16ada8] whitespace-nowrap cursor-pointer hover:bg-[#effbfb] transition-colors"
            >
              {selectedCity} ▾
            </button>
            <div className="flex-1 min-h-[42px] px-3 rounded-xl bg-white border border-[#eeeeee] focus-within:border-[#1bd7d2] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#6B8288] shrink-0" />
              <input
                type="text"
                value={mapQuery}
                onChange={(e) => setMapQuery(e.target.value)}
                placeholder="Tìm tòa nhà, đường, quận (Goong Map)..."
                className="w-full bg-transparent outline-none text-[12.5px] text-[#17252A]"
              />
            </div>
          </div>

          {/* Interactive Goong Map Viewport */}
          <div className="relative rounded-2xl overflow-hidden border border-[#CBECEB] bg-[#E8F7F6] shadow-sm">
            <div className="relative h-[168px] w-full overflow-hidden select-none">
              {/* Stylized Vector Map Grid & River */}
              <svg
                viewBox="0 0 360 170"
                className="w-full h-full block"
                aria-label="Bản đồ định vị Goong Map"
              >
                <rect width="360" height="170" fill="#E8F6F5" />
                <path
                  d="M0 118 Q 110 92, 200 124 T 360 105 L 360 170 L 0 170 Z"
                  fill="#CBEFEA"
                />
                <path d="M0 46 H360 M0 88 H360 M72 0 V170 M184 0 V170 M276 0 V170" stroke="#FFFFFF" strokeWidth="6" />
                <path d="M35 160 L325 18" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="6 4" />
                <rect x="85" y="54" width="44" height="24" rx="6" fill="#D4EEEC" />
                <rect x="198" y="18" width="60" height="22" rx="6" fill="#D4EEEC" />
                <rect x="200" y="56" width="52" height="26" rx="6" fill="#D4EEEC" />
                <text x="16" y="34" fill="#5B7E84" fontSize="9" fontWeight="700">QUẬN 1</text>
                <text x="194" y="32" fill="#5B7E84" fontSize="9" fontWeight="700">BÌNH THẠNH</text>
                <text x="278" y="28" fill="#5B7E84" fontSize="9" fontWeight="700">THẢO ĐIỀN</text>
              </svg>

              {/* Clickable Hotspot Pins */}
              {GOONG_PLACE_SUGGESTIONS.map((place) => {
                const isSelected = place.id === activeGoongPlace.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => {
                      setSelectedGoongId(place.id);
                      onToast(`Đã ghim vị trí: ${place.label}`);
                    }}
                    style={{
                      left: `${place.xPercent}%`,
                      top: `${place.yPercent}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
                    aria-label={place.label}
                  >
                    {isSelected ? (
                      <div className="relative flex flex-col items-center">
                        <span className="px-2 py-0.5 mb-1 rounded-lg bg-[#17252A] text-white text-[9.5px] font-bold whitespace-nowrap shadow">
                          {place.district} · {place.distanceKm}km
                        </span>
                        <span className="w-7 h-7 rounded-full bg-[#ff2442] text-white flex items-center justify-center ring-4 ring-[#ff2442]/25 shadow-md">
                          <MapPin className="w-4 h-4" />
                        </span>
                      </div>
                    ) : (
                      <span className="w-4 h-4 rounded-full bg-[#16ADA8] border-2 border-white shadow block group-hover:scale-125 transition-transform" />
                    )}
                  </button>
                );
              })}

              {/* GPS Re-center */}
              <button
                type="button"
                onClick={() => {
                  setSelectedGoongId(GOONG_PLACE_SUGGESTIONS[0].id);
                  onToast('Đã định vị GPS chính xác theo vị trí hiện tại!');
                }}
                className="absolute bottom-2.5 right-2.5 px-3 py-2 rounded-xl bg-white/95 border-[1.5px] border-[#1bd7d2] text-[11px] font-bold text-[#16ada8] flex items-center gap-1 shadow-sm cursor-pointer hover:bg-[#effbfb]"
              >
                <Navigation className="w-3.5 h-3.5 text-[#16ada8]" />
                <span>Định vị GPS</span>
              </button>
            </div>

            <div className="p-3 bg-white border-t border-[#eeeeee] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#17252A] truncate">
                  {activeGoongPlace.label}
                </p>
                <p className="text-[11px] text-[#566E74] truncate">
                  {activeGoongPlace.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onToast(`Đã áp dụng vị trí ${activeGoongPlace.label}`);
                  onBack();
                }}
                className="px-3 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11.5px] font-extrabold shrink-0 cursor-pointer whitespace-nowrap transition-colors"
              >
                Chọn điểm này
              </button>
            </div>
          </div>

          {/* Live Autocomplete / Recent Goong Places */}
          <div className="space-y-2">
            <p className="text-[12px] font-bold text-[#566E74]">
              {mapQuery.trim() ? 'Kết quả gợi ý trên bản đồ' : 'Địa điểm gần đây (Goong)'}
            </p>
            <div className="rounded-2xl bg-white border border-[#eeeeee] divide-y divide-[#f9f9f9] overflow-hidden">
              {filteredGoongSuggestions.length === 0 ? (
                <p className="p-4 text-[12px] text-[#566E74] text-center">
                  Không tìm thấy địa điểm khớp từ khóa “{mapQuery}”
                </p>
              ) : (
                filteredGoongSuggestions.slice(0, 3).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setSelectedGoongId(g.id);
                      onToast(`Đã chọn ${g.label}`);
                    }}
                    className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#f9f9f9] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-bold text-[#17252A] truncate">
                        {g.label}
                      </p>
                      <p className="text-[11px] text-[#566E74] truncate">{g.detail}</p>
                    </div>
                    <span className="text-[11px] font-bold text-[#16ADA8] tabular-nums shrink-0">
                      {g.distanceKm} km
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Saved Customer Addresses */}
          <div className="space-y-2">
            <p className="text-[12px] font-bold text-[#566E74]">
              Địa chỉ đã lưu của tôi
            </p>
            {addresses.map((addr) => {
              const active = addr.id === selectedAddressId;
              return (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    onSelectAddress(addr.id);
                    onBack();
                  }}
                  className={`w-full p-4 rounded-[20px] border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#16ADA8] bg-[#EFFBFB]'
                      : 'border-[#eeeeee] bg-white hover:border-[#16ADA8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-extrabold text-[#17252A]">
                      {addr.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#ff2442]">
                      {addr.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#566E74]">{addr.detail}</p>
                  <p className="mt-1 text-[11.5px] font-medium text-[#16ada8] tabular-nums">
                    {addr.contactName} · {addr.phone}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('C44')}
            className="w-full h-11 rounded-[20px] bg-white border-[1.5px] border-dashed border-[#1bd7d2] text-[#16ada8] font-bold text-[13px] hover:bg-[#effbfb] cursor-pointer transition-colors"
          >
            + Thêm địa chỉ dịch vụ mới
          </button>
        </div>
      </div>
    );
  }

  // C06: Chọn thành phố
  if (screenId === 'C06') {
    const q = citySearch.trim().toLowerCase();
    return (
      <div className="flex flex-col h-full bg-white">
        <MobilePageHeader title="Chọn thành phố" onBack={onBack} />
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          <div className="h-10 px-4 rounded-xl bg-[#f9f9f9] border border-[#eeeeee] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#6B8288]" />
            <input
              type="text"
              value={citySearch}
              onChange={(e) => setCitySearch(e.target.value)}
              placeholder="Nhập tên thành phố..."
              className="w-full bg-transparent outline-none text-[13px]"
            />
          </div>

          <div>
            <p className="text-[12px] font-bold text-[#566E74] mb-2">
              Thành phố phổ biến
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => {
                    onSelectCity(city);
                    onBack();
                  }}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-bold border cursor-pointer transition-colors ${
                    selectedCity === city
                      ? 'border-[#1bd7d2] bg-[#1bd7d2] text-white'
                      : 'border-[#1bd7d2]/60 bg-white text-[#16ada8] hover:bg-[#effbfb]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {ALL_CITIES_AZ.map((grp) => {
              const matched = grp.cities.filter(
                (c) => !q || c.toLowerCase().includes(q)
              );
              if (matched.length === 0) return null;
              return (
                <div key={grp.letter}>
                  <p className="text-[11px] font-extrabold text-[#16ADA8] mb-1">
                    {grp.letter}
                  </p>
                  <div className="divide-y divide-[#f9f9f9] border border-[#E5F2F1] rounded-2xl overflow-hidden">
                    {matched.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          onSelectCity(city);
                          onBack();
                        }}
                        className="w-full px-4 py-3 text-left text-[13px] font-semibold text-[#17252A] hover:bg-[#EFFBFB] cursor-pointer"
                      >
                        {city}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // C07: Tiêu chuẩn dịch vụ
  if (screenId === 'C07') {
    return (
      <div className="flex flex-col h-full bg-[#f9f9f9]">
        <MobilePageHeader
          title="Tiêu chuẩn dịch vụ Vavarise"
          onBack={onBack}
          tealMode
        />
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white">
            <p className="text-[11px] font-bold uppercase tracking-wider opacity-90">
              Tiêu chuẩn chất lượng Vavarise
            </p>
            <h2 className="mt-1 text-[18px] font-extrabold leading-snug">
              3 cam kết vàng cho mọi lịch hẹn tại nhà
            </h2>
          </div>

          {SERVICE_STANDARDS.map((sec) => (
            <div
              key={sec.num}
              className="p-4 rounded-2xl bg-white border border-[#eeeeee] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-extrabold text-[#17252A]">
                  {sec.title}
                </h3>
                <span className="font-mono text-[13px] font-extrabold text-[#ff2442]">
                  {sec.num}
                </span>
              </div>
              <ul className="space-y-2">
                {sec.bullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-start gap-2 text-[12.5px] text-[#566E74] leading-relaxed"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#16ADA8] mt-1 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // C15: Khám phá (/pages/map/index: Theo dõi · Khám phá · Xung quanh · Yêu thích, không có bình luận)
  if (screenId === 'C15') {
    const savedCount = EXPLORE_POSTS.filter((p) => !!savedPosts[p.id]).length;

    const displayedPosts =
      exploreTab === 'collected'
        ? EXPLORE_POSTS.filter((p) => !!savedPosts[p.id])
        : exploreTab === 'nearby'
          ? [...EXPLORE_POSTS].sort((a, b) => a.distanceKm - b.distanceKm)
          : exploreTab === 'follow'
            ? EXPLORE_POSTS.filter((p) => !!followedTechs[p.techId])
            : EXPLORE_POSTS;

    const isVideoMode = exploreViewMode === 'video' && exploreTab !== 'collected';

    const activeStoryTech = storyTechId
      ? TECHNICIANS.find((t) => t.id === storyTechId) ?? null
      : null;

    const getTech = (techId: string) =>
      TECHNICIANS.find((t) => t.id === techId);

    const getLinkedOption = (optionId: string) =>
      ALL_SERVICE_OPTIONS.find((o) => o.id === optionId) ?? ALL_SERVICE_OPTIONS[0];

    return (
      <div
        className={`relative flex flex-col h-full overflow-hidden ${
          isVideoMode ? 'bg-[#0B1416]' : 'bg-[#F5FAFA]'
        }`}
      >
        {/* Top Social Tabs matching cus-staging /pages/map/index */}
        <header
          className={`shrink-0 z-20 ${
            isVideoMode
              ? 'absolute top-0 inset-x-0 bg-gradient-to-b from-black/75 via-black/35 to-transparent pt-3 pb-4'
              : 'bg-white border-b border-[#EDF5F5]'
          }`}
        >
          <div className="px-3 pt-3 pb-2 flex items-center justify-center gap-4">
            {[
              { id: 'follow' as const, label: 'Theo dõi' },
              { id: 'discover' as const, label: 'Khám phá' },
              { id: 'nearby' as const, label: 'Xung quanh' },
              { id: 'collected' as const, label: `Yêu thích${savedCount > 0 ? ` (${savedCount})` : ''}` },
            ].map((tab) => {
              const active = exploreTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onChangeExploreTab(tab.id);
                    if (tab.id === 'collected') setExploreViewMode('feed');
                  }}
                  className={`relative pb-2 text-[13px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? isVideoMode
                        ? 'text-white'
                        : 'text-[#111C1E]'
                      : isVideoMode
                        ? 'text-white/65 hover:text-white'
                        : 'text-[#80959A] hover:text-[#455C61]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="explore-tab-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute inset-x-1 bottom-0 h-[3px] rounded-full ${
                        isVideoMode ? 'bg-[#ff2442]' : 'bg-[#1BD7D2]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </header>

        {/* MODE A: FULL-SCREEN THƯỚC PHIM SNAP LOOKBOOK */}
        {isVideoMode ? (
          <div className="flex-1 h-full overflow-y-auto snap-y snap-mandatory no-scrollbar">
            {displayedPosts.map((post) => {
              const tech = getTech(post.techId);
              const pkg = getLinkedOption(post.linkedOptionId);
              const isLiked = !!likedPosts[post.id];
              const isSaved = !!savedPosts[post.id];
              const isFollowed = !!followedTechs[post.techId];

              return (
                <section
                  key={post.id}
                  className="relative h-full min-h-full snap-start overflow-hidden bg-[#0B1416]"
                >
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                  {/* Mode Switch Pill */}
                  <button
                    type="button"
                    onClick={() => setExploreViewMode('feed')}
                    className="absolute top-14 right-3 px-3 py-1 rounded-xl bg-black/45 backdrop-blur-md text-white text-[11px] font-bold z-20 cursor-pointer"
                  >
                    Xem dạng Tạp chí
                  </button>

                  {/* Right Vertical Social Rail (NO comments — matches cus-staging) */}
                  <div className="absolute right-3 bottom-24 flex flex-col items-center gap-4 z-10">
                    <button
                      type="button"
                      onClick={() => onToggleFollowTech(post.techId)}
                      className="relative cursor-pointer"
                    >
                      <img
                        src={tech?.avatarUrl ?? post.imageUrl}
                        alt={post.techName}
                        className="w-11 h-11 rounded-full object-cover ring-2 ring-[#1BD7D2]"
                      />
                      <span
                        className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 h-4.5 rounded-full text-white text-[10px] font-extrabold flex items-center justify-center shadow ${
                          isFollowed ? 'bg-[#16ADA8]' : 'bg-[#ff2442]'
                        }`}
                      >
                        {isFollowed ? '✓' : '+'}
                      </span>
                    </button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.82 }}
                      onClick={() => onToggleLikePost(post.id)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <Heart
                          className={`w-5 h-5 ${
                            isLiked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-white'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-white tabular-nums">
                        {post.likes + (isLiked ? 1 : 0)}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => onToggleSavePost(post.id)}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <Star
                          className={`w-5 h-5 ${
                            isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-white'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-white">
                        {isSaved ? 'Đã lưu' : 'Lưu'}
                      </span>
                    </motion.button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectPost(post);
                        onNavigate('C16');
                      }}
                      className="flex flex-col items-center gap-0.5 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center">
                        <ChevronRight className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-[11px] font-bold text-white">Chi tiết</span>
                    </button>
                  </div>

                  {/* Bottom Frosted Info + Book Now Pill */}
                  <div className="absolute bottom-4 left-3.5 right-16 space-y-3 z-10">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTech(post.techId);
                          onNavigate('C09');
                        }}
                        className="inline-flex items-center gap-2 text-white font-extrabold text-[14px] cursor-pointer"
                      >
                        <span>@{post.techName}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#1BD7D2]" />
                      </button>
                      <span className="px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[10.5px] font-semibold text-white">
                        ★ {tech?.rating ?? 4.9} · {post.distanceKm} km
                      </span>
                    </div>

                    <p className="text-[13.5px] font-semibold text-white leading-snug">
                      {post.title}
                    </p>
                    <p className="text-[12px] text-white/80 leading-snug line-clamp-2">
                      {post.summary}
                    </p>

                    <div className="flex items-center gap-2 pt-0.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          onStartBookFromExplore(
                            post.linkedCategory,
                            pkg.id,
                            post.techId
                          )
                        }
                      className={`px-4 py-2 rounded-xl text-[12px] font-extrabold inline-flex items-center gap-2 shadow-lg cursor-pointer bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white transition-colors`}
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>Đặt lịch ngay · {Math.round(pkg.price / 1000)}K</span>
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTopic(post.topic);
                          onNavigate('C17');
                        }}
                        className="px-3 py-2 rounded-xl bg-white/15 backdrop-blur-md text-[11px] font-semibold text-white cursor-pointer"
                      >
                        {post.topic}
                      </button>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          /* MODE B: STORIES RING + SINGLE-COLUMN 1+2 BENTO PORTFOLIO FEED (OR SAVED FAVORITES) */
          <div className="flex-1 overflow-y-auto pb-4 space-y-4">
            {exploreTab === 'collected' ? (
              <div className="px-4 pt-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[14px] font-extrabold text-[#111C1E]">
                    Bài viết bạn đã lưu ({displayedPosts.length})
                  </p>
                  <p className="text-[11.5px] text-[#60767B]">
                    Các mẫu KTV bạn chạm nút Lưu sẽ xuất hiện tại đây
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeExploreTab('discover')}
                  className="px-3 py-1 rounded-xl bg-white border border-[#1bd7d2] text-[11.5px] font-bold text-[#16ada8] hover:bg-[#effbfb] shadow-2xs cursor-pointer shrink-0 transition-colors"
                >
                  + Khám phá
                </button>
              </div>
            ) : (
              /* Stories Strip ("Khoảnh khắc KTV") + Topic Chips + View Switcher */
              <div className="bg-white pt-3 pb-3 border-b border-[#EDF5F5]">
                <div className="px-4 flex items-center gap-3 overflow-x-auto no-scrollbar">
                  {TECHNICIANS.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStoryTechId(t.id)}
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
                      <span className="text-[11px] font-semibold text-[#2C3F44] max-w-[60px] truncate">
                        {idx === 0 ? 'Tin mới' : t.name}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Compact Topic Chips + View Toggle */}
                <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setExploreViewMode('video')}
                    className="px-3 py-2 rounded-xl bg-white border border-[#1bd7d2] text-[11px] font-bold text-[#16ada8] hover:bg-[#effbfb] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Thước phim</span>
                  </button>
                  {EXPLORE_TOPICS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setActiveTopic(t.tag);
                        onNavigate('C17');
                      }}
                      className="px-3 py-2 rounded-xl bg-white border border-[#1bd7d2]/60 hover:border-[#1bd7d2] hover:bg-[#effbfb] text-[11px] font-semibold text-[#16ada8] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 transition-colors"
                    >
                      <Hash className="w-3 h-3 text-[#1bd7d2]" />
                      <span>{t.tag.replace('#', '')}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State for Yêu thích / Theo dõi */}
            {displayedPosts.length === 0 ? (
              <div className="mx-4 p-7 rounded-[24px] bg-white text-center space-y-3 shadow-2xs">
                {exploreTab === 'collected' ? (
                  <Star className="w-8 h-8 fill-[#FFB300] text-[#FFB300] mx-auto" />
                ) : (
                  <Heart className="w-8 h-8 fill-[#ff2442] text-[#ff2442] mx-auto" />
                )}
                <p className="text-[14px] font-bold text-[#111C1E]">
                  {exploreTab === 'collected'
                    ? 'Chưa có bài viết yêu thích nào'
                    : 'Bạn chưa theo dõi KTV nào'}
                </p>
                <p className="text-[12px] text-[#60767B]">
                  {exploreTab === 'collected'
                    ? 'Chạm biểu tượng Lưu trên bài viết của KTV để lưu lại tại đây.'
                    : 'Chạm Theo dõi trên hồ sơ hoặc bài viết KTV để cập nhật mẫu mới.'}
                </p>
                <button
                  type="button"
                  onClick={() => onChangeExploreTab('discover')}
                  className="px-4 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12.5px] font-bold cursor-pointer transition-colors"
                >
                  Khám phá ngay
                </button>
              </div>
            ) : (
              /* Editorial Bento Portfolio Cards */
              <div className="px-4 space-y-4">
                {displayedPosts.map((post, idx) => {
                  const tech = getTech(post.techId);
                  const pkg = getLinkedOption(post.linkedOptionId);
                  const isLiked = !!likedPosts[post.id];
                  const isSaved = !!savedPosts[post.id];
                  const extraPhotos = (tech?.works ?? [])
                    .map((w) => w.imageUrl)
                    .filter((u): u is string => !!u && u !== post.imageUrl);
                  const sideTop = extraPhotos[0] ?? tech?.avatarUrl ?? post.imageUrl;
                  const sideBottom = extraPhotos[1] ?? pkg.imageUrl ?? post.imageUrl;
                  const showBento = idx % 2 === 0 || extraPhotos.length > 0;

                  return (
                    <motion.article
                      key={post.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: idx * 0.04 }}
                      className="rounded-[26px] bg-white p-4 shadow-[0_8px_28px_-12px_rgba(17,28,30,0.1)] space-y-3"
                    >
                      {/* Author Header */}
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectTech(post.techId);
                            onNavigate('C09');
                          }}
                          className="flex items-center gap-3 min-w-0 cursor-pointer"
                        >
                          <TechAvatar
                            initials={post.techName.slice(0, 2).toUpperCase()}
                            imageUrl={tech?.avatarUrl}
                            size="sm"
                          />
                          <div className="text-left min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="text-[13.5px] font-bold text-[#111C1E] truncate">
                                {post.techName}
                              </span>
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                            </div>
                            <p className="text-[11px] text-[#7A9095]">
                              {tech?.specialtyLabel ?? 'Làm đẹp'} · ★ {tech?.rating ?? 4.9} ·{' '}
                              {post.distanceKm} km
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveTopic(post.topic);
                            onNavigate('C17');
                          }}
                          className="px-3 py-1 rounded-xl bg-[#F2F8F8] text-[10.5px] font-semibold text-[#16ada8] shrink-0 cursor-pointer"
                        >
                          {post.topic}
                        </button>
                      </div>

                      {/* Multi-Photo 1+2 Bento Collage OR Crisp Full Look */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          onSelectPost(post);
                          onNavigate('C16');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            onSelectPost(post);
                            onNavigate('C16');
                          }
                        }}
                        className="cursor-pointer group"
                      >
                        {showBento ? (
                          <div className="grid grid-cols-3 gap-2 rounded-[18px] overflow-hidden">
                            <div className="col-span-2 h-48 bg-[#f9f9f9] overflow-hidden">
                              <img
                                src={post.imageUrl}
                                alt={post.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                            </div>
                            <div className="col-span-1 flex flex-col gap-2 h-48">
                              <div className="flex-1 bg-[#f9f9f9] overflow-hidden">
                                <img
                                  src={sideTop}
                                  alt={post.techName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="relative flex-1 bg-[#f9f9f9] overflow-hidden">
                                <img
                                  src={sideBottom}
                                  alt={pkg.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-xs text-[9.5px] font-bold text-white">
                                  +{Math.max(1, (tech?.works.length ?? 2) - 1)} ảnh
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-52 w-full rounded-[18px] bg-[#f9f9f9] overflow-hidden">
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                        )}

                        {/* Full Readable Title & Story */}
                        <div className="pt-3 space-y-1">
                          <h3 className="text-[14.5px] font-extrabold text-[#111C1E] leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-[12.5px] text-[#566E74] leading-relaxed">
                            {post.summary}
                          </p>
                        </div>
                      </div>

                      {/* Interactive Social Bar (Like + Save -> Yêu thích + Instant Book CTA) */}
                      <div className="pt-2 border-t border-[#F1F7F7] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.84 }}
                            onClick={() => onToggleLikePost(post.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-bold text-[#455C61] cursor-pointer"
                          >
                            <Heart
                              className={`w-4.5 h-4.5 ${
                                isLiked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-[#455C61]'
                              }`}
                            />
                            <span className="tabular-nums">
                              {post.likes + (isLiked ? 1 : 0)}
                            </span>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.86 }}
                            onClick={() => onToggleSavePost(post.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-bold cursor-pointer"
                          >
                            <Star
                              className={`w-4.5 h-4.5 ${
                                isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-[#455C61]'
                              }`}
                            />
                            <span className={isSaved ? 'text-[#16ada8]' : 'text-[#60767B]'}>
                              {isSaved ? 'Đã lưu' : 'Lưu'}
                            </span>
                          </motion.button>

                          <button
                            type="button"
                            onClick={() => onToast('Đã sao chép liên kết mẫu làm đẹp')}
                            className="cursor-pointer text-[#455C61]"
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() =>
                            onStartBookFromExplore(
                              post.linkedCategory,
                              pkg.id,
                              post.techId
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[11.5px] font-bold inline-flex items-center gap-1 cursor-pointer shadow-2xs whitespace-nowrap transition-colors"
                        >
                          <span>Đặt lịch · {Math.round(pkg.price / 1000)}K</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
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
                    {activeStoryTech.name}
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1BD7D2]" />
                  </p>
                  <p className="text-[11px] text-white/75">
                    {activeStoryTech.earliestSlot} · {activeStoryTech.distanceKm} km
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStoryTechId(null)}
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
                  <Sparkles className="w-3 h-3 text-[#1bd7d2]" />
                  {activeStoryTech.works[0]?.title ?? activeStoryTech.specialtyLabel}
                </span>
                <p className="text-[13px] text-white/90 leading-relaxed">
                  {activeStoryTech.bio}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStoryTechId(null);
                      onSelectTech(activeStoryTech.id);
                      onNavigate('C09');
                    }}
                    className="flex-1 h-11 rounded-[20px] bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[13px] font-bold cursor-pointer transition-colors"
                  >
                    Xem hồ sơ & Đặt lịch
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // C16: Chi tiết bài viết xu hướng (/pages/map/trendsDetail/index — không có bình luận, bấm Lưu về tab Yêu thích)
  if (screenId === 'C16') {
    const isLiked = !!likedPosts[selectedPost.id];
    const isSaved = !!savedPosts[selectedPost.id];
    const isFollowed = !!followedTechs[selectedPost.techId];
    const linkedPkg =
      ALL_SERVICE_OPTIONS.find((o) => o.id === selectedPost.linkedOptionId) ??
      ALL_SERVICE_OPTIONS[0];
    const postTech = TECHNICIANS.find((t) => t.id === selectedPost.techId);

    return (
      <div className="flex flex-col h-full bg-white">
        <MobilePageHeader title="Chi tiết xu hướng" onBack={onBack} />
        <div className="flex-1 overflow-y-auto pb-6">
          {/* Pinned Artist Bar (Avatar + Name + Distance + Follow) */}
          <div className="px-4 py-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectTech(selectedPost.techId);
                onNavigate('C09');
              }}
              className="flex items-center gap-3 min-w-0 cursor-pointer"
            >
              <TechAvatar
                initials={selectedPost.techName.slice(0, 2).toUpperCase()}
                imageUrl={postTech?.avatarUrl}
                size="sm"
              />
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-[13.5px] font-bold text-[#111C1E] truncate">
                    {selectedPost.techName}
                  </p>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16ADA8] shrink-0" />
                </div>
                <p className="text-[11px] text-[#7A9095]">
                  Cách bạn {selectedPost.distanceKm} km
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onToggleFollowTech(selectedPost.techId)}
              className={`px-3 py-1 rounded-xl text-[11.5px] font-bold shrink-0 cursor-pointer transition-colors ${
                isFollowed
                  ? 'bg-white border border-[#1bd7d2] text-[#16ada8] hover:bg-[#effbfb]'
                  : 'bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white'
              }`}
            >
              {isFollowed ? '✓ Đang theo dõi' : '+ Theo dõi'}
            </button>
          </div>

          {/* Edge-to-Edge Bright Lookbook Media */}
          <div className="relative aspect-[4/3] w-full bg-[#F2F8F8] overflow-hidden">
            <img
              src={selectedPost.imageUrl}
              alt={selectedPost.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Interactive Meta Actions (Like + Save -> Yêu thích, NO comments) */}
          <div className="px-4 pt-3 pb-2 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => onToggleLikePost(selectedPost.id)}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isLiked ? 'fill-[#ff2442] text-[#ff2442]' : 'text-[#2C3F44]'
                  }`}
                />
                <span className="text-[13px] font-bold text-[#111C1E] tabular-nums">
                  {selectedPost.likes + (isLiked ? 1 : 0)}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => onToggleSavePost(selectedPost.id)}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <Star
                  className={`w-5 h-5 ${
                    isSaved ? 'fill-[#FFB300] text-[#FFB300]' : 'text-[#2C3F44]'
                  }`}
                />
                <span
                  className={`text-[13px] font-bold ${
                    isSaved ? 'text-[#16ada8]' : 'text-[#111C1E]'
                  }`}
                >
                  {isSaved ? 'Đã lưu' : 'Lưu yêu thích'}
                </span>
              </motion.button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('C17')}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#16ada8] cursor-pointer"
            >
              <Hash className="w-3.5 h-3.5 text-[#ff2442]" />
              <span>{selectedPost.topic.replace('#', '')}</span>
            </button>
          </div>

          {/* Shortcut Banner when Saved -> jump straight to Yêu thích tab */}
          {isSaved && (
            <div className="px-4 pb-2">
              <button
                type="button"
                onClick={() => {
                  onChangeExploreTab('collected');
                  onNavigate('C15');
                }}
                className="w-full px-4 py-2 rounded-xl bg-[#EFFBFB] text-[12px] font-bold text-[#16ada8] flex items-center justify-between cursor-pointer"
              >
                <span>Đã lưu vào danh sách Yêu thích của bạn</span>
                <span>Xem mục Yêu thích ›</span>
              </button>
            </div>
          )}

          {/* Editorial Title & Description */}
          <div className="px-4 pb-4 space-y-2 border-b border-[#F0F6F6]">
            <h2 className="text-[16px] font-extrabold text-[#111C1E] leading-snug">
              {selectedPost.title}
            </h2>
            <p className="text-[13px] text-[#566E74] leading-relaxed">
              {selectedPost.summary}
            </p>
            <p className="text-[11px] text-[#80959A]">Đăng ngày 27/11/2026</p>
          </div>

          {/* Bookable Service Card */}
          <div className="px-4 pt-4">
            <div className="p-4 rounded-[20px] bg-[#F6FAFA] flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#16ada8]">
                  <Tag className="w-3 h-3 text-[#ff2442]" />
                  Dịch vụ tương ứng
                </span>
                <p className="text-[13.5px] font-bold text-[#111C1E] truncate">
                  {linkedPkg.name}
                </p>
                <p className="text-[13.5px] font-extrabold text-[#ff2442] tabular-nums">
                  {formatVnd(linkedPkg.price)} · {linkedPkg.durationMin} phút
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() =>
                  onStartBookFromExplore(
                    selectedPost.linkedCategory,
                    linkedPkg.id,
                    selectedPost.techId
                  )
                }
                className="px-4 py-3 rounded-xl bg-[#1bd7d2] hover:bg-[#1bd7d2] text-white text-[12px] font-bold shrink-0 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
              >
                Đặt lịch ngay
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // C17: Chủ đề khám phá
  return (
    <div className="flex flex-col h-full bg-[#F6FAFA]">
      <MobilePageHeader title="Chủ đề nổi bật" onBack={onBack} />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="p-4 rounded-[22px] bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] text-white shadow-sm">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5" />
            <h2 className="text-[16px] font-extrabold">{activeTopic}</h2>
          </div>
          <p className="mt-1 text-[12px] opacity-90">
            Cộng đồng yêu thích làm đẹp Vavarise · Cập nhật hàng ngày
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {EXPLORE_POSTS.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => {
                onSelectPost(post);
                onNavigate('C16');
              }}
              className="rounded-[20px] bg-white shadow-[0_6px_22px_-8px_rgba(17,28,30,0.08)] overflow-hidden text-left cursor-pointer group"
            >
              <div className="relative h-28 w-full bg-[#f9f9f9] overflow-hidden">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute bottom-1.5 left-2 px-2 py-0.5 rounded-full bg-black/45 backdrop-blur-xs text-[9.5px] font-semibold text-white">
                  {post.topic}
                </span>
              </div>
              <div className="p-3">
                <p className="text-[12px] font-bold text-[#111C1E] line-clamp-2">
                  {post.title}
                </p>
                <p className="mt-1 text-[11px] text-[#60767B]">
                  {post.techName} · {post.distanceKm} km
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
