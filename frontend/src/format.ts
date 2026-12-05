export function formatMoney(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const GRADE_COLORS: Record<string, string> = {
  A: '#06D6A0',
  B: '#FFC145',
  C: '#F78C6B',
  Parts: '#EF476F',
}

export const GRADE_TEXT: Record<string, string> = {
  A: '#073B4C',
  B: '#073B4C',
  C: '#073B4C',
  Parts: '#fff',
}

export const CATEGORY_LABELS: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Điện thoại',
  'may-tinh-bang': 'Máy tính bảng',
  'phu-kien': 'Phụ kiện',
}

export const STATUS_LABELS: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã hủy',
}
