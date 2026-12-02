export type ScreenId =
  | 'C01' // Đăng nhập
  | 'C02' // Đăng ký - hồ sơ cá nhân
  | 'C03' // Đăng ký - thông tin cơ bản
  | 'C04' // Trang chủ
  | 'C05' // Chọn địa chỉ dịch vụ
  | 'C06' // Chọn thành phố
  | 'C07' // Tiêu chuẩn dịch vụ
  | 'C08' // Danh sách kỹ thuật viên
  | 'C09' // Hồ sơ nghệ sĩ / KTV
  | 'C11' // Chọn KTV cho đơn đặt
  | 'C14' // Bảng tay nghề
  | 'C15' // Khám phá
  | 'C16' // Chi tiết bài viết
  | 'C17' // Chủ đề khám phá
  | 'C18' // Dịch vụ Làm móng
  | 'C19' // Dịch vụ Trang điểm & Làm tóc
  | 'C20' // Dịch vụ Spa
  | 'C21' // Dịch vụ Nối mi
  | 'C22' // Danh sách gói dịch vụ
  | 'C23' // Chi tiết gói
  | 'C24' // Đánh giá gói
  | 'C25' // Đặt đơn
  | 'C26' // Chọn thời gian dịch vụ
  | 'C27' // Xác nhận đơn hàng
  | 'C28' // Thanh toán
  | 'C29' // Kết quả thanh toán
  | 'C31' // Tất cả đơn hàng
  | 'C32' // Chi tiết đơn hàng
  | 'C33' // Đánh giá đơn
  | 'C34' // Bảo vệ số điện thoại
  | 'C35' // Của tôi (Tài khoản)
  | 'C36' // Thông tin cá nhân
  | 'C37' // Cài đặt
  | 'C38' // Tài khoản & bảo mật
  | 'C39' // Đổi mật khẩu
  | 'C40' // Hủy tài khoản
  | 'C41' // Về chúng tôi
  | 'C42' // Thông tin doanh nghiệp
  | 'C43' // Quản lý địa chỉ
  | 'C44' // Thêm / sửa địa chỉ
  | 'C47' // KTV đang theo dõi
  | 'C49' // Lịch sử xem
  | 'C50' // Đánh giá của tôi
  | 'C58' // Danh sách tin nhắn
  | 'C59' // Trò chuyện 1-1
  | 'C60' // Thông báo hệ thống
  | 'C62' // Mã giảm giá của tôi
  | 'C63' // Chi tiết phiếu ưu đãi
  | 'C64' // Thẻ thành viên VIP
  | 'C65' // Ví tiền
  | 'C66' // Điểm thưởng
  | 'C67' // Nạp tiền ví
  | 'C68' // Lịch sử nạp tiền
  | 'C69' // Điểm danh hàng ngày
  | 'C70' // Mời bạn bè
  | 'C71' // Khu ưu đãi
  | 'C73' // Tuyển dụng KTV
  | 'C74' // Câu hỏi thường gặp (FAQ)
  | 'C75' // Điều khoản & Chính sách
  | 'S00' // SVC: Đăng nhập Kỹ thuật viên
  | 'S01' // SVC: Danh sách đơn đặt
  | 'S02' // SVC: Chi tiết đơn & Check-in
  | 'S03' // SVC: Ví thu nhập KTV
  | 'S04' // SVC: Rút tiền Ngân hàng (chỉ Bank, bỏ ví điện tử)
  | 'S05' // SVC: Lịch sử rút tiền
  | 'S06' // SVC: Danh sách ngân hàng liên kết
  | 'S07' // SVC: Thêm tài khoản ngân hàng
  | 'S08' // SVC: Lịch làm việc & Cự ly
  | 'S09' // SVC: Hồ sơ KTV & SOS
  | 'S10' // SVC: Chat với Khách hàng
  | 'S11' // SVC: Đăng ký KTV mới
  | 'S12' // SVC: Xác minh hồ sơ KTV (masterAuth)
  | 'S13' // SVC: Cài đặt hệ thống KTV
  | 'S14' // SVC: Thông tin cá nhân & Đổi ảnh
  | 'S15' // SVC: Đổi mật khẩu & Quên mật khẩu KTV
  | 'S16' // SVC: Bù đơn & Thêm dịch vụ/giờ
  | 'S17' // SVC: Hộp thư khách & Thông báo chung
  | 'S18' // SVC: Đội kết nối hỗ trợ CSKH
  | 'S19' // SVC: Đánh giá khách & Phản hồi từ khách
  | 'S20' // SVC: Cộng đồng & Đăng bài kỹ thuật
  | 'S21' // SVC: Quản lý & Phát mã giảm giá KTV
  | 'S22' // SVC: Danh sách đen khách hàng
  | 'S23' // SVC: Trạng thái duyệt & Nâng cấp Nhà cung cấp
  | 'S24' // SVC: Nhãn cá tính KTV
  | 'S25' // SVC: Dịch vụ KTV & Địa chỉ hoạt động
  | 'S26' // SVC: Quy tắc KTV, FAQ, Về chúng tôi & Ngôn ngữ
  | 'S27' // SVC: Ví Hoa hồng & Nạp tiền KTV
  | 'S28'; // SVC: Tiếp thị, Phân phối, VIP & Bảng xếp hạng

