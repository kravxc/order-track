import { OrderStatus } from '@prisma/client'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  RECEIVED: 'Получена',
  IN_SELECTION: 'В подборе',
  READY_FOR_APPROVAL: 'Готово к согласованию',
  APPROVED: 'Согласовано',
  AWAITING_PAYMENT: 'Ожидает оплаты',
  PAID: 'Оплачено',
  IN_DELIVERY: 'В доставке',
  COMPLETED: 'Завершено',
  CANCELLED: 'Отменено',
}

export const ORDER_STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  RECEIVED: 'Ваша заявка принята в обработку',
  IN_SELECTION: 'Менеджеры подбирают товары по вашей заявке',
  READY_FOR_APPROVAL: 'Все позиции обработаны, ожидается ваше подтверждение',
  APPROVED: 'Заявка согласована, готовим счёт',
  AWAITING_PAYMENT: 'Счёт выставлен, ожидаем оплату',
  PAID: 'Оплата получена, готовим к отгрузке',
  IN_DELIVERY: 'Товар отгружен',
  COMPLETED: 'Заказ выполнен',
  CANCELLED: 'Заказ отменён',
}

export const ORDER_STATUS_PROGRESS: Record<OrderStatus, number> = {
  RECEIVED: 10,
  IN_SELECTION: 25,
  READY_FOR_APPROVAL: 40,
  APPROVED: 55,
  AWAITING_PAYMENT: 70,
  PAID: 80,
  IN_DELIVERY: 90,
  COMPLETED: 100,
  CANCELLED: 0,
}

export function formatPrice(kopecks: number | null | undefined): string {
  if (kopecks === null || kopecks === undefined) return '—'
  const rubles = kopecks / 100
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rubles)
}
