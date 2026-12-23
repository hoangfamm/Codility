import type { ActivityType } from '../types'

export type PlaceKind = 'food' | 'sight'

export interface PlaceOption {
  id: string
  kind: PlaceKind
  name: string
  address: string
}

/** Quán ăn Hà Nội — list do nhóm gửi, địa chỉ chuẩn hóa */
export const FOOD_PLACES: PlaceOption[] = [
  {
    id: 'food-bun-cha-chan',
    kind: 'food',
    name: 'Bún Chả Chan',
    address:
      '114 Mai Hắc Đế, phường Hai Bà Trưng, Hà Nội',
  },
  {
    id: 'food-pho-ga-nguyet',
    kind: 'food',
    name: 'Phở Gà Nguyệt',
    address: '5B Phủ Doãn, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'food-tuyet-bun-cha-34',
    kind: 'food',
    name: 'Tuyết Bún Chả 34',
    address: '34 Hàng Than, phường Ba Đình, Hà Nội',
  },
  {
    id: 'food-bun-dau-tuan-troc',
    kind: 'food',
    name: 'Bún Đậu Mẹt Tuấn trọc',
    address: '23 Phan Huy Ích, phường Ba Đình, Hà Nội',
  },
  {
    id: 'food-pho-10',
    kind: 'food',
    name: 'Phở 10 Lý Quốc Sư',
    address: '10 Lý Quốc Sư, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'food-ngan-thuy-luong',
    kind: 'food',
    name: 'Ngan cháy tỏi Thủy Lương',
    address: '51 Hàng Lược, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'food-caramen-kim-yen',
    kind: 'food',
    name: 'Caramen Kim Yến',
    address: '31 Hàng Than, phường Ba Đình, Hà Nội',
  },
  {
    id: 'food-xoi-ong-hoa',
    kind: 'food',
    name: 'Xôi ông Hòa',
    address: '5 ngõ 67 Bạch Đằng, phường Hồng Hà, Hà Nội',
  },
  {
    id: 'food-xoi-ba-thu',
    kind: 'food',
    name: 'Xôi gia truyền Bà Thu',
    address: '57 Thợ Nhuộm, phường Cửa Nam, Hà Nội',
  },
  {
    id: 'food-banh-my-do-quan',
    kind: 'food',
    name: 'Bánh mỳ Đò Quan, Chùa Láng',
    address: '157 Huỳnh Thúc Kháng, phường Láng, Hà Nội',
  },
  {
    id: 'food-banh-mi-hang-gai',
    kind: 'food',
    name: 'Bánh mì 46 phố Hàng Gai',
    address: '46 Hàng Gai, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'food-banh-my-pho-hue',
    kind: 'food',
    name: 'Bánh Mỳ Phố Huế',
    address: '118 phố Huế, phường Hai Bà Trưng, Hà Nội',
  },
  {
    id: 'food-cafe-giang',
    kind: 'food',
    name: 'Café Giảng',
    address: '39 Nguyễn Hữu Huân, phố cổ Hà Nội, phường Hoàn Kiếm',
  },
  {
    id: 'food-chao-suon-hang-dieu',
    kind: 'food',
    name: 'Cháo sườn 39 Hàng Điếu',
    address: '39 Hàng Điếu, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'food-nem-cua-be-ha-chu',
    kind: 'food',
    name: 'Nem cua bể (Hà Chu)',
    address: '',
  },
]

/** Điểm đi chơi Hà Nội — địa chỉ đã đối chiếu nguồn chính thức / bản đồ */
export const SIGHT_PLACES: PlaceOption[] = [
  {
    id: 'sight-bao-tang-quan-su',
    kind: 'sight',
    name: 'Bảo tàng Lịch sử Quân sự Việt Nam',
    address:
      'Km 6+500 Đại lộ Thăng Long, phường Xuân Phương, Hà Nội',
  },
  {
    id: 'sight-lang-bac',
    kind: 'sight',
    name: 'Lăng Chủ tịch Hồ Chí Minh',
    address: 'Số 2 Hùng Vương, Quảng trường Ba Đình, phường Ba Đình, Hà Nội',
  },
  {
    id: 'sight-hoa-lo',
    kind: 'sight',
    name: 'Di tích Nhà tù Hỏa Lò',
    address: 'Số 1 phố Hỏa Lò, phường Cửa Nam, Hà Nội',
  },
  {
    id: 'sight-nha-tho-lon',
    kind: 'sight',
    name: 'Nhà thờ Lớn Hà Nội',
    address: '40 phố Nhà Chung, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'sight-cgv',
    kind: 'sight',
    name: 'Xem phim CGV',
    address:
      'CGV Vincom Center Bà Triệu, tầng 6, 191 Bà Triệu, phường Hai Bà Trưng, Hà Nội',
  },
  {
    id: 'sight-hoang-thanh',
    kind: 'sight',
    name: 'Hoàng thành Thăng Long',
    address: '19C Hoàng Diệu, phường Ba Đình, Hà Nội',
  },
  {
    id: 'sight-van-mieu',
    kind: 'sight',
    name: 'Văn Miếu – Quốc Tử Giám',
    address:
      '58 phố Quốc Tử Giám, phường Văn Miếu – Quốc Tử Giám, Hà Nội',
  },
  {
    id: 'sight-ta-hien',
    kind: 'sight',
    name: 'Phố bia Tạ Hiện',
    address: 'Phố Tạ Hiện, phường Hoàn Kiếm, Hà Nội',
  },
  {
    id: 'sight-ho-hoan-kiem',
    kind: 'sight',
    name: 'Hồ Hoàn Kiếm',
    address: 'Đường Đinh Tiên Hoàng, phường Hoàn Kiếm, Hà Nội',
  },
]

export const ALL_PLACES: PlaceOption[] = [...FOOD_PLACES, ...SIGHT_PLACES]

export function catalogForType(type: ActivityType): PlaceOption[] | null {
  if (type === 'food') return FOOD_PLACES
  if (type === 'sight' || type === 'activity') return SIGHT_PLACES
  return null
}

export function findPlace(id: string | undefined): PlaceOption | undefined {
  if (!id) return undefined
  return ALL_PLACES.find((place) => place.id === id)
}

export function matchPlace(
  type: ActivityType,
  title: string,
  address: string,
): PlaceOption | undefined {
  const catalog = catalogForType(type)
  if (!catalog) return undefined
  const needle = title.trim().toLowerCase()
  const byName = catalog.find((place) => place.name.toLowerCase() === needle)
  if (byName) return byName
  const addr = address.trim().toLowerCase()
  if (!addr) return undefined
  return catalog.find(
    (place) => place.address && place.address.toLowerCase() === addr,
  )
}
