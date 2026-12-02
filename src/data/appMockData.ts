import {
  AddressItem,
  AppNotification,
  ChatConversation,
  CountryDialCode,
  CouponItem,
  ExplorePost,
  FlowModuleGroup,
  GoongPlaceSuggestion,
  OrderItem,
  ServiceCategoryConfig,
  ServiceOption,
  SvcBankCard,
  SvcBlacklistGuest,
  SvcCouponItem,
  SvcIncomeEntry,
  SvcMomentPost,
  SvcServiceItem,
  SvcTeamMember,
  SvcWithdrawRecord,
  Technician,
} from '../types/app';
import nailsPhoto from '../assets/images/service_nails_home_1795228989171.jpg';
import eyelashPhoto from '../assets/images/service_eyelash_home_1795228989129.jpg';
import makeupPhoto from '../assets/images/service_makeup_home_1795228989542.jpg';
import spaPhoto from '../assets/images/service_spa_home_1795228989264.jpg';
import partnerPhoto from '../assets/images/service_partner_tech_1795228989211.jpg';

export const VAVA_PRODUCT_PHOTOS = {
  nails: nailsPhoto,
  eyelash: eyelashPhoto,
  makeup: makeupPhoto,
  spa: spaPhoto,
  partner: partnerPhoto,
};

export const APP_LANGUAGES = [
  { code: 'vi-VN' as const, label: 'Tiếng Việt', region: 'Việt Nam' },
  { code: 'en-US' as const, label: 'English', region: 'International' },
  { code: 'zh-CN' as const, label: '简体中文', region: 'China' },
  { code: 'zh-TW' as const, label: '繁體中文', region: 'Taiwan' },
];

export const POPULAR_CITIES = [
  'Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Bình Dương',
  'Cần Thơ',
  'Nha Trang',
  'Hải Phòng',
  'Biên Hòa',
];

export const ALL_CITIES_AZ = [
  { letter: 'B', cities: ['Bà Rịa - Vũng Tàu', 'Bắc Ninh', 'Biên Hòa', 'Bình Dương'] },
  { letter: 'C', cities: ['Cần Thơ', 'Cam Ranh'] },
  { letter: 'Đ', cities: ['Đà Lạt', 'Đà Nẵng', 'Đồng Nai'] },
  { letter: 'H', cities: ['Hà Nội', 'Hải Phòng', 'Hồ Chí Minh', 'Huế'] },
  { letter: 'N', cities: ['Nha Trang', 'Ninh Bình'] },
  { letter: 'Q', cities: ['Quy Nhơn', 'Quảng Ninh'] },
];