export type AppRole = 'cus' | 'svc';

export type PopupId =
  | 'none'
  | 'P01' // Chọn nhanh gói trang chủ
  | 'P02' // Chọn ngôn ngữ
  | 'P03' // Lọc dịch vụ KTV
  | 'P04' // Lọc khung giờ KTV
  | 'P05' // Sắp xếp KTV
  | 'P06' // Phương thức di chuyển (Taxi/Bus)
  | 'P07' // Cam kết dịch vụ
  | 'P08' // Quy cách gói dịch vụ
  | 'P09' // Tính toán hoàn tiền khi hủy
  | 'P10' // Thêm thời gian phục vụ
  | 'P11'; // Giới thiệu sản phẩm

export type BottomTabId = 'C04' | 'C08' | 'C15' | 'C58' | 'C35';
export type SvcBottomTabId = 'S01' | 'S03' | 'S20' | 'S17' | 'S09';

export type CategoryKey = 'nails' | 'eyelash' | 'makeup' | 'spa';

export type LanguageCode = 'vi-VN' | 'en-US' | 'zh-CN' | 'zh-TW';

export interface ServiceOption {
  id: string;
  name: string;
  durationMin: number;
  price: number;
  specLabel: string;
  desc: string;
  tag?: string;
  imageUrl?: string;
}

export interface ServiceGroup {
  id: string;
  title: string;
  required?: boolean;
  items: ServiceOption[];
}

export interface ServiceCategoryConfig {
  key: CategoryKey;
  screenId: ScreenId;
  name: string;
  shortDesc: string;
  coverImageUrl?: string;
  tabs: { id: string; label: string }[];
  groups: Record<string, ServiceGroup[]>;
}

export interface Technician {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  specialty: CategoryKey;
  specialtyLabel: string;
  verified: boolean;
  rating: number;
  reviewCount: number;
  completedOrders: number;
  likes: number;
  distanceKm: number;
  earliestSlot: string;
  bio: string;
  skills: string[];
  works: {
    id: string;
    title: string;
    category: string;
    likes: number;
    palette: 'teal' | 'orange' | 'duo';
    imageUrl?: string;
  }[];
  reviews: {
    id: string;
    author: string;
    rating: number;
    date: string;
    comment: string;
  }[];
}

export interface AddressItem {
  id: string;
  label: string;
  tag: 'Nhà' | 'Công ty' | 'Khác';
  city: string;
  detail: string;
  contactName: string;
  phone: string;
  isDefault: boolean;
}

export interface ExplorePost {
  id: string;
  title: string;
  topic: string;
  techId: string;
  techName: string;
  distanceKm: number;
  likes: number;
  liked?: boolean;
  palette: 'teal' | 'orange' | 'duo';
  imageUrl?: string;
  summary: string;
  linkedCategory: CategoryKey;
  linkedOptionId: string;
}

export interface CouponItem {
  id: string;
  title: string;
  code: string;
  discountAmount: number;
  minOrder: number;
  expiry: string;
  categoryLabel: string;
  desc: string;
  used?: boolean;
}

export type OrderStatusKey = 'pending' | 'active' | 'review' | 'done' | 'cancelled';

