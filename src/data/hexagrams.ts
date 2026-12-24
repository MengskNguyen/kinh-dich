// Lines are written from bottom to top; 1 is yang, 0 is yin.
// inner and outer are the branches (nạp giáp) of the three lines when the
// trigram is the lower or the upper one.
export const trigrams = [
  {
    lines: '111',
    name: 'Càn',
    image: 'Thiên',
    element: 'Kim',
    inner: ['Tý', 'Dần', 'Thìn'],
    outer: ['Ngọ', 'Thân', 'Tuất'],
  },
  {
    lines: '110',
    name: 'Đoài',
    image: 'Trạch',
    element: 'Kim',
    inner: ['Tỵ', 'Mão', 'Sửu'],
    outer: ['Hợi', 'Dậu', 'Mùi'],
  },
  {
    lines: '101',
    name: 'Ly',
    image: 'Hỏa',
    element: 'Hỏa',
    inner: ['Mão', 'Sửu', 'Hợi'],
    outer: ['Dậu', 'Mùi', 'Tỵ'],
  },
  {
    lines: '100',
    name: 'Chấn',
    image: 'Lôi',
    element: 'Mộc',
    inner: ['Tý', 'Dần', 'Thìn'],
    outer: ['Ngọ', 'Thân', 'Tuất'],
  },
  {
    lines: '011',
    name: 'Tốn',
    image: 'Phong',
    element: 'Mộc',
    inner: ['Sửu', 'Hợi', 'Dậu'],
    outer: ['Mùi', 'Tỵ', 'Mão'],
  },
  {
    lines: '010',
    name: 'Khảm',
    image: 'Thủy',
    element: 'Thủy',
    inner: ['Dần', 'Thìn', 'Ngọ'],
    outer: ['Thân', 'Tuất', 'Tý'],
  },
  {
    lines: '001',
    name: 'Cấn',
    image: 'Sơn',
    element: 'Thổ',
    inner: ['Thìn', 'Ngọ', 'Thân'],
    outer: ['Tuất', 'Tý', 'Dần'],
  },
  {
    lines: '000',
    name: 'Khôn',
    image: 'Địa',
    element: 'Thổ',
    inner: ['Mùi', 'Tỵ', 'Mão'],
    outer: ['Sửu', 'Hợi', 'Dậu'],
  },
] as const

export type Trigram = (typeof trigrams)[number]
type TrigramImage = Trigram['image']

export type Branch = Trigram['inner' | 'outer'][number]

// Each element generates the next one and controls the one after that.
export const elements = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'] as const

export type Element = (typeof elements)[number]

export const branchElements: Record<Branch, Element> = {
  Tý: 'Thủy',
  Sửu: 'Thổ',
  Dần: 'Mộc',
  Mão: 'Mộc',
  Thìn: 'Thổ',
  Tỵ: 'Hỏa',
  Ngọ: 'Hỏa',
  Mùi: 'Thổ',
  Thân: 'Kim',
  Dậu: 'Kim',
  Tuất: 'Thổ',
  Hợi: 'Thủy',
}

// Vòng Trường Sinh, the twelve stages an element goes through.
export const lifeStages = [
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
] as const

// The branch where each element is at Trường Sinh; the rest follow in order.
export const firstLifeBranches: Record<Element, Branch> = {
  Mộc: 'Hợi',
  Hỏa: 'Dần',
  Thổ: 'Thân',
  Kim: 'Tỵ',
  Thủy: 'Thân',
}

// Lục thân, by how many steps the line's element is after the palace's one.
export const relatives = [
  'Huynh Đệ',
  'Tử Tôn',
  'Thê Tài',
  'Quan Quỷ',
  'Phụ Mẫu',
] as const

// Lục thú, from the bottom line up when the day's stem is Giáp or Ất.
export const spirits = [
  'Thanh Long',
  'Chu Tước',
  'Câu Trần',
  'Đằng Xà',
  'Bạch Hổ',
  'Huyền Vũ',
] as const

// Which spirit takes the bottom line, for each day stem from Giáp to Quý.
export const firstSpirits = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5] as const