export const SERVICE_CATEGORIES: ServiceCategoryConfig[] = [
  {
    key: 'nails',
    screenId: 'C18',
    name: 'Làm móng',
    shortDesc: 'Sơn gel, úp móng, đắp gel tại nhà',
    coverImageUrl: nailsPhoto,
    tabs: [
      { id: 'hands', label: 'Móng tay' },
      { id: 'feet', label: 'Móng chân' },
    ],
    groups: {
      hands: [
        {
          id: 'nails-base',
          title: '1. Chọn gói chính (chọn 1)',
          required: true,
          items: [
            {
              id: 'nail-real',
              name: 'Sơn gel móng thật Hàn Quốc',
              durationMin: 55,
              price: 280000,
              specLabel: 'Sơn gel bóng cao cấp + dưỡng da tay',
              desc: 'Làm sạch da, tạo form móng chuẩn, sơn 3 lớp gel cao cấp bền màu 3 tuần.',
              tag: 'Phổ biến',
            },
            {
              id: 'nail-tip',
              name: 'Móng úp thiết kế tự nhiên',
              durationMin: 75,
              price: 380000,
              specLabel: 'Form hạnh nhân / vuông ngắn · Sơn gel',
              desc: 'Úp form móng siêu mỏng nhẹ ôm sát móng thật, kèm sơn gel tùy chọn.',
              tag: 'Đặt nhiều',
            },
            {
              id: 'nail-gel',
              name: 'Đắp gel nối dài sang trọng',
              durationMin: 95,
              price: 490000,
              specLabel: 'Builder Gel chịu lực · Tặng 2 ngón ẩn xà cừ',
              desc: 'Tạo độ dài và độ cong C-curve hoàn hảo, chắc khỏe không gãy.',
            },
            {
              id: 'nail-acrylic',
              name: 'Đắp bột dáng châu Âu',
              durationMin: 110,
              price: 560000,
              specLabel: 'Bột cao cấp không mùi · Bền 4-5 tuần',
              desc: 'Phù hợp dáng móng dài cá tính hoặc đính đá nghệ thuật cầu kỳ.',
            },
          ],
        },
        {
          id: 'nails-addon',
          title: '2. Dịch vụ đi kèm',
          items: [
            {
              id: 'addon-remove',
              name: 'Phá gel / Tháo móng úp cũ',
              durationMin: 20,
              price: 60000,
              specLabel: 'Ủ tháo dịu nhẹ không mài mỏng móng',
              desc: 'Loại bỏ lớp gel cũ an toàn bằng dung dịch dưỡng ẩm chuyên dụng.',
            },
            {
              id: 'addon-cuticle',
              name: 'Cắt da & Tẩy tế bào chết da tay',
              durationMin: 25,
              price: 90000,
              specLabel: 'Dụng cụ tiệt trùng UV riêng biệt',
              desc: 'Làm sạch sâu khóe móng và ủ kem dưỡng mềm mịn tức thì.',
            },
          ],
        },
        {
          id: 'nails-decor',
          title: '3. Trang trí nghệ thuật',
          items: [
            {
              id: 'decor-cateye',
              name: 'Hiệu ứng mắt mèo kim cương (10 ngón)',
              durationMin: 15,
              price: 110000,
              specLabel: 'Ánh nhũ đa chiều bắt sáng',
              desc: 'Hiệu ứng mắt mèo ánh nhũ mịn sang trọng dưới ánh đèn.',
            },
            {
              id: 'decor-charm',
              name: 'Đính charm / Vẽ French đầu móng',
              durationMin: 20,
              price: 85000,
              specLabel: 'Chọn mẫu cùng KTV tại nhà',
              desc: 'Vẽ nét mảnh tinh tế hoặc đính đá phối charm theo sở thích.',
            },
          ],
        },
      ],
      feet: [
        {
          id: 'feet-base',
          title: '1. Chọn gói móng chân',
          required: true,
          items: [
            {
              id: 'feet-gel',
              name: 'Sơn gel móng chân & Dưỡng gót',
              durationMin: 60,
              price: 320000,
              specLabel: 'Tiệt trùng bồn ngâm + Sơn gel bền màu',
              desc: 'Ngâm thảo mộc, cắt da gọn gàng và sơn gel sáng chân.',
              tag: 'Ưa chuộng',
            },
            {
              id: 'feet-spa',
              name: 'Combo Móng chân + Chà gót hồng',
              durationMin: 80,
              price: 420000,
              specLabel: 'Tẩy tế bào chết + Mặt nạ collagen chân',
              desc: 'Trả lại đôi chân mịn màng cùng màu sơn thời thượng.',
              tag: 'Combo tiết kiệm',
            },
          ],
        },
        {
          id: 'feet-addon',
          title: '2. Chăm sóc & Trang trí chân',
          items: [
            {
              id: 'feet-scrub',
              name: 'Ngâm thảo dược & Massage bắp chân',
              durationMin: 20,
              price: 95000,
              specLabel: 'Tinh dầu sả gừng làm dịu nhức mỏi',
              desc: 'Giảm mỏi bàn chân và làm mềm vùng gót khô ráp.',
            },
            {
              id: 'feet-cateye',
              name: 'Sơn mắt mèo / Đính đá ngón chân',
              durationMin: 15,
              price: 80000,
              specLabel: 'Tỏa sáng tinh tế khi đi sandal',
              desc: 'Hiệu ứng nhũ mịn hoặc đính đá sang trọng cho 2 ngón cái.',
            },
          ],
        },
      ],
    },
  },
  {
    key: 'eyelash',
    screenId: 'C21',
    name: 'Nối mi',
    shortDesc: 'Mi Classic, Volume, Uốn mi Collagen',
    coverImageUrl: eyelashPhoto,
    tabs: [
      { id: 'extend', label: 'Nối Mi' },
      { id: 'lift', label: 'Uốn Mi' },
    ],
    groups: {
      extend: [
        {
          id: 'lash-main',
          title: '1. Gói nối mi chính',
          required: true,
          items: [
            {
              id: 'lash-classic',
              name: 'Nối mi Classic tự nhiên như mi thật',
              durationMin: 75,
              price: 350000,
              specLabel: 'Độ cong C/CC · Sợi mi lụa siêu nhẹ',
              desc: 'Nối 1-1 từng sợi tỉ mỉ, không cộm mắt, phù hợp đi làm hằng ngày.',
              tag: 'Đặt nhiều',
            },
            {
              id: 'lash-anime',
              name: 'Nối mi Thiết kế Douyin / Anime',
              durationMin: 95,
              price: 460000,
              specLabel: 'Tạo tia bắt sáng · Đôi mắt to tròn',
              desc: 'Phối độ dài so le tạo hiệu ứng mắt ướt hiện đại, cuốn hút.',
              tag: 'Xu hướng',
            },
          ],
        },
        {
          id: 'lash-extra',
          title: '2. Dịch vụ thêm',
          items: [
            {
              id: 'lash-remove',
              name: 'Tháo mi cũ bằng kem sáp dịu nhẹ',
              durationMin: 15,
              price: 70000,
              specLabel: 'Không cay mắt · Bảo vệ mi thật',
              desc: 'Làm sạch keo cũ triệt để trước khi nối bộ mi mới.',
            },
          ],
        },
      ],
      lift: [
        {
          id: 'lash-lift-main',
          title: '1. Uốn mi dưỡng chất',
          required: true,
          items: [
            {
              id: 'lash-keratin',
              name: 'Uốn mi Keratin Collagen phủ đen',
              durationMin: 55,
              price: 290000,
              specLabel: 'Giữ độ cong tự nhiên 6–8 tuần',
              desc: 'Phù hợp mi thật dài muốn cong vút tự nhiên không cần nối.',
            },
          ],
        },
      ],
    },
  },
  {
    key: 'makeup',
    screenId: 'C19',
    name: 'Trang điểm & Làm tóc',
    shortDesc: 'Tiệc tối, sự kiện, cô dâu tận nơi',
    coverImageUrl: makeupPhoto,
    tabs: [
      { id: 'party', label: 'Tiệc / Sự kiện' },
      { id: 'bridal', label: 'Cưới' },
    ],
    groups: {
      party: [
        {
          id: 'mu-main',
          title: '1. Gói trang điểm chính',
          required: true,
          items: [
            {
              id: 'mu-party',
              name: 'Trang điểm dự tiệc & Tạo kiểu tóc nhẹ',
              durationMin: 90,
              price: 680000,
              specLabel: 'Mỹ phẩm chính hãng · Kèm mi giả cao cấp',
              desc: 'Lớp nền căng mịn bền màu 12 giờ, tone cam đào hoặc tây sang trọng.',
              tag: 'Được yêu thích',
            },
            {
              id: 'mu-shoot',
              name: 'Trang điểm chụp ảnh Profile / Kỷ yếu',
              durationMin: 80,
              price: 590000,
              specLabel: 'Tone trong trẻo bắt sáng tốt dưới đèn',
              desc: 'Tạo khối tinh tế giúp gương mặt sắc nét trước ống kính.',
            },
          ],
        },
        {
          id: 'mu-hair',
          title: '2. Thêm kiểu tóc & phụ kiện',
          items: [
            {
              id: 'mu-hair-updo',
              name: 'Bới tóc cầu kỳ / Uốn sóng nước',
              durationMin: 30,
              price: 180000,
              specLabel: 'Tặng kèm kẹp tăm & keo giữ nếp',
              desc: 'Tạo kiểu phồng chân tóc và lọn sóng tự nhiên theo trang phục.',
            },
          ],
        },
      ],
      bridal: [
        {
          id: 'mu-bridal-main',
          title: '1. Gói cô dâu tại nhà',
          required: true,
          items: [
            {
              id: 'mu-bride',
              name: 'Trang điểm Cô Dâu lễ gia tiên & Tiệc cưới',
              durationMin: 120,
              price: 1850000,
              specLabel: 'Kèm làm tóc + phụ kiện cài tóc ngọc trai',
              desc: 'Chăm sóc nền da rạng rỡ suốt lễ cưới, hỗ trợ thử tone trước lịch.',
              tag: 'VIP',
            },
          ],
        },
      ],
    },
  },
  {
    key: 'spa',
    screenId: 'C20',
    name: 'Spa',
    shortDesc: 'Massage cổ vai gáy, thư giãn tại nhà',
    coverImageUrl: spaPhoto,
    tabs: [
      { id: 'zone', label: 'Từng vùng' },
      { id: 'full', label: 'Gói' },
      { id: 'couple', label: 'Đôi' },
    ],
    groups: {
      zone: [
        {
          id: 'spa-zone-main',
          title: '1. Gói trị liệu từng vùng',
          required: true,
          items: [
            {
              id: 'spa-neck',
              name: 'Massage cổ vai gáy chuyên sâu',
              durationMin: 60,
              price: 380000,
              specLabel: 'Tinh dầu sả chanh + đá nóng thư giãn',
              desc: 'Giảm đau mỏi tức thì vùng cổ, vai, thắt lưng cho dân văn phòng.',
              tag: 'Top 1',
            },
            {
              id: 'spa-head',
              name: 'Gội đầu dưỡng sinh thảo mộc khô',
              durationMin: 50,
              price: 310000,
              specLabel: 'Ấn huyệt thái dương giảm căng thẳng',
              desc: 'Thư giãn sâu hệ thần kinh, giúp ngủ ngon giấc hơn.',
            },
          ],
        },
        {
          id: 'spa-zone-extra',
          title: '2. Dịch vụ thêm',
          items: [
            {
              id: 'spa-hotstone',
              name: 'Chườm túi thảo dược & Đá nóng vùng lưng',
              durationMin: 20,
              price: 95000,
              specLabel: 'Thảo mộc tự nhiên giữ ấm 45°C',
              desc: 'Tăng tuần hoàn máu và làm dịu vùng cơ căng cứng.',
            },
          ],
        },
      ],
      full: [
        {
          id: 'spa-full-main',
          title: '1. Gói toàn thân tại nhà',
          required: true,
          items: [
            {
              id: 'spa-body-90',
              name: 'Trị liệu toàn thân tinh dầu hữu cơ',
              durationMin: 90,
              price: 550000,
              specLabel: 'Kèm khăn trải dùng 1 lần vô trùng',
              desc: 'Kỹ thuật ấn huyệt kết hợp miết cơ chuẩn spa 5 sao ngay tại phòng bạn.',
              tag: 'Yêu thích',
            },
          ],
        },
      ],
      couple: [
        {
          id: 'spa-couple-main',
          title: '1. Gói thư giãn 2 người',
          required: true,
          items: [
            {
              id: 'spa-duo',
              name: 'Combo 2 KTV Massage thư giãn cùng lúc',
              durationMin: 75,
              price: 980000,
              specLabel: '2 Kỹ thuật viên đồng hành tại nhà',
              desc: 'Trải nghiệm thư giãn riêng tư cùng người thân ngay tại căn hộ.',
            },
          ],
        },
      ],
    },
  },
];

export const ALL_SERVICE_OPTIONS: ServiceOption[] = SERVICE_CATEGORIES.flatMap((cat) =>
  Object.values(cat.groups).flatMap((grps) =>
    grps.flatMap((g) =>
      g.items.map((item) => ({
        ...item,
        imageUrl: item.imageUrl ?? cat.coverImageUrl,
      }))
    )
  )
);

