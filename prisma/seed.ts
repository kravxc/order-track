import { PrismaClient, OrderStatus, PaymentStatus, ItemStatus } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()

  // Create order from materials/order.json
  const order = await prisma.order.create({
    data: {
      number: '853933',
      status: OrderStatus.READY_FOR_APPROVAL,
      paymentStatus: PaymentStatus.UNPAID,
      totalKopecks: 13178600,
      currency: 'RUB',
      buyerName: 'ООО Учебный покупатель',
      buyerInn: '0000000000',
      buyerKpp: '000000000',
      buyerAddress: 'Учебный адрес, дом 0',
      buyerEmail: 'buyer@example.com',
      invoiceNumber: 'DEMO-853933',
      invoiceFilename: 'invoice-demo.pdf',
      items: {
        create: [
          {
            position: 1,
            clientName: 'Труба НПВХ для наружной канализации SN4 Ду110, 3 м',
            supplierName: 'Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм',
            supplierSku: 'DEMO-001',
            quantity: 8,
            unit: 'шт.',
            unitPriceKopecks: 203800,
            lineTotalKopecks: 1630400,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 2,
            clientName: 'Труба НПВХ SN4 Ду110, 2 м',
            supplierName: 'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм',
            supplierSku: 'DEMO-002',
            quantity: 32,
            unit: 'шт.',
            unitPriceKopecks: 90500,
            lineTotalKopecks: 2896000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 3,
            clientName: 'Отвод DN110 45°',
            supplierName: 'Отвод ПВХ для наружной канализации DN110, 45°',
            supplierSku: 'DEMO-003',
            quantity: 12,
            unit: 'шт.',
            unitPriceKopecks: 41000,
            lineTotalKopecks: 492000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 4,
            clientName: 'Отвод DN110 87°',
            supplierName: 'Отвод ПВХ для наружной канализации DN110, 87°',
            supplierSku: 'DEMO-004',
            quantity: 10,
            unit: 'шт.',
            unitPriceKopecks: 45500,
            lineTotalKopecks: 455000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 5,
            clientName: 'Тройник DN110 45°',
            supplierName: 'Тройник ПВХ для наружной канализации DN110, 45°',
            supplierSku: 'DEMO-005',
            quantity: 6,
            unit: 'шт.',
            unitPriceKopecks: 98000,
            lineTotalKopecks: 588000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 6,
            clientName: 'Муфта DN110',
            supplierName: 'Муфта ПВХ соединительная для наружной канализации DN110',
            supplierSku: 'DEMO-006',
            quantity: 14,
            unit: 'шт.',
            unitPriceKopecks: 26500,
            lineTotalKopecks: 371000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 7,
            clientName: 'Заглушка DN110',
            supplierName: 'Заглушка ПВХ для наружной канализации DN110',
            supplierSku: 'DEMO-007',
            quantity: 8,
            unit: 'шт.',
            unitPriceKopecks: 19000,
            lineTotalKopecks: 152000,
            shippingEta: '2-3 рабочих дня после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 8,
            clientName: 'Труба DN160, 3 м',
            supplierName: 'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм',
            supplierSku: 'DEMO-008',
            quantity: 10,
            unit: 'шт.',
            unitPriceKopecks: 487000,
            lineTotalKopecks: 4870000,
            shippingEta: '5-7 рабочих дней после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 9,
            clientName: 'Клапан обратный DN110',
            supplierName: 'Клапан обратный канализационный DN110',
            supplierSku: 'DEMO-009',
            quantity: 2,
            unit: 'шт.',
            unitPriceKopecks: 862100,
            lineTotalKopecks: 1724200,
            shippingEta: '5-7 рабочих дней после оплаты',
            status: ItemStatus.MATCHED,
          },
          {
            position: 10,
            clientName: 'Тройник DN160/110 45°',
            supplierName: null,
            supplierSku: null,
            quantity: 4,
            unit: 'шт.',
            unitPriceKopecks: null,
            lineTotalKopecks: null,
            shippingEta: null,
            status: ItemStatus.PENDING,
          },
        ],
      },
    },
    include: {
      items: true,
    },
  })

  console.log(`✅ Created order #${order.number} with ${order.items.length} items`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
