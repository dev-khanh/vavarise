import React from 'react';
import { ArrowLeft, CheckCircle2, Menu } from 'lucide-react';
import { CategoryKey } from '../../types/app';
import catNailsProduct from '../../assets/images/cat_nails_product.jpg';
import catEyelashProduct from '../../assets/images/cat_eyelash_product.jpg';
import catMakeupProduct from '../../assets/images/cat_makeup_product.jpg';
import catSpaProduct from '../../assets/images/cat_spa_product.jpg';
import catNailsOrig from '../../assets/images/cat_nails_orig.jpg';
import catEyelashOrig from '../../assets/images/cat_eyelash_orig.jpg';
import catMakeupOrig from '../../assets/images/cat_makeup_orig.jpg';
import catSpaOrig from '../../assets/images/cat_spa_orig.jpg';

export const VavaBrandLogo: React.FC<{
  variant?: 'long' | 'mark' | 'square';
  className?: string;
}> = ({ variant = 'long', className = '' }) => {
  if (variant === 'square') {
    return (
      <img
        src="/assets/aistudio/vavarise1024_1dd1e03c.png"
        alt="Vavarise"
        referrerPolicy="no-referrer"
        className={`rounded-2xl object-cover ${className}`}
      />
    );
  }
  if (variant === 'mark') {
    return (
      <img
        src="/assets/aistudio/vavarise_bc390355.svg"
        alt="Vavarise"
        referrerPolicy="no-referrer"
        className={`object-contain ${className}`}
      />
    );
  }
  return (
    <img
      src="/vavarise/logo-long.svg"
      alt="vavarise"
      referrerPolicy="no-referrer"
      className={`object-contain ${className}`}
    />
  );
};