export const TECHNICIANS: Technician[] = [
  {
    id: 'tech-1',
    name: 'Linhlinh',
    initials: 'LL',
    avatarUrl: partnerPhoto,
    specialty: 'nails',
    specialtyLabel: 'Nails',
    verified: true,
    rating: 4.9,
    reviewCount: 128,
    completedOrders: 230,
    likes: 412,
    distanceKm: 1.2,
    earliestSlot: 'Hôm nay 14:00',
    bio: '5 năm kinh nghiệm Nail Salon cao cấp Q.1. Chuyên form móng chuẩn Hàn, sơn mắt mèo & vẽ French siêu mảnh.',
    skills: ['Móng úp tự nhiên', 'Đắp gel C-curve', 'Vẽ nét Hàn Quốc'],
    works: [
      { id: 'w1', title: 'Nail Thạch Sữa Ánh Ngũ Sắc', category: 'Móng úp', likes: 94, palette: 'teal', imageUrl: nailsPhoto },
      { id: 'w2', title: 'Mắt Mèo Cam San Hô Tiệc Tối', category: 'Sơn gel', likes: 76, palette: 'orange', imageUrl: partnerPhoto },
      { id: 'w3', title: 'French Trắng Sữa Tối Giản', category: 'Móng thật', likes: 118, palette: 'duo', imageUrl: nailsPhoto },
      { id: 'w4', title: 'Ẩn Xà Cừ Ngọc Trai', category: 'Đắp gel', likes: 62, palette: 'teal', imageUrl: spaPhoto },
    ],
    reviews: [
      { id: 'r1', author: 'Minh Anh', rating: 5, date: '18/11/2026', comment: 'Bạn Linh làm nhẹ tay lắm, lên form móng cực kỳ tự nhiên và giữ bền gần 1 tháng.' },
      { id: 'r2', author: 'Ngọc Hân', rating: 5, date: '15/11/2026', comment: 'Đến đúng giờ, mang đầy đủ đèn UV và hộp dụng cụ bọc tiệt trùng rất yên tâm.' },
    ],
  },
  {
    id: 'tech-2',
    name: 'Thảo Vy',
    initials: 'TV',
    avatarUrl: spaPhoto,
    specialty: 'spa',
    specialtyLabel: 'Spa',
    verified: true,
    rating: 4.9,
    reviewCount: 164,
    completedOrders: 315,
    likes: 530,
    distanceKm: 0.9,
    earliestSlot: 'Hôm nay 15:30',
    bio: 'Chuyên viên vật lý trị liệu & Spa tinh dầu. Kỹ thuật bấm huyệt cổ vai gáy giúp giảm đau nhức nhanh chóng.',
    skills: ['Cổ vai gáy chuyên sâu', 'Đá nóng thảo dược', 'Ấn huyệt thư giãn'],
    works: [
      { id: 'w5', title: 'Combo Thảo Mộc & Đá Nóng', category: 'Spa vùng', likes: 142, palette: 'teal', imageUrl: spaPhoto },
      { id: 'w6', title: 'Set Dụng Cụ Tinh Dầu Hữu Cơ', category: 'Toàn thân', likes: 89, palette: 'duo', imageUrl: partnerPhoto },
    ],
    reviews: [
      { id: 'r3', author: 'Gia Huy', rating: 5, date: '19/11/2026', comment: 'Lực tay rất đều, làm xong 60 phút nhẹ hẳn phần vai gáy bị cứng.' },
    ],
  },
  {
    id: 'tech-3',
    name: 'Minh Ngọc',
    initials: 'MN',
    avatarUrl: eyelashPhoto,
    specialty: 'eyelash',
    specialtyLabel: 'Nối mi',
    verified: true,
    rating: 4.8,
    reviewCount: 92,
    completedOrders: 184,
    likes: 285,
    distanceKm: 1.8,
    earliestSlot: 'Hôm nay 16:00',
    bio: 'Chuyên mi thiết kế Anime, Classic siêu nhẹ và uốn mi Collagen. Bảo hành rụng mi trong 5 ngày.',
    skills: ['Mi Anime / Douyin', 'Mi Classic 1-1', 'Uốn mi Keratin'],
    works: [
      { id: 'w7', title: 'Mi Anime Tự Nhiên Độ Cong CC', category: 'Nối mi', likes: 112, palette: 'duo', imageUrl: eyelashPhoto },
      { id: 'w8', title: 'Uốn Mi Phủ Đen Collagen', category: 'Uốn mi', likes: 74, palette: 'orange', imageUrl: partnerPhoto },
    ],
    reviews: [
      { id: 'r4', author: 'Khánh Vy', rating: 5, date: '14/11/2026', comment: 'Không hề bị cay mắt khi nối, sợi mi mềm tự nhiên lắm ạ.' },
    ],
  },
  {
    id: 'tech-4',
    name: 'Khánh Linh',
    initials: 'KL',
    avatarUrl: makeupPhoto,
    specialty: 'makeup',
    specialtyLabel: 'Makeup',
    verified: true,
    rating: 5.0,
    reviewCount: 78,
    completedOrders: 146,
    likes: 340,
    distanceKm: 2.1,
    earliestSlot: 'Hôm nay 17:00',
    bio: 'Makeup Artist 6 năm chuyên tiệc tối, sự kiện & cô dâu. Cốp mỹ phẩm chính hãng Nars, Dior, Charlotte Tilbury.',
    skills: ['Nền căng bóng', 'Makeup tiệc tối', 'Tạo kiểu tóc sóng'],
    works: [
      { id: 'w9', title: 'Tone Cam San Hô Rạng Rỡ', category: 'Tiệc tối', likes: 156, palette: 'orange', imageUrl: makeupPhoto },
      { id: 'w10', title: 'Bridal Glow Trong Trẻo', category: 'Cô dâu', likes: 121, palette: 'teal', imageUrl: partnerPhoto },
    ],
    reviews: [
      { id: 'r5', author: 'Thu Trang', rating: 5, date: '12/11/2026', comment: 'Đi tiệc từ 6h tối đến khuya mà lớp nền vẫn căng mịn không xuống tone.' },
    ],
  },
  {
    id: 'tech-5',
    name: 'Bảo Châu',
    initials: 'BC',
    avatarUrl: nailsPhoto,
    specialty: 'nails',
    specialtyLabel: 'Nails',
    verified: true,
    rating: 4.8,
    reviewCount: 65,
    completedOrders: 112,
    likes: 198,
    distanceKm: 1.5,
    earliestSlot: 'Ngày mai 09:30',
    bio: 'Tỉ mỉ, sạch sẽ và luôn tư vấn form móng hợp dáng tay khách hàng.',
    skills: ['Sơn gel Hàn Quốc', 'Chà gót chân', 'Nối mi tự nhiên'],
    works: [
      { id: 'w11', title: 'Ombre Hồng Đào Nhẹ Nhàng', category: 'Móng tay', likes: 68, palette: 'orange', imageUrl: nailsPhoto },
      { id: 'w12', title: 'Nail Trắng Ngọc Sáng Da', category: 'Móng chân', likes: 54, palette: 'teal', imageUrl: eyelashPhoto },
    ],
    reviews: [],
  },
];

export const SAVED_ADDRESSES: AddressItem[] = [
  {
    id: 'addr-1',
    label: 'Vinhomes Central Park · Tòa Landmark 4',
    tag: 'Nhà',
    city: 'Hồ Chí Minh',
    detail: '208 Nguyễn Hữu Cảnh, P.22, Q. Bình Thạnh',
    contactName: 'Ngọc Lan',
    phone: '0901 234 567',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Văn phòng Saigon Centre · Tầng 14',
    tag: 'Công ty',
    city: 'Hồ Chí Minh',
    detail: '65 Lê Lợi, P. Bến Nghé, Quận 1',
    contactName: 'Ngọc Lan',
    phone: '0901 234 567',
    isDefault: false,
  },
  {
    id: 'addr-3',
    label: 'Masteri Thảo Điền · Block T3',
    tag: 'Khác',
    city: 'Hồ Chí Minh',
    detail: '159 Xa Lộ Hà Nội, P. Thảo Điền, TP. Thủ Đức',
    contactName: 'Chị Hà (em gái)',
    phone: '0908 776 543',
    isDefault: false,
  },
];