export interface OrderItem {
  id: string;
  code: string;
  serviceName: string;
  category: CategoryKey;
  techId: string;
  techName: string;
  scheduleDate: string;
  scheduleTime: string;
  addressLabel: string;
  status: OrderStatusKey;
  statusLabel: string;
  safetyPin: string;
  note: string;
  packageTotal: number;
  discount: number;
  travelFee: number;
  depositPaid: number;
  remainingCash: number;
  paymentMethod: string;
  createdAt: string;
  extraMinutes: number;
  extraFee: number;
  reviewed?: boolean;
  startedAt?: string;
  movingAt?: string;
  arrivedAt?: string;
  endedAt?: string;
  durationMinutes?: number;
  isOperationLocked?: boolean;
  ruleEvents?: OrderRuleEvent[];
}

export interface OrderRuleEvent {
  id: string;
  step: 'move' | 'arrive' | 'start' | 'end';
  timeLabel: string;
  severity: 'ok' | 'warning' | 'violation' | 'blocked';
  title: string;
  detail: string;
  adminRuleNote?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  type: 'order' | 'promo' | 'system';
}

export interface ChatThreadMessage {
  id: string;
  sender: 'cus' | 'svc';
  kind: 'text' | 'image' | 'product' | 'order';
  text?: string;
  label?: string;
  metaPrimary?: string;
  metaSecondary?: string;
  time: string;
  read: boolean;
}

export interface ChatConversation {
  techId: string;
  techName: string;
  techInitials: string;
  lastTime: string;
  unread: number;
  messages: ChatThreadMessage[];
}

export interface BookingDraft {
  category: CategoryKey;
  selectedPackage: ServiceOption;
  selectedAddons: ServiceOption[];
  selectedMonthIndex?: number;
  selectedDateIndex: number;
  selectedPeriod: 'early' | 'morning' | 'afternoon' | 'evening';
  selectedTime: string;
  techId: string;
  addressId: string;
  travelMethod: 'taxi' | 'bus';
  travelDistanceKm: number;
  couponId: string | null;
  note: string;
  paymentChannel: 'wallet' | 'full' | 'deposit' | 'cash';
}

export interface FlowModuleGroup {
  id: string;
  title: string;
  subtitle: string;
  screens: {
    id: ScreenId;
    code: string;
    name: string;
  }[];
}

export interface CountryDialCode {
  code: string;
  country: string;
  iso: string;
}

export interface SvcBankCard {
  id: string;
  bankCode: string;
  bankName: string;
  shortName: string;
  accountNumber: string;
  holderName: string;
  isDefault: boolean;
}

export interface SvcWithdrawRecord {
  id: string;
  amount: number;
  fee: number;
  netAmount: number;
  bankShortName: string;
  accountLast4: string;
  holderName: string;
  status: 'success' | 'pending' | 'rejected';
  statusLabel: string;
  createdAt: string;
}

export interface SvcIncomeEntry {
  id: string;
  orderCode: string;
  serviceName: string;
  grossAmount: number;
  platformFee: number;
  taxAmount: number;
  netAmount: number;
  time: string;
}

export interface GoongPlaceSuggestion {
  id: string;
  label: string;
  detail: string;
  district: string;
  xPercent: number;
  yPercent: number;
  distanceKm: number;
}

export interface SvcCouponItem {
  id: string;
  title: string;
  discountAmount: number;
  minOrder: number;
  totalQty: number;
  claimedQty: number;
  timeWindow: string;
  validRange: string;
  status: 'active' | 'pending' | 'expired';
}

export interface SvcMomentPost {
  id: string;
  authorName: string;
  authorInitials: string;
  time: string;
  topic: string;
  content: string;
  tags: string[];
  likes: number;
  liked?: boolean;
  comments: { id: string; author: string; text: string; time: string }[];
  imageUrl?: string;
}

export interface SvcServiceItem {
  id: string;
  category: CategoryKey;
  categoryLabel: string;
  name: string;
  durationMin: number;
  price: number;
  enabled: boolean;
  imageUrl?: string;
}

export interface SvcBlacklistGuest {
  id: string;
  name: string;
  phoneMasked: string;
  reason: string;
  date: string;
}

export interface SvcTeamMember {
  id: string;
  name: string;
  tier: 'direct' | 'indirect';
  ordersCount: number;
  commissionEarned: number;
  joinedAt: string;
}
