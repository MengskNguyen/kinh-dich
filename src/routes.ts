export const routes = [
  {
    path: 'khoi-quai',
    han: '起卦',
    name: 'Khởi Quái',
    description: 'Lập quẻ',
  },
  {
    path: 'quai-luc',
    han: '卦錄',
    name: 'Quái Lục',
    description: 'Quẻ đã lập',
  },
  {
    path: 'dien-tich',
    han: '典籍',
    name: 'Điển Tịch',
    description: 'Tài liệu',
  },
  {
    path: 'tang-thu-cac',
    han: '藏書閣',
    name: 'Tàng Thư Các',
    description: 'Thư viện',
  },
] as const

export type Route = (typeof routes)[number]
export type RoutePath = Route['path']