export const EXPLORE_TOPICS = [
  { id: 't1', tag: '#NailThạchSữa2026', posts: '2.480 bài viết', desc: 'Tone màu trong trẻo sang trọng, tôn da tay' },
  { id: 't2', tag: '#ThưGiãnTạiNhà', posts: '1.920 bài viết', desc: 'Trị liệu cổ vai gáy & gội dưỡng sinh cuối tuần' },
  { id: 't3', tag: '#MiAnimeTựNhiên', posts: '1.310 bài viết', desc: 'Tạo tia nhẹ nhàng không nặng mắt' },
  { id: 't4', tag: '#MakeupTiệcTối', posts: '980 bài viết', desc: 'Tone cam đào & ánh nhũ bắt sáng' },
];

export const EXPLORE_POSTS: ExplorePost[] = [
  {
    id: 'post-1',
    title: 'Nail thạch sữa mắt mèo hợp mọi tone da công sở',
    topic: '#NailThạchSữa2026',
    techId: 'tech-1',
    techName: 'Linhlinh',
    distanceKm: 1.2,
    likes: 186,
    palette: 'teal',
    imageUrl: nailsPhoto,
    summary: 'Mẫu móng úp form oval ngắn sơn thạch sữa phủ nhũ mắt mèo siêu mịn, hoàn thiện tận nhà chỉ trong 75 phút.',
    linkedCategory: 'nails',
    linkedOptionId: 'nail-tip',
  },
  {
    id: 'post-2',
    title: '60 phút giải tỏa căng cứng cổ vai gáy ngay tại phòng khách',
    topic: '#ThưGiãnTạiNhà',
    techId: 'tech-2',
    techName: 'Thảo Vy',
    distanceKm: 0.9,
    likes: 241,
    palette: 'duo',
    imageUrl: spaPhoto,
    summary: 'Kết hợp ấn huyệt kinh lạc, đá nóng và tinh dầu sả chanh hữu cơ giúp ngủ sâu sau ngày dài làm việc.',
    linkedCategory: 'spa',
    linkedOptionId: 'spa-neck',
  },
  {
    id: 'post-3',
    title: 'Nối mi thiết kế tạo tia không cần kẻ eyeliner',
    topic: '#MiAnimeTựNhiên',
    techId: 'tech-3',
    techName: 'Minh Ngọc',
    distanceKm: 1.8,
    likes: 152,
    palette: 'orange',
    imageUrl: eyelashPhoto,
    summary: 'Dáng mi chữ V tạo điểm nhấn tự nhiên giúp đôi mắt to tròn và sắc nét ngay cả khi để mặt mộc.',
    linkedCategory: 'eyelash',
    linkedOptionId: 'lash-anime',
  },
  {
    id: 'post-4',
    title: 'Phong cách trang điểm cam đào rạng rỡ cho tiệc tối cuối tuần',
    topic: '#TrangĐiểmTiệcTối',
    techId: 'tech-4',
    techName: 'Khánh Linh',
    distanceKm: 2.1,
    likes: 204,
    palette: 'orange',
    imageUrl: makeupPhoto,
    summary: 'Kèm tạo kiểu tóc nhẹ nhàng và giữ lớp nền mịn lì suốt 12 giờ.',
    linkedCategory: 'makeup',
    linkedOptionId: 'mu-party',
  },
  {
    id: 'post-5',
    title: 'Bộ móng ombre hồng đào nhẹ nhàng chuẩn style công sở Hàn',
    topic: '#NailThạchSữa2026',
    techId: 'tech-1',
    techName: 'Linhlinh',
    distanceKm: 1.2,
    likes: 168,
    palette: 'teal',
    imageUrl: partnerPhoto,
    summary: 'Phối màu hồng đào tự nhiên ôm form móng tròn ngắn, bền màu hơn 3 tuần không bong tróc.',
    linkedCategory: 'nails',
    linkedOptionId: 'nail-real',
  },
  {
    id: 'post-6',
    title: 'Buổi chiều thư giãn tinh dầu oải hương & ấn huyệt ngủ sâu',
    topic: '#ThưGiãnTạiNhà',
    techId: 'tech-2',
    techName: 'Thảo Vy',
    distanceKm: 0.9,
    likes: 219,
    palette: 'duo',
    imageUrl: spaPhoto,
    summary: 'Chuẩn bị sẵn khăn trải vô trùng và đá nóng 45°C ngay tại căn hộ chỉ sau 30 phút đặt lịch.',
    linkedCategory: 'spa',
    linkedOptionId: 'spa-body-90',
  },
];

export const INITIAL_COUPONS: CouponItem[] = [
  {
    id: 'cp-1',
    title: 'Ưu đãi 70.000đ Lịch hẹn đầu tiên',
    code: 'VAVA70K',
    discountAmount: 70000,
    minOrder: 250000,
    expiry: '31/12/2026',
    categoryLabel: 'Áp dụng mọi dịch vụ tại nhà',
    desc: 'Giảm trực tiếp 70.000 đ cho lịch hẹn làm đẹp đầu tiên trên Vavarise.',
  },
  {
    id: 'cp-2',
    title: 'Giảm 50.000đ Làm móng & Nối mi',
    code: 'NAIL50K',
    discountAmount: 50000,
    minOrder: 300000,
    expiry: '15/12/2026',
    categoryLabel: 'Làm móng · Nối mi',
    desc: 'Áp dụng cho lịch hẹn từ 300.000 đ thuộc nhóm dịch vụ Làm móng hoặc Nối mi.',
  },
  {
    id: 'cp-3',
    title: 'Thư giãn cuối tuần giảm 40.000đ',
    code: 'SPA40K',
    discountAmount: 40000,
    minOrder: 350000,
    expiry: '30/11/2026',
    categoryLabel: 'Spa tại nhà',
    desc: 'Hỗ trợ giảm phí dịch vụ khi đặt liệu trình Spa từ 60 phút.',
  },
];

export const INITIAL_ORDERS: OrderItem[] = [
  {
    id: 'ord-1',
    code: 'VAVA26112001',
    serviceName: 'Móng úp thiết kế tự nhiên + Phá gel cũ',
    category: 'nails',
    techId: 'tech-1',
    techName: 'Linhlinh',
    scheduleDate: 'Hôm nay · 20/11/2026',
    scheduleTime: '16:30',
    addressLabel: 'Vinhomes Central Park · Tòa Landmark 4',
    status: 'pending',
    statusLabel: 'Chờ phục vụ',
    safetyPin: '4829',
    note: 'Nhờ KTV mang giúp bảng màu thạch sữa và hồng đất nhé ạ.',
    packageTotal: 440000,
    discount: 70000,
    travelFee: 24000,
    depositPaid: 100000,
    remainingCash: 294000,
    paymentMethod: 'Ví Vavarise',
    createdAt: '14:20 20/11/2026',
    extraMinutes: 0,
    extraFee: 0,
  },
  {
    id: 'ord-2',
    code: 'VAVA26112002',
    serviceName: 'Massage cổ vai gáy chuyên sâu (60p)',
    category: 'spa',
    techId: 'tech-2',
    techName: 'Thảo Vy',
    scheduleDate: 'Hôm nay · 20/11/2026',
    scheduleTime: '18:00',
    addressLabel: 'Văn phòng Saigon Centre · Tầng 14',
    status: 'active',
    statusLabel: 'Đang thực hiện',
    safetyPin: '7194',
    note: 'Tập trung bấm huyệt vùng bả vai phải.',
    packageTotal: 380000,
    discount: 40000,
    travelFee: 18000,
    depositPaid: 358000,
    remainingCash: 0,
    paymentMethod: 'Chuyển khoản QR',
    createdAt: '11:05 20/11/2026',
    extraMinutes: 0,
    extraFee: 0,
  },
  {
    id: 'ord-3',
    code: 'VAVA26111709',
    serviceName: 'Nối mi Classic tự nhiên như mi thật',
    category: 'eyelash',
    techId: 'tech-3',
    techName: 'Minh Ngọc',
    scheduleDate: '17/11/2026',
    scheduleTime: '14:00',
    addressLabel: 'Vinhomes Central Park · Tòa Landmark 4',
    status: 'review',
    statusLabel: 'Chờ đánh giá',
    safetyPin: '3052',
    note: 'Độ cong C dài 10–11mm tự nhiên.',
    packageTotal: 350000,
    discount: 50000,
    travelFee: 20000,
    depositPaid: 320000,
    remainingCash: 0,
    paymentMethod: 'Ví Vavarise',
    createdAt: '10:42 17/11/2026',
    extraMinutes: 0,
    extraFee: 0,
    reviewed: false,
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'noti-1',
    title: 'Lịch hẹn #VAVA26112001 đã được KTV Linhlinh xác nhận',
    body: 'Kỹ thuật viên sẽ khởi hành trước giờ hẹn 20 phút. Mã xác minh an toàn của bạn là 4829.',
    time: '15 phút trước',
    unread: true,
    type: 'order',
  },
  {
    id: 'noti-2',
    title: 'Tặng bạn mã ưu đãi 70.000đ cho lần đặt lịch đầu tiên',
    body: 'Nhập mã VAVA70K hoặc chọn trực tiếp tại bước Đặt lịch để được giảm giá ngay.',
    time: '2 giờ trước',
    unread: true,
    type: 'promo',
  },
  {
    id: 'noti-3',
    title: 'Hoàn thành dịch vụ Nối mi Classic',
    body: 'Hãy dành 10 giây đánh giá trải nghiệm để nhận thêm 50 điểm thưởng Vavarise nhé!',
    time: '17/11/2026',
    unread: false,
    type: 'system',
  },
];