export const MobilePageHeader: React.FC<{
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  tealMode?: boolean;
  capsuleControls?: boolean;
}> = ({
  title,
  onBack,
  rightSlot,
  tealMode = false,
  capsuleControls = false,
}) => {
  return (
    <header
      className={`sticky top-0 z-30 px-4 h-[52px] flex items-center justify-between gap-2 shrink-0 ${
        tealMode
          ? 'bg-gradient-to-r from-[#1bd7d2] to-[#16ada8] text-white'
          : 'bg-white/95 backdrop-blur-md border-b border-[#E3F1F0] text-[#17252A]'
      }`}
    >
      <div className="flex items-center min-w-[44px]">
        {onBack &&
          (capsuleControls ? (
            <div
              className={`inline-flex items-center rounded-full h-8 px-1 border ${
                tealMode
                  ? 'border-white/35 bg-white/15 text-white'
                  : 'border-[#D4E9E8] bg-[#f9f9f9] text-[#17252A]'
              }`}
            >
              <button
                type="button"
                onClick={onBack}
                aria-label="Quay lại"
                className="w-7 h-7 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <span
                className={`w-[1px] h-3.5 ${tealMode ? 'bg-white/30' : 'bg-[#CFE5E4]'}`}
                aria-hidden="true"
              />
              <span className="w-7 h-7 flex items-center justify-center opacity-80">
                <Menu className="w-3.5 h-3.5" />
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={onBack}
              aria-label="Quay lại"
              className={`w-10 h-10 -ml-1.5 rounded-[20px] flex items-center justify-center cursor-pointer transition-colors ${
                tealMode ? 'hover:bg-white/15 text-white' : 'hover:bg-[#EFFBFB] text-[#17252A]'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ))}
      </div>

      <h1 className="text-[15px] font-bold truncate text-center flex-1">
        {title}
      </h1>

      <div className="flex items-center justify-end min-w-[44px]">
        {rightSlot}
      </div>
    </header>
  );
};

export const CATEGORY_ICON_PHOTOS: Record<CategoryKey, string> = {
  nails: catNailsProduct,
  eyelash: catEyelashProduct,
  makeup: catMakeupProduct,
  spa: catSpaProduct,
};

const CATEGORY_ICON_ASSETS: Record<
  CategoryKey,
  { src: string; ring: string }
> = {
  nails: {
    src: catNailsOrig,
    ring: 'border-[#eeeeee]',
  },
  eyelash: {
    src: catEyelashOrig,
    ring: 'border-[#eeeeee]',
  },
  makeup: {
    src: catMakeupOrig,
    ring: 'border-[#F7DFD0]',
  },
  spa: {
    src: catSpaOrig,
    ring: 'border-[#eeeeee]',
  },
};

export const CategoryIconArt: React.FC<{
  category: CategoryKey;
  size?: number;
  fullWidth?: boolean;
}> = ({ category, size = 34, fullWidth = false }) => {
  const asset = CATEGORY_ICON_ASSETS[category] ?? CATEGORY_ICON_ASSETS.spa;
  return (
    <div
      style={fullWidth ? undefined : { width: size, height: size }}
      className={`${
        fullWidth ? 'w-full aspect-square' : ''
      } rounded-[14px] overflow-hidden shrink-0 border ${asset.ring} bg-[#EFFBFB] shadow-[0_6px_14px_-8px_rgba(23,37,42,0.28)] ring-1 ring-inset ring-black/5`}
      aria-hidden="true"
    >
      <img
        src={asset.src}
        alt=""
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
};

export const ServiceArtworkCard: React.FC<{
  palette: 'teal' | 'orange' | 'duo';
  label: string;
  imageUrl?: string;
  heightClass?: string;
}> = ({ palette, label, imageUrl, heightClass = 'h-32' }) => {
  const bg =
    palette === 'orange'
      ? 'from-[#FF8238] via-[#ff2442] to-[#ff2442]'
      : palette === 'duo'
        ? 'from-[#1BD7D2] via-[#16ADA8] to-[#ff2442]'
        : 'from-[#1BD7D2] via-[#16ADA8] to-[#0E8380]';

  return (
    <div
      className={`relative w-full ${heightClass} rounded-2xl bg-gradient-to-br ${bg} overflow-hidden flex flex-col justify-end p-3 text-white`}
    >
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt={label}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#112024]/80 via-[#112024]/20 to-transparent"
            aria-hidden="true"
          />
        </>
      ) : (
        <svg
          className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
          viewBox="0 0 220 140"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-10 95C35 65 85 125 140 88C185 58 210 75 235 60V150H-10V95Z"
            fill="white"
          />
          <circle cx="178" cy="30" r="26" stroke="white" strokeWidth="2" />
        </svg>
      )}

      <p className="relative z-10 text-[12px] font-bold leading-snug drop-shadow-sm line-clamp-2">
        {label}
      </p>
    </div>
  );
};

export const TechAvatar: React.FC<{
  initials: string;
  imageUrl?: string;
  verified?: boolean;
  size?: 'sm' | 'md' | 'lg';
  portrait?: boolean; // 3:4 instead of square (md only)
}> = ({ initials, imageUrl, verified = true, size = 'md', portrait = false }) => {
  const dim =
    portrait && size === 'md'
      ? 'w-[42px] h-14 text-[13px]'
      : size === 'lg'
      ? 'w-14 h-14 text-[16px]'
      : size === 'sm'
        ? 'w-9 h-9 text-[12px]'
        : 'w-11 h-11 text-[13px]';

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={`${dim} ${portrait && size === 'md' ? 'rounded-[10px]' : 'rounded-2xl'} bg-gradient-to-br from-[#1bd7d2] to-[#16ada8] text-white font-extrabold flex items-center justify-center shadow-sm overflow-hidden`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={initials}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top"
          />
        ) : (
          initials
        )}
      </div>
      {verified && (
        <VerifiedBadge className="absolute -bottom-1 -right-1 w-4 h-4" />
      )}
    </div>
  );
};

/** Facebook-style verified seal (#0866FF) */
export const VerifiedBadge = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    className={`shrink-0 ${className}`}
    role="img"
    aria-label="Đã xác thực"
  >
    <path
      fill="#0866FF"
      d="M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91c-1.31.67-2.2 1.91-2.2 3.34s.89 2.67 2.2 3.34c-.46 1.39-.21 2.9.8 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.45 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z"
    />
    <path
      d="M7.8 12.4l3 3 5.6-6"
      fill="none"
      stroke="#fff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Filled location pin (replaces lucide MapPin) */
export const LocationFill = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg viewBox="0 0 1024 1024" className={className} fill="currentColor" aria-hidden="true">
    <path d="M512 64C317.92 64 160 221.92 160 416c0 187.36 315.424 520.032 328.832 534.08C494.88 956.448 503.264 960 512 960c.224 0 .48 0 .704 0 8.992 0 17.472-4.192 23.392-10.944l109.216-125.12C790.432 646.176 864 508.928 864 416 864 221.92 706.08 64 512 64zM512 576c-88.384 0-160-71.616-160-160s71.616-160 160-160 160 71.616 160 160S600.384 576 512 576z" />
  </svg>
);

/** Booking journey progress: "Bước n/5 · title" + 5 segments */
export const BookingStepBar = ({
  step,
  title,
  hint,
}: {
  step: 1 | 2 | 3 | 4 | 5;
  title: string;
  hint?: string;
}) => (
  <div className="bg-white px-4 py-3 border-b border-[#E3F1F0] shrink-0">
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <span className="font-extrabold text-[#16ada8]">
          Bước {step}/5 · <span className="text-[#ff2442]">{title}</span>
        </span>
        {hint && (
          <span className="text-[11px] font-semibold text-[#748C92] truncate">{hint}</span>
        )}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`h-1.5 rounded-full transition-colors ${
              n < step
                ? 'bg-[#16ADA8]'
                : n === step
                  ? 'bg-gradient-to-r from-[#1BD7D2] via-[#16ADA8] to-[#ff2442]'
                  : 'bg-[#E6F2F2]'
            }`}
          />
        ))}
      </div>
    </div>
  </div>
);