// The eight hexagrams of a palace: which lines differ from its pure hexagram,
// and the index of the self line (thế).
export const palaceForms = [
  { flips: '000000', self: 5 },
  { flips: '100000', self: 0 },
  { flips: '110000', self: 1 },
  { flips: '111000', self: 2 },
  { flips: '111100', self: 3 },
  { flips: '111110', self: 4 },
  { flips: '111010', self: 3 },
  { flips: '000010', self: 2 },
] as const

// King Wen order: [upper trigram, lower trigram, name].
export const hexagrams: readonly [TrigramImage, TrigramImage, string][] = [
  ['Thiên', 'Thiên', 'Càn'],
  ['Địa', 'Địa', 'Khôn'],
  ['Thủy', 'Lôi', 'Truân'],
  ['Sơn', 'Thủy', 'Mông'],
  ['Thủy', 'Thiên', 'Nhu'],
  ['Thiên', 'Thủy', 'Tụng'],
  ['Địa', 'Thủy', 'Sư'],
  ['Thủy', 'Địa', 'Tỷ'],
  ['Phong', 'Thiên', 'Tiểu Súc'],
  ['Thiên', 'Trạch', 'Lý'],
  ['Địa', 'Thiên', 'Thái'],
  ['Thiên', 'Địa', 'Bĩ'],
  ['Thiên', 'Hỏa', 'Đồng Nhân'],
  ['Hỏa', 'Thiên', 'Đại Hữu'],
  ['Địa', 'Sơn', 'Khiêm'],
  ['Lôi', 'Địa', 'Dự'],
  ['Trạch', 'Lôi', 'Tùy'],
  ['Sơn', 'Phong', 'Cổ'],
  ['Địa', 'Trạch', 'Lâm'],
  ['Phong', 'Địa', 'Quán'],
  ['Hỏa', 'Lôi', 'Phệ Hạp'],
  ['Sơn', 'Hỏa', 'Bí'],
  ['Sơn', 'Địa', 'Bác'],
  ['Địa', 'Lôi', 'Phục'],
  ['Thiên', 'Lôi', 'Vô Vọng'],
  ['Sơn', 'Thiên', 'Đại Súc'],
  ['Sơn', 'Lôi', 'Di'],
  ['Trạch', 'Phong', 'Đại Quá'],
  ['Thủy', 'Thủy', 'Khảm'],
  ['Hỏa', 'Hỏa', 'Ly'],
  ['Trạch', 'Sơn', 'Hàm'],
  ['Lôi', 'Phong', 'Hằng'],
  ['Thiên', 'Sơn', 'Độn'],
  ['Lôi', 'Thiên', 'Đại Tráng'],
  ['Hỏa', 'Địa', 'Tấn'],
  ['Địa', 'Hỏa', 'Minh Di'],
  ['Phong', 'Hỏa', 'Gia Nhân'],
  ['Hỏa', 'Trạch', 'Khuê'],
  ['Thủy', 'Sơn', 'Kiển'],
  ['Lôi', 'Thủy', 'Giải'],
  ['Sơn', 'Trạch', 'Tổn'],
  ['Phong', 'Lôi', 'Ích'],
  ['Trạch', 'Thiên', 'Quải'],
  ['Thiên', 'Phong', 'Cấu'],
  ['Trạch', 'Địa', 'Tụy'],
  ['Địa', 'Phong', 'Thăng'],
  ['Trạch', 'Thủy', 'Khốn'],
  ['Thủy', 'Phong', 'Tỉnh'],
  ['Trạch', 'Hỏa', 'Cách'],
  ['Hỏa', 'Phong', 'Đỉnh'],
  ['Lôi', 'Lôi', 'Chấn'],
  ['Sơn', 'Sơn', 'Cấn'],
  ['Phong', 'Sơn', 'Tiệm'],
  ['Lôi', 'Trạch', 'Quy Muội'],
  ['Lôi', 'Hỏa', 'Phong'],
  ['Hỏa', 'Sơn', 'Lữ'],
  ['Phong', 'Phong', 'Tốn'],
  ['Trạch', 'Trạch', 'Đoài'],
  ['Phong', 'Thủy', 'Hoán'],
  ['Thủy', 'Trạch', 'Tiết'],
  ['Phong', 'Trạch', 'Trung Phu'],
  ['Lôi', 'Sơn', 'Tiểu Quá'],
  ['Thủy', 'Hỏa', 'Ký Tế'],
  ['Hỏa', 'Thủy', 'Vị Tế'],
]