export const INITIAL_CHATS: ChatConversation[] = [
  {
    techId: 'tech-1',
    techName: 'Linhlinh',
    techInitials: 'LL',
    lastTime: '16:16',
    unread: 1,
    messages: [
      {
        id: 'm1',
        sender: 'cus',
        kind: 'text',
        text: 'Chào Linh, chiều nay 16:30 bạn mang giúp mình bảng màu thạch sữa nhé!',
        time: '16:15',
        read: true,
      },
      {
        id: 'm2',
        sender: 'cus',
        kind: 'order',
        metaPrimary: '#VAVA26112001 · Chờ phục vụ',
        metaSecondary: 'Móng úp thiết kế tự nhiên · 394.000 đ',
        time: '16:15',
        read: true,
      },
      {
        id: 'm3',
        sender: 'svc',
        kind: 'text',
        text: 'Dạ chào chị Lan! Em đã chuẩn bị đủ bảng màu thạch sữa & mắt mèo Hàn Quốc rồi ạ. 16:10 em bắt đầu qua nhé!',
        time: '16:16',
        read: false,
      },
    ],
  },
  {
    techId: 'tech-2',
    techName: 'Thảo Vy',
    techInitials: 'TV',
    lastTime: 'Hôm qua',
    unread: 0,
    messages: [
      {
        id: 'm4',
        sender: 'svc',
        kind: 'text',
        text: 'Chị nhớ uống thêm nước ấm sau buổi massage cổ vai gáy hôm nay nhé ạ.',
        time: 'Hôm qua',
        read: true,
      },
    ],
  },
];

