import Link from 'next/link'
import { Truck, Package, MapPin, Clock, CheckCircle } from 'lucide-react'

const STATUS_FLOW = ['PENDING', 'ASSIGNED', 'HUB_SORTING', 'OUT_FOR_DELIVERY', 'DELIVERED']

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  ASSIGNED: 'Courier Assigned',
  HUB_SORTING: 'Hub Sorting',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
}

const MILESTONE_ICONS: Record<string, string> = {
  PENDING: '📋',
  ASSIGNED: '🚴',
  HUB_SORTING: '🏭',
  OUT_FOR_DELIVERY: '🛵',
  DELIVERED: '✅',
  CANCELLED: '❌',
}

const STATUS_DESCRIPTIONS: Record<string, string> = {
  PENDING: 'Your order has been placed and is waiting for a courier to accept it.',
  ASSIGNED: 'A courier has accepted your delivery and will pick it up soon.',
  HUB_SORTING: 'Your parcel has arrived at a sorting hub and is being processed.',
  OUT_FOR_DELIVERY: 'Your parcel is on the way! The courier is heading to the destination.',
  DELIVERED: 'Your parcel has been successfully delivered. Thank you for using UrbanLogix!',
  CANCELLED: 'This order has been cancelled.',
}

function formatDate(date: string): string {
  return new Date(date).toLocaleString('en-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
}

async function getOrder(id: string) {
  try {
    const baseUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/track/${id}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export default async function PublicTrackingPage({
  params,
}: {
  params: { id: string }
}) {
  const order = await getOrder(params.id)
  const orderId = params.id

  const currentIdx = order ? STATUS_FLOW.indexOf(order.orderStatus) : -1
  const isCancelled = order?.orderStatus === 'CANCELLED'
  const isDelivered = order?.orderStatus === 'DELIVERED'
  const progressPct = order
    ? isCancelled
      ? 0
      : Math.round(((currentIdx + 1) / STATUS_FLOW.length) * 100)
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50">
      {/* ── Navbar ── */}
      <nav className="bg-white/90 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-orange-500 text-white p-2 rounded-xl">
              <Truck className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg text-gray-900">UrbanLogix</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        {/* ── Page header ── */}
        <div className="text-center">
          <p className="text-xs font-bold text-orange-600 uppercase tracking-widest mb-2">
            Package Tracking
          </p>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Order #{orderId.slice(-8).toUpperCase()}
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Real-time status updates for your UrbanLogix delivery
          </p>
        </div>

        {/* ── Order not found ── */}
        {!order && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              🔍
            </div>
            <p className="text-gray-800 font-bold text-xl">Order Not Found</p>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              We couldn't find an order with ID{' '}
              <span className="font-mono font-bold text-gray-700">
                #{orderId.slice(-8).toUpperCase()}
              </span>
              . Please double-check the tracking link or contact the sender.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors"
              >
                Go to Homepage
              </Link>
            </div>
          </div>
        )}

        {/* ── Order found ── */}
        {order && (
          <>
            {/* Status Hero Banner */}
            <div
              className={`rounded-2xl p-6 text-white text-center shadow-lg ${
                isDelivered
                  ? 'bg-gradient-to-r from-green-500 to-green-600 shadow-green-200'
                  : isCancelled
                    ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-red-200'
                    : 'bg-gradient-to-r from-orange-500 to-orange-600 shadow-orange-200'
              }`}
            >
              <div className="text-4xl mb-2">
                {MILESTONE_ICONS[order.orderStatus] ?? '📦'}
              </div>
              <p className="text-white/80 text-sm font-medium mb-1">Current Status</p>
              <p className="text-3xl font-extrabold">
                {STATUS_LABELS[order.orderStatus] ?? order.orderStatus}
              </p>
              <p className="text-white/80 text-sm mt-3 max-w-sm mx-auto leading-relaxed">
                {STATUS_DESCRIPTIONS[order.orderStatus] ?? ''}
              </p>

              {/* Progress bar */}
              {!isCancelled && (
                <div className="mt-5">
                  <div className="h-2 bg-white/30 rounded-full overflow-hidden max-w-xs mx-auto">
                    <div
                      className="h-2 bg-white rounded-full transition-all duration-700"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="text-white/70 text-xs mt-1.5">{progressPct}% complete</p>
                </div>
              )}
            </div>

            {/* ── Tracking Timeline ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-extrabold text-gray-900 text-lg mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-500" />
                Tracking Timeline
              </h2>

              <div className="relative">
                {/* Vertical connector line */}
                <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100" />

                <div className="space-y-6">
                  {STATUS_FLOW.map((status, idx) => {
                    const reached = !isCancelled && currentIdx >= idx
                    const isCurrent = currentIdx === idx && !isCancelled
                    const ms = (order.milestones ?? []).find(
                      (m: any) => m.status === status
                    )

                    return (
                      <div key={status} className="flex items-start gap-4 relative">
                        {/* Milestone node */}
                        <div
                          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 z-10 transition-all ${
                            isCurrent
                              ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-200 scale-110'
                              : reached
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'bg-white border-gray-200 text-gray-300'
                          }`}
                        >
                          {reached ? (
                            isCurrent ? (
                              <span className="text-sm">{MILESTONE_ICONS[status]}</span>
                            ) : (
                              <CheckCircle className="w-5 h-5" />
                            )
                          ) : (
                            <span className="text-xs font-bold">{idx + 1}</span>
                          )}
                        </div>

                        {/* Milestone content */}
                        <div
                          className={`flex-1 pb-2 rounded-xl transition-all ${
                            isCurrent
                              ? 'bg-orange-50 border border-orange-200 px-4 py-3 -ml-1'
                              : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <p
                                className={`text-sm font-bold ${
                                  reached ? 'text-gray-900' : 'text-gray-400'
                                }`}
                              >
                                {STATUS_LABELS[status] ?? status}
                              </p>
                              {isCurrent && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-2.5 py-0.5 rounded-full">
                                  <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                                  Live
                                </span>
                              )}
                            </div>
                            {ms?.changedAt && (
                              <p className="text-xs text-gray-400 whitespace-nowrap">
                                {formatDate(ms.changedAt)}
                              </p>
                            )}
                          </div>

                          {ms?.notes && (
                            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                              {ms.notes}
                            </p>
                          )}

                          {ms?.locationLat && (
                            <div className="flex items-center gap-1 mt-1">
                              <MapPin className="w-3 h-3 text-blue-400 flex-shrink-0" />
                              <p className="text-xs text-blue-500 font-mono">
                                {Number(ms.locationLat).toFixed(4)},{' '}
                                {Number(ms.locationLng).toFixed(4)}
                              </p>
                              <a
                                href={`https://www.google.com/maps?q=${ms.locationLat},${ms.locationLng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-blue-400 hover:text-blue-600 font-semibold ml-1"
                              >
                                Map ↗
                              </a>
                            </div>
                          )}

                          {!reached && !ms && (
                            <p className="text-xs text-gray-300 mt-0.5 italic">
                              Not yet reached
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}

                  {/* Cancelled node */}
                  {isCancelled && (
                    <div className="flex items-start gap-4 relative">
                      <div className="w-10 h-10 rounded-full border-2 bg-red-500 border-red-500 text-white flex items-center justify-center flex-shrink-0 z-10 text-sm">
                        ❌
                      </div>
                      <div className="flex-1 bg-red-50 border border-red-200 rounded-xl px-4 py-3 -ml-1">
                        <p className="text-sm font-bold text-red-700">Cancelled</p>
                        {(order.milestones ?? [])
                          .filter((m: any) => m.status === 'CANCELLED')
                          .map((ms: any) => (
                            <p key={ms.milestoneID} className="text-xs text-red-500 mt-0.5">
                              {formatDate(ms.changedAt)}
                              {ms.notes && ` — ${ms.notes}`}
                            </p>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Info Cards Row ── */}
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Parcel info */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-3">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-sm">
                  <Package className="w-4 h-4 text-orange-500" />
                  Parcel Details
                </h3>
                <dl className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Item Type</span>
                    <span className="font-semibold text-gray-800">
                      {order.parcel?.itemType ?? '—'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Weight</span>
                    <span className="font-semibold text-gray-800">
                      {order.parcel?.weightKG ?? 0} kg
                    </span>
                  </div>
                  {order.parcel?.dimensionsCM && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Dimensions</span>
                      <span className="font-semibold text-gray-800">
                        {order.parcel.dimensionsCM}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Order Placed</span>
                    <span className="font-semibold text-gray-800 text-xs">
                      {formatDate(order.placedAt)}
                    </span>
                  </div>
                </dl>

                {/* Special flags */}
                {(order.parcel?.isFragile || order.parcel?.isPerishable) && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-50">
                    {order.parcel?.isFragile && (
                      <span className="text-xs font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-lg border border-red-100">
                        ⚠️ Fragile
                      </span>
                    )}
                    {order.parcel?.isPerishable && (
                      <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-100">
                        ❄️ Perishable
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Route info */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-orange-500" />
                  Delivery Route
                </h3>

                {/* Pickup */}
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-green-100 text-green-700 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                    A
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-green-600 uppercase tracking-wide">
                      Pickup Hub
                    </p>
                    <p className="text-sm font-bold text-gray-800 mt-0.5">
                      {order.pickupHub?.hubName ?? '—'}
                    </p>
                    {order.pickupHub?.address && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {order.pickupHub.address}
                      </p>
                    )}
                  </div>
                </div>

                {/* Connector */}
                <div className="ml-4 flex items-center gap-2">
                  <div className="w-0.5 h-5 bg-gradient-to-b from-green-300 to-red-300" />
                  <span className="text-sm text-gray-400">🚴</span>
                </div>

                {/* Drop */}
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-100 text-red-700 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                    B
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-red-600 uppercase tracking-wide">
                      Drop Hub
                    </p>
                    <p className="text-sm font-bold text-gray-800 mt-0.5">
                      {order.dropHub?.hubName ?? '—'}
                    </p>
                    {order.dropHub?.address && (
                      <p className="text-xs text-gray-400 mt-0.5">{order.dropHub.address}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Courier info (if assigned) ── */}
            {order.courier && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <h3 className="font-extrabold text-gray-900 text-sm mb-4 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-orange-500" />
                  Your Courier
                </h3>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                    🚴
                  </div>
                  <div className="flex-1">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div>
                        <p className="text-xs text-gray-400 font-medium">Vehicle</p>
                        <p className="text-sm font-bold text-gray-800 mt-0.5">
                          {order.courier.vehicleType ?? 'Not specified'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">Trust Score</p>
                        <p className="text-sm font-bold text-gray-800 mt-0.5">
                          ⭐ {Number(order.courier.trustIndex ?? 0).toFixed(1)} / 5.0
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 font-medium">Certification</p>
                        <p className="text-sm font-bold text-gray-800 mt-0.5">
                          {order.courier.certificationLevel === 'CERTIFIED'
                            ? '🛡️ Certified'
                            : '⭐ Standard'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Delivered celebration ── */}
            {isDelivered && (
              <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 text-center">
                <p className="text-4xl mb-3">🎉</p>
                <p className="text-xl font-extrabold text-green-800">Package Delivered!</p>
                <p className="text-green-700 text-sm mt-2 leading-relaxed">
                  Your parcel has been successfully delivered. We hope you enjoy your purchase!
                  If you have any issues, please contact the sender.
                </p>
              </div>
            )}

            {/* ── Powered by footer ── */}
            <div className="text-center pb-6">
              <p className="text-xs text-gray-400">
                Powered by{' '}
                <Link href="/" className="font-bold text-orange-500 hover:underline">
                  UrbanLogix
                </Link>{' '}
                — Crowdsourced Urban Delivery Network
              </p>
              <p className="text-xs text-gray-300 mt-1">
                Order ID: <span className="font-mono">{orderId}</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
