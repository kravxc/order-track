import { notFound } from "next/navigation";
import prisma, { ensureDatabaseInitialized } from "@/lib/prisma";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_STATUS_PROGRESS,
  formatPrice,
} from "@/lib/constants";
import { ClockIcon } from "@/components/icons";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}

export default async function OrderPage({
  params,
  searchParams,
}: OrderPageProps) {
  const { id } = await params;
  const { status: statusOverride } = await searchParams;

  await ensureDatabaseInitialized();

  const order = await prisma.order.findUnique({
    where: { number: id },
    include: {
      items: {
        orderBy: { position: "asc" },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const displayStatus =
    statusOverride &&
    ORDER_STATUS_LABELS[statusOverride as keyof typeof ORDER_STATUS_LABELS]
      ? (statusOverride as keyof typeof ORDER_STATUS_LABELS)
      : order.status;

  const { matched, pending } = order.items.reduce(
    (acc, item) => {
      if (item.status === "MATCHED") acc.matched.push(item);
      else if (item.status === "PENDING") acc.pending.push(item);
      return acc;
    },
    { matched: [] as typeof order.items, pending: [] as typeof order.items },
  );

  const matchedItems = matched;
  const pendingItems = pending;

  const showPaymentStatus =
    order.status === "AWAITING_PAYMENT" ||
    order.status === "PAID" ||
    order.status === "IN_DELIVERY" ||
    order.status === "COMPLETED";
  const isPaid =
    order.paymentStatus === "PAID" ||
    order.status === "PAID" ||
    order.status === "IN_DELIVERY" ||
    order.status === "COMPLETED";

  const getStatusColor = (status: keyof typeof ORDER_STATUS_LABELS) => {
    switch (status) {
      case "AWAITING_PAYMENT":
      case "CANCELLED":
        return "bg-amber-100 text-amber-800 border border-amber-300";
      case "PAID":
      case "IN_DELIVERY":
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Заявка №{order.number}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Создана {new Date(order.createdAt).toLocaleDateString("ru-RU")}
              </p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(displayStatus)}`}
              >
                {ORDER_STATUS_LABELS[displayStatus]}
              </span>
              {showPaymentStatus && (
                <span
                  className={`text-sm ${isPaid ? "text-gray-600" : "text-amber-600"}`}
                >
                  {isPaid ? "✓ Оплачено" : "○ Ожидает оплаты"}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-xs text-gray-600 mb-2">
              <span>Прогресс обработки</span>
              <span>{ORDER_STATUS_PROGRESS[displayStatus]}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${ORDER_STATUS_PROGRESS[displayStatus]}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {ORDER_STATUS_DESCRIPTIONS[displayStatus]}
            </p>
          </div>
        </div>

        {/* Buyer Info */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Реквизиты покупателя
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-gray-500">Организация</dt>
              <dd className="font-medium text-gray-900 mt-1">
                {order.buyerName}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">ИНН / КПП</dt>
              <dd className="font-medium text-gray-900 mt-1">
                {order.buyerInn} / {order.buyerKpp || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Адрес</dt>
              <dd className="font-medium text-gray-900 mt-1">
                {order.buyerAddress}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Email</dt>
              <dd className="font-medium text-gray-900 mt-1">
                {order.buyerEmail}
              </dd>
            </div>
          </dl>
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded text-sm text-amber-800">
            ⚠️ Вымышленные учебные реквизиты. Не для реальных платежей.
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Товарные позиции
            </h2>
            <span className="text-sm text-gray-600">
              {matchedItems.length} из {order.items.length} подобрано
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-y border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">
                    Запрос клиента
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700">
                    Предложение поставщика
                  </th>
                  <th className="px-6 py-3 text-right font-medium text-gray-700 whitespace-nowrap min-w-[100px]">
                    Кол‑во
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-700 whitespace-nowrap">
                    Цена
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-700 whitespace-nowrap">
                    Сумма
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 whitespace-nowrap">
                    Срок
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {order.items.map((item) => (
                  <tr
                    key={item.id}
                    className={item.status === "PENDING" ? "bg-gray-50" : ""}
                  >
                    <td className="px-4 py-4">
                      <div className="text-gray-900">{item.clientName}</div>
                    </td>
                    <td className="px-4 py-4">
                      {item.supplierName ? (
                        <div>
                          <div className="text-gray-900">
                            {item.supplierName}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Артикул: {item.supplierSku}
                          </div>
                        </div>
                      ) : (
                        <div className="text-amber-600 text-sm">
                          <span className="inline-flex items-center gap-1">
                            <ClockIcon />
                            Ожидает подбора
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-900 whitespace-nowrap">
                      {item.quantity}&nbsp;{item.unit}
                    </td>
                    <td className="px-4 py-4 text-right text-gray-900 whitespace-nowrap">
                      {formatPrice(item.unitPriceKopecks)}
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900 whitespace-nowrap">
                      {formatPrice(item.lineTotalKopecks)}
                    </td>
                    <td className="px-4 py-4 text-xs text-gray-600">
                      {item.shippingEta || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pendingItems.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>Обратите внимание:</strong> {pendingItems.length}{" "}
                {pendingItems.length === 1
                  ? "позиция ожидает"
                  : "позиции ожидают"}{" "}
                подбора. Итоговая сумма может измениться после обработки всех
                позиций.
              </p>
            </div>
          )}
        </div>

        {/* Total and Invoice */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-sm text-gray-600">
                Итого по подобранным позициям:
              </div>
              <div className="text-3xl font-bold text-gray-900 mt-1">
                {formatPrice(order.totalKopecks)}
              </div>
              {pendingItems.length > 0 && (
                <div className="text-xs text-gray-500 mt-1">
                  * Предварительная оценка, может измениться
                </div>
              )}
            </div>

            {order.invoiceNumber && (
              <div>
                <a
                  href={`/api/invoice/${order.number}`}
                  download={
                    order.invoiceFilename || `invoice-${order.number}.pdf`
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  Скачать счёт
                </a>
                <div className="text-xs text-gray-500 mt-2 text-center">
                  Счёт №{order.invoiceNumber}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Demo Status Switcher (for demonstration) */}
        <div className="mt-6 p-4 bg-gray-100 rounded-lg border border-gray-300">
          <p className="text-xs text-gray-600 mb-2">
            <strong>Демонстрация статусов:</strong> В реальном приложении
            статусы меняются автоматически. Для демонстрации добавьте параметр
            ?status= к URL:
          </p>
          <div className="flex flex-wrap gap-2 text-xs">
            {Object.entries(ORDER_STATUS_LABELS).map(([key, label]) => (
              <a
                key={key}
                href={`?status=${key}`}
                className="px-3 py-1 bg-white border border-gray-300 rounded hover:bg-gray-50 text-gray-900 no-underline"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