const VI_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
const VI_WEEKDAYS_LONG = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'] as const;
const pad2 = (n: number) => String(n).padStart(2, '0');
const fmtFull = (d: Date) => `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;

// Real current date: the booking calendar always starts from today.
const NOW = new Date();
export const TODAY_FULL = fmtFull(NOW);

export const BOOKING_DAYS = Array.from({ length: 5 }, (_, i) => {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() + i);
  return {
    label: VI_WEEKDAYS[d.getDay()],
    dayNum: pad2(d.getDate()),
    full: `${i === 0 ? 'Hôm nay' : VI_WEEKDAYS_LONG[d.getDay()]} · ${fmtFull(d)}`,
  };
});

function buildMonthDays(
  year: number,
  month: number,
  startDay: number,
  endDay: number
) {
  const days: { label: string; dayNum: string; full: string }[] = [];
  for (let d = startDay; d <= endDay; d += 1) {
    const dt = new Date(year, month - 1, d);
    days.push({
      label: VI_WEEKDAYS[dt.getDay()],
      dayNum: pad2(d),
      full: fmtFull(dt),
    });
  }
  return days;
}

// Current month (from today) + the next two full months
export const BOOKING_MONTHS = [0, 1, 2].map((i) => {
  const first = new Date(NOW.getFullYear(), NOW.getMonth() + i, 1);
  const y = first.getFullYear();
  const m = first.getMonth() + 1;
  const lastDay = new Date(y, m, 0).getDate();
  return {
    id: `${y}-${pad2(m)}`,
    label: `Tháng ${pad2(m)} / ${y}`,
    shortLabel: `T${pad2(m)}/${y}`,
    days: buildMonthDays(y, m, i === 0 ? NOW.getDate() : 1, lastDay),
  };
});

export const TIME_PERIODS = [
  { id: 'early' as const, label: 'Rạng sáng', range: '00:00–06:00', slots: ['05:00', '05:30'] },
  { id: 'morning' as const, label: 'Sáng', range: '06:00–12:00', slots: ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00'] },
  { id: 'afternoon' as const, label: 'Chiều', range: '12:00–18:00', slots: ['13:00', '13:30', '14:00', '14:30', '15:30', '16:00', '16:30', '17:30'] },
  { id: 'evening' as const, label: 'Tối', range: '18:00–24:00', slots: ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'] },
];

export const SERVICE_STANDARDS = [
  {
    num: '01',
    title: 'Dụng cụ & Dược mỹ phẩm chính hãng',
    bullets: [
      'Sơn gel, keo nối mi & tinh dầu hữu cơ nhập khẩu chính hãng, có tem kiểm định.',
      'Thành phần lành tính, an toàn cho cả da nhạy cảm và mẹ bầu.',
      'Toàn bộ dụng cụ kim loại được tiệt trùng UV và đóng túi niêm phong trước mỗi lượt phục vụ.',
    ],
  },
  {
    num: '02',
    title: 'Đội ngũ Kỹ thuật viên tuyển chọn',
    bullets: [
      '100% KTV vượt qua bài kiểm tra tay nghề thực tế & xác minh CCCD điện tử.',
      'Tác phong lịch sự, đúng giờ, mang đầy đủ đồng phục và bộ dụng cụ chuẩn.',
      'Minh bạch lịch sử đánh giá & số lượt phục vụ thực tế từ cộng đồng.',
    ],
  },
  {
    num: '03',
    title: 'Quy trình phục vụ 5 bước',
    bullets: [
      'Xác nhận mã an toàn 4 chữ số khi kỹ thuật viên đến nơi.',
      'Khử khuẩn dụng cụ ngay trước mặt bạn trước khi thực hiện.',
      'Tư vấn mẫu & lực tay phù hợp trước khi bắt đầu liệu trình.',
      'Thực hiện đúng đủ thời lượng cam kết, không phát sinh chi phí ẩn.',
      'Bảo hành dịch vụ trong 5 ngày và hỗ trợ đổi lịch miễn phí trước 2 giờ.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Đặt lịch xong bao lâu thì Kỹ thuật viên có mặt?',
    a: 'Bạn có thể chọn khung giờ gần nhất sau 60 phút hoặc hẹn trước tối đa 5 ngày. Hệ thống luôn ưu tiên KTV ở gần bạn (0.8–3 km).',
  },
  {
    q: 'Phí di chuyển Xe ô tô / Xe buýt được tính như thế nào?',
    a: 'Với khung giờ 08:00–18:00 bạn có thể chọn Xe buýt (12.000đ–18.000đ) hoặc Xe ô tô / Taxi (miễn phí 1km đầu, 9.000đ/km ban ngày). Các khung giờ muộn hệ thống gợi ý Xe ô tô để đảm bảo an toàn.',
  },
  {
    q: 'Hủy hoặc đổi lịch hẹn có mất phí không?',
    a: 'Đổi lịch hoặc hủy trước giờ hẹn ≥ 2 giờ được hoàn 100% tiền cọc về Ví Vavarise ngay lập tức.',
  },
  {
    q: 'Số điện thoại cá nhân của tôi có được bảo mật không?',
    a: 'Vavarise áp dụng cơ chế Ẩn số điện thoại cho mọi cuộc gọi trong ứng dụng, tuyệt đối không lộ số thật.',
  },
];

export const FLOW_MODULES: FlowModuleGroup[] = [
  {
    id: 'auth',
    title: '1. Đăng nhập & Đăng ký',
    subtitle: 'C01 – C03',
    screens: [
      { id: 'C01', code: 'C01', name: 'Đăng nhập' },
      { id: 'C02', code: 'C02', name: 'Hồ sơ cá nhân' },
      { id: 'C03', code: 'C03', name: 'Thông tin cơ bản' },
    ],
  },
  {
    id: 'home',
    title: '2. Trang chủ & Địa chỉ',
    subtitle: 'C04 – C07',
    screens: [
      { id: 'C04', code: 'C04', name: 'Trang chủ' },
      { id: 'C05', code: 'C05', name: 'Địa chỉ dịch vụ' },
      { id: 'C06', code: 'C06', name: 'Chọn thành phố' },
      { id: 'C07', code: 'C07', name: 'Tiêu chuẩn dịch vụ' },
    ],
  },
  {
    id: 'tech',
    title: '3. Kỹ thuật viên',
    subtitle: 'C08 – C14',
    screens: [
      { id: 'C08', code: 'C08', name: 'Danh sách KTV' },
      { id: 'C09', code: 'C09', name: 'Hồ sơ KTV' },
      { id: 'C14', code: 'C14', name: 'Bảng xếp hạng KTV' },
    ],
  },
  {
    id: 'explore',
    title: '4. Khám phá xu hướng',
    subtitle: 'C15 – C17',
    screens: [
      { id: 'C15', code: 'C15', name: 'Khám phá' },
      { id: 'C16', code: 'C16', name: 'Chi tiết bài viết' },
      { id: 'C17', code: 'C17', name: 'Chủ đề' },
    ],
  },
  {
    id: 'services',
    title: '5. Dịch vụ & Liệu trình',
    subtitle: 'C18 – C24',
    screens: [
      { id: 'C18', code: 'C18', name: 'Làm móng' },
      { id: 'C19', code: 'C19', name: 'Trang điểm' },
      { id: 'C20', code: 'C20', name: 'Spa tại nhà' },
      { id: 'C21', code: 'C21', name: 'Nối mi' },
      { id: 'C23', code: 'C23', name: 'Chi tiết gói' },
      { id: 'C24', code: 'C24', name: 'Đánh giá dịch vụ' },
    ],
  },
  {
    id: 'booking',
    title: '6. Đặt lịch & Thanh toán',
    subtitle: 'C25 – C29',
    screens: [
      { id: 'C26', code: 'C26', name: 'Chọn khung giờ' },
      { id: 'C25', code: 'C25', name: 'Đặt lịch' },
      { id: 'C27', code: 'C27', name: 'Xác nhận lịch' },
      { id: 'C28', code: 'C28', name: 'Thanh toán' },
      { id: 'C29', code: 'C29', name: 'Đặt lịch xong' },
    ],
  },
  {
    id: 'orders',
    title: '7. Lịch hẹn',
    subtitle: 'C31 – C34',
    screens: [
      { id: 'C31', code: 'C31', name: 'Lịch hẹn của tôi' },
      { id: 'C32', code: 'C32', name: 'Chi tiết lịch hẹn' },
      { id: 'C33', code: 'C33', name: 'Đánh giá dịch vụ' },
      { id: 'C34', code: 'C34', name: 'Bảo vệ SĐT' },
    ],
  },
  {
    id: 'chat',
    title: '8. Tin nhắn & Thông báo',
    subtitle: 'C58 – C60',
    screens: [
      { id: 'C58', code: 'C58', name: 'Tin nhắn' },
      { id: 'C59', code: 'C59', name: 'Trò chuyện' },
      { id: 'C60', code: 'C60', name: 'Thông báo' },
    ],
  },
  {
    id: 'account',
    title: '9. Tài khoản, Ví & Ưu đãi',
    subtitle: 'C35 – C75',
    screens: [
      { id: 'C35', code: 'C35', name: 'Tài khoản' },
      { id: 'C62', code: 'C62', name: 'Mã ưu đãi' },
      { id: 'C64', code: 'C64', name: 'Thẻ VIP' },
      { id: 'C65', code: 'C65', name: 'Ví tiền' },
      { id: 'C67', code: 'C67', name: 'Nạp tiền' },
      { id: 'C69', code: 'C69', name: 'Điểm danh' },
      { id: 'C37', code: 'C37', name: 'Cài đặt' },
      { id: 'C74', code: 'C74', name: 'FAQ & Hỗ trợ' },
    ],
  },
];

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} đ`;
}

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  { code: '+84', country: 'Việt Nam', iso: 'VN' },
  { code: '+82', country: 'Hàn Quốc', iso: 'KR' },
  { code: '+81', country: 'Nhật Bản', iso: 'JP' },
  { code: '+65', country: 'Singapore', iso: 'SG' },
  { code: '+66', country: 'Thái Lan', iso: 'TH' },
  { code: '+86', country: 'Trung Quốc', iso: 'CN' },
  { code: '+886', country: 'Đài Loan', iso: 'TW' },
  { code: '+1', country: 'Hoa Kỳ / Canada', iso: 'US' },
];

export const GOONG_PLACE_SUGGESTIONS: GoongPlaceSuggestion[] = [
  {
    id: 'gp-1',
    label: 'Vinhomes Central Park · Landmark 4',
    detail: '720A Điện Biên Phủ, Phường 22, Bình Thạnh, TP.HCM',
    district: 'Bình Thạnh',
    xPercent: 62,
    yPercent: 34,
    distanceKm: 0.6,
  },
  {
    id: 'gp-2',
    label: 'Saigon Pearl · Ruby 2',
    detail: '92 Nguyễn Hữu Cảnh, Phường 22, Bình Thạnh, TP.HCM',
    district: 'Bình Thạnh',
    xPercent: 54,
    yPercent: 48,
    distanceKm: 1.1,
  },
  {
    id: 'gp-3',
    label: 'Masteri Thảo Điền · Tòa T3',
    detail: '159 Xa lộ Hà Nội, Thảo Điền, TP. Thủ Đức, TP.HCM',
    district: 'Thảo Điền',
    xPercent: 78,
    yPercent: 26,
    distanceKm: 2.3,
  },
  {
    id: 'gp-4',
    label: 'The Marq · Block A',
    detail: '29B Nguyễn Đình Chiểu, Đa Kao, Quận 1, TP.HCM',
    district: 'Quận 1',
    xPercent: 31,
    yPercent: 58,
    distanceKm: 1.8,
  },
  {
    id: 'gp-5',
    label: 'Estella Heights · Tháp T2',
    detail: '88 Song Hành, An Phú, TP. Thủ Đức, TP.HCM',
    district: 'An Phú',
    xPercent: 83,
    yPercent: 45,
    distanceKm: 2.9,
  },
];

export const VIETNAM_BANKS = [
  { code: 'VCB', shortName: 'Vietcombank', fullName: 'Ngân hàng TMCP Ngoại thương Việt Nam', color: '#007A3E' },
  { code: 'TCB', shortName: 'Techcombank', fullName: 'Ngân hàng TMCP Kỹ thương Việt Nam', color: '#D91A21' },
  { code: 'MB', shortName: 'MB Bank', fullName: 'Ngân hàng TMCP Quân đội', color: '#141ED2' },
  { code: 'ACB', shortName: 'ACB', fullName: 'Ngân hàng TMCP Á Châu', color: '#0056A8' },
  { code: 'BIDV', shortName: 'BIDV', fullName: 'Ngân hàng TMCP Đầu tư & Phát triển VN', color: '#005C99' },
  { code: 'TPB', shortName: 'TPBank', fullName: 'Ngân hàng TMCP Tiên Phong', color: '#6E2B8B' },
  { code: 'VPB', shortName: 'VPBank', fullName: 'Ngân hàng TMCP Việt Nam Thịnh Vượng', color: '#009E49' },
];

export const INITIAL_SVC_BANK_CARDS: SvcBankCard[] = [
  {
    id: 'bank-1',
    bankCode: 'VCB',
    bankName: 'Ngân hàng TMCP Ngoại thương Việt Nam',
    shortName: 'Vietcombank',
    accountNumber: '1024889123',
    holderName: 'NGUYEN THUY LINH',
    isDefault: true,
  },
  {
    id: 'bank-2',
    bankCode: 'TCB',
    bankName: 'Ngân hàng TMCP Kỹ thương Việt Nam',
    shortName: 'Techcombank',
    accountNumber: '19036674512018',
    holderName: 'NGUYEN THUY LINH',
    isDefault: false,
  },
];

export const INITIAL_SVC_WITHDRAW_RECORDS: SvcWithdrawRecord[] = [
  {
    id: 'wd-1',
    amount: 1500000,
    fee: 0,
    netAmount: 1500000,
    bankShortName: 'Vietcombank',
    accountLast4: '9123',
    holderName: 'NGUYEN THUY LINH',
    status: 'success',
    statusLabel: 'Đã chuyển khoản',
    createdAt: '14:22 · 18/11/2026',
  },
  {
    id: 'wd-2',
    amount: 850000,
    fee: 0,
    netAmount: 850000,
    bankShortName: 'Techcombank',
    accountLast4: '2018',
    holderName: 'NGUYEN THUY LINH',
    status: 'success',
    statusLabel: 'Đã chuyển khoản',
    createdAt: '09:45 · 12/11/2026',
  },
];

export const INITIAL_SVC_INCOME_LOGS: SvcIncomeEntry[] = [
  {
    id: 'inc-1',
    orderCode: 'VAVA26111908',
    serviceName: 'Sơn gel thạch tự nhiên + Dưỡng tay',
    grossAmount: 420000,
    platformFee: 63000,
    taxAmount: 10500,
    netAmount: 346500,
    time: 'Hôm qua · 19:40',
  },
  {
    id: 'inc-2',
    orderCode: 'VAVA26111803',
    serviceName: 'Móng úp thiết kế mắt mèo Hàn Quốc',
    grossAmount: 480000,
    platformFee: 72000,
    taxAmount: 12000,
    netAmount: 396000,
    time: '18/11 · 15:15',
  },
  {
    id: 'inc-3',
    orderCode: 'VAVA26111702',
    serviceName: 'Tháo gel cũ & Chăm sóc móng chuyên sâu',
    grossAmount: 290000,
    platformFee: 43500,
    taxAmount: 7250,
    netAmount: 239250,
    time: '17/11 · 11:00',
  },
];

export const INITIAL_SVC_COUPONS: SvcCouponItem[] = [
  {
    id: 'svc-cp-1',
    title: 'Giảm 50K đơn từ 300K',
    discountAmount: 50000,
    minOrder: 300000,
    totalQty: 100,
    claimedQty: 37,
    timeWindow: '08:00 - 23:00 (Thứ 2 - CN)',
    validRange: '01/11/2026 – 30/11/2026',
    status: 'active',
  },
  {
    id: 'svc-cp-2',
    title: 'Giảm 30K khách hàng mới',
    discountAmount: 30000,
    minOrder: 200000,
    totalQty: 50,
    claimedQty: 12,
    timeWindow: '10:00 - 16:00 (Khung giờ vàng)',
    validRange: '10/11/2026 – 10/12/2026',
    status: 'active',
  },
  {
    id: 'svc-cp-3',
    title: 'Giảm 100K gói VIP 90 phút',
    discountAmount: 100000,
    minOrder: 600000,
    totalQty: 20,
    claimedQty: 20,
    timeWindow: 'Cả ngày',
    validRange: '01/10/2026 – 31/10/2026',
    status: 'expired',
  },
];

export const INITIAL_SVC_MOMENTS: SvcMomentPost[] = [
  {
    id: 'sm-1',
    authorName: 'KTV Linhlinh',
    authorInitials: 'LL',
    time: '2 giờ trước',
    topic: '#MóngĐẹpTạiNhà',
    content: 'Vừa hoàn thiện 3 bộ Sơn gel mắt mèo thạch sữa cho khách quen tại Vinhomes. Chị nào đặt lịch tối nay vẫn còn 1 slot 19:30 nhé!',
    tags: ['Sơn gel mắt mèo · 380K', 'Cổ vai gáy', 'Vinhomes'],
    likes: 42,
    liked: false,
    imageUrl: nailsPhoto,
    comments: [
      { id: 'c1', author: 'Chị Ngọc Lan', text: 'Tay nghề em làm rất êm, màu gel siêu bền luôn!', time: '1 giờ trước' },
      { id: 'c2', author: 'KTV Thảo Vy', text: 'Quá đỉnh luôn chị ơi ✨', time: '45 phút trước' },
    ],
  },
  {
    id: 'sm-2',
    authorName: 'KTV Thảo Vy',
    authorInitials: 'TV',
    time: '4 giờ trước',
    topic: '#SpaTạiNhà',
    content: 'Mùa mưa này làm liệu trình Massage body đá nóng 90 phút tại nhà giúp ngủ sâu giấc và giảm nhức mỏi cổ vai gáy cực kỳ hiệu quả.',
    tags: ['Massage đá nóng 90p · 490K', 'Thư giãn', 'Spa tại nhà'],
    likes: 58,
    liked: true,
    imageUrl: spaPhoto,
    comments: [
      { id: 'c3', author: 'Chị Minh Thư', text: 'Cuối tuần này chị đặt lại 90 phút nha Vy.', time: '2 giờ trước' },
    ],
  },
  {
    id: 'sm-3',
    authorName: 'KTV Minh Ngọc',
    authorInitials: 'MN',
    time: 'Hôm nay · 13:15',
    topic: '#NốiMiHànQuốc',
    content: 'Mi Anime tạo tia mỏng nhẹ chuẩn Douyin — để mặt mộc đi làm vẫn long lanh mà không hề nặng mắt hay cộm mí.',
    tags: ['Mi Anime tự nhiên · 350K', 'Douyin Lash', 'Bảo hành 5 ngày'],
    likes: 37,
    liked: false,
    imageUrl: eyelashPhoto,
    comments: [
      { id: 'c4', author: 'Bé Khánh Vy', text: 'Nối xong êm ru luôn chị, ngủ quên lúc nào không hay!', time: '3 giờ trước' },
    ],
  },
  {
    id: 'sm-4',
    authorName: 'KTV Khánh Linh',
    authorInitials: 'KL',
    time: 'Hôm qua · 19:40',
    topic: '#TrangĐiểmDựTiệc',
    content: 'Layout cam đào căng bóng giữ nền 12 tiếng cho chị khách dự gala tối qua tại Quận 1. Cốp đồ Nars & Charlotte Tilbury luôn sẵn sàng.',
    tags: ['Makeup dự tiệc · 650K', 'Tone cam đào', 'Làm tóc sóng'],
    likes: 64,
    liked: false,
    imageUrl: makeupPhoto,
    comments: [
      { id: 'c5', author: 'Chị Thu Trang', text: 'Ai cũng khen lớp nền mướt từ chiều tới khuya ạ!', time: '16 giờ trước' },
    ],
  },
  {
    id: 'sm-5',
    authorName: 'KTV Bảo Châu',
    authorInitials: 'BC',
    time: '2 ngày trước',
    topic: '#MóngĐẹpTạiNhà',
    content: 'Bộ móng ombre hồng đào form oval ngắn nhẹ nhàng cho chị em công sở thích sự thanh lịch, gọn gàng khi gõ phím.',
    tags: ['Ombre hồng đào · 320K', 'Móng thật', 'Bền màu 3 tuần'],
    likes: 29,
    liked: false,
    imageUrl: partnerPhoto,
    comments: [],
  },
];

export const INITIAL_SVC_SERVICES: SvcServiceItem[] = [
  {
    id: 'srv-1',
    category: 'nails',
    categoryLabel: 'Làm móng',
    name: 'Móng úp thiết kế tự nhiên',
    durationMin: 75,
    price: 380000,
    enabled: true,
    imageUrl: nailsPhoto,
  },
  {
    id: 'srv-2',
    category: 'spa',
    categoryLabel: 'Spa & Thư giãn',
    name: 'Massage body đá nóng 90 phút',
    durationMin: 90,
    price: 490000,
    enabled: true,
    imageUrl: spaPhoto,
  },
  {
    id: 'srv-3',
    category: 'eyelash',
    categoryLabel: 'Nối mi',
    name: 'Nối mi Classic tự nhiên Hàn Quốc',
    durationMin: 60,
    price: 350000,
    enabled: true,
    imageUrl: eyelashPhoto,
  },
  {
    id: 'srv-4',
    category: 'makeup',
    categoryLabel: 'Trang điểm & Làm tóc',
    name: 'Trang điểm dự tiệc tận nơi',
    durationMin: 90,
    price: 650000,
    enabled: false,
    imageUrl: makeupPhoto,
  },
];

export const INITIAL_SVC_BLACKLIST: SvcBlacklistGuest[] = [
  {
    id: 'bl-1',
    name: 'Nguyễn Quốc Đ.',
    phoneMasked: '0938 *** 412',
    reason: 'Hủy sát giờ nhiều lần không báo trước',
    date: '14/11/2026',
  },
  {
    id: 'bl-2',
    name: 'Lê Hoàng M.',
    phoneMasked: '0971 *** 809',
    reason: 'Yêu cầu ngoài phạm vi quy định nền tảng',
    date: '02/11/2026',
  },
];

export const INITIAL_SVC_TEAM: SvcTeamMember[] = [
  {
    id: 'tm-1',
    name: 'Trần Thảo Vy',
    tier: 'direct',
    ordersCount: 28,
    commissionEarned: 640000,
    joinedAt: '05/09/2026',
  },
  {
    id: 'tm-2',
    name: 'Nguyễn Minh Châu',
    tier: 'direct',
    ordersCount: 19,
    commissionEarned: 410000,
    joinedAt: '18/09/2026',
  },
  {
    id: 'tm-3',
    name: 'Phạm Bảo Ngọc',
    tier: 'indirect',
    ordersCount: 14,
    commissionEarned: 195000,
    joinedAt: '02/10/2026',
  },
];

export const SVC_RANKING_LIST = [
  { rank: 1, name: 'KTV Linhlinh', orders: 142, revenue: 18450000, specialty: 'Làm móng · Nối mi' },
  { rank: 2, name: 'KTV Thảo Vy', orders: 128, revenue: 16200000, specialty: 'Spa đá nóng' },
  { rank: 3, name: 'KTV KiKi La', orders: 115, revenue: 14900000, specialty: 'Spa · Thư giãn' },
  { rank: 4, name: 'KTV Minh Châu', orders: 96, revenue: 12300000, specialty: 'Trang điểm sự kiện' },
  { rank: 5, name: 'KTV Hà My', orders: 84, revenue: 10850000, specialty: 'Làm móng nghệ thuật' },
];

export const SVC_RULES_ITEMS = [
  {
    num: '01',
    title: 'Đúng giờ & Check-in hình ảnh thực tế',
    desc: 'KTV có mặt trước giờ hẹn 5–10 phút, chụp ảnh check-in tại địa điểm và nhập mã PIN 4 số từ khách hàng trước khi bắt đầu.',
  },
  {
    num: '02',
    title: 'Tác phong chuyên nghiệp & An toàn vệ sinh',
    desc: 'Mặc đồng phục Vavarise chỉnh tề, khử khuẩn toàn bộ dụng cụ UV ngay trước mặt khách hàng và tuyệt đối không thu tiền mặt ngoài hệ thống.',
  },
  {
    num: '03',
    title: 'Quy định hủy, đổi lịch & Bảo vệ SOS',
    desc: 'Tắt nhận đơn sớm tối thiểu 2 giờ nếu có việc đột xuất. Khi cần hỗ trợ khẩn cấp tại hiện trường, bấm SOS trong hồ sơ để đội An toàn gọi lại sau 15 giây.',
  },
];

export const SVC_FLOW_MODULES: FlowModuleGroup[] = [
  {
    id: 'svc-auth',
    title: '1. Tài khoản & Xác minh KTV',
    subtitle: 'S00, S11 – S15',
    screens: [
      { id: 'S00', code: 'S00', name: 'Đăng nhập KTV' },
      { id: 'S11', code: 'S11', name: 'Đăng ký KTV' },
      { id: 'S12', code: 'S12', name: 'Xác minh CCCD' },
      { id: 'S13', code: 'S13', name: 'Cài đặt hệ thống' },
      { id: 'S14', code: 'S14', name: 'Thông tin & Ảnh' },
      { id: 'S15', code: 'S15', name: 'Đổi / Quên MK' },
    ],
  },
  {
    id: 'svc-orders',
    title: '2. Booking, Check-in & Bù đơn',
    subtitle: 'S01 – S16',
    screens: [
      { id: 'S01', code: 'S01', name: 'Danh sách đơn' },
      { id: 'S02', code: 'S02', name: 'Chi tiết & Check-in' },
      { id: 'S16', code: 'S16', name: 'Bù đơn / Thêm giờ' },
    ],
  },
  {
    id: 'svc-comms',
    title: '3. Giao tiếp & Hỗ trợ',
    subtitle: 'S10, S17 – S18',
    screens: [
      { id: 'S17', code: 'S17', name: 'Hộp thư & Thông báo' },
      { id: 'S10', code: 'S10', name: 'Chat với Khách' },
      { id: 'S18', code: 'S18', name: 'Đội hỗ trợ CSKH' },
    ],
  },
  {
    id: 'svc-community',
    title: '4. Đánh giá, Cộng đồng & Mã giảm',
    subtitle: 'S19 – S22',
    screens: [
      { id: 'S19', code: 'S19', name: 'Đánh giá khách' },
      { id: 'S20', code: 'S20', name: 'Bài đăng & Moment' },
      { id: 'S21', code: 'S21', name: 'Mã giảm giá KTV' },
      { id: 'S22', code: 'S22', name: 'Danh sách đen' },
    ],
  },
  {
    id: 'svc-area',
    title: '5. Hồ sơ, Dịch vụ & Khu vực',
    subtitle: 'S08, S23 – S25',
    screens: [
      { id: 'S08', code: 'S08', name: 'Lịch & Bán kính' },
      { id: 'S23', code: 'S23', name: 'Duyệt & Nâng cấp NCC' },
      { id: 'S24', code: 'S24', name: 'Nhãn cá tính' },
      { id: 'S25', code: 'S25', name: 'Dịch vụ & Địa chỉ' },
    ],
  },
  {
    id: 'svc-utility',
    title: '6. Tiện ích, Quy định & SOS',
    subtitle: 'S09, S26',
    screens: [
      { id: 'S09', code: 'S09', name: 'Của tôi & SOS' },
      { id: 'S26', code: 'S26', name: 'Quy tắc, FAQ & Ngôn ngữ' },
    ],
  },
  {
    id: 'svc-finance',
    title: '7. Tiền, Ngân hàng & Phân phối',
    subtitle: 'S03 – S07, S27 – S28',
    screens: [
      { id: 'S03', code: 'S03', name: 'Thu nhập KTV' },
      { id: 'S04', code: 'S04', name: 'Rút tiền Bank' },
      { id: 'S05', code: 'S05', name: 'Lịch sử rút' },
      { id: 'S06', code: 'S06', name: 'Thẻ ngân hàng' },
      { id: 'S07', code: 'S07', name: 'Thêm ngân hàng' },
      { id: 'S27', code: 'S27', name: 'Ví hoa hồng & Nạp' },
      { id: 'S28', code: 'S28', name: 'Tiếp thị, VIP & Top' },
    ],
  },
];

// Mask reviewer name: keep first word, hide the rest (e.g. "Minh Anh" -> "Minh A**")
export function maskReviewerName(name: string): string {
  const [first, ...rest] = name.trim().split(/\s+/);
  const last = rest.join(' ');
  return last ? `${first} ${last[0]}**` : first;
}
