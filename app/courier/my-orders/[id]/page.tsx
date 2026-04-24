'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Package,
  MapPin,
  CheckCircle,
  AlertCircle,
  Clock,
  Shield,
  Snowflake,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react'

function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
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

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    ASSIGNED: 'bg-blue-100 text-blue-800',
    HUB_SORTING: 'bg-purple-100 text-purple-800',
    OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800',
    DELIVERED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-800'
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Pending',
    ASSIGNED: 'Assigned',
    HUB_SORTING: 'Hub Sorting',
    OUT_FOR_DELIVERY: 'Out for Delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
  }
  return labels[status] ?? status
}

const STATUS_FLOW = ['PENDING', 'ASSIGNED', 'HUB_SORTING', 'OUT_FOR_DELIVERY', 'DELIVERED']

const NEXT_ACTION_LABELS: Record<string, { label: string; notes: string; emoji: string }> = {
  HUB_SORTING: {
    label: 'Mark as Arrived at Hub',
    notes: 'Parcel checked in at sorting hub',
    emoji: '🏭',
  },
  OUT_FOR_DELIVERY: {
    label: 'Mark as Out for Delivery',
    notes: 'Parcel picked up, heading to destination',
    emoji: '🛵',
  },
  DELIVERED: {
    label: 'Confirm Delivery',
    notes: 'Parcel delivered to recipient successfully',
    emoji: '✅',
  },
}

const MILESTONE_ICONS: Record<string, string> = {
  PENDING: '📋',
  ASSIGNED: '🚴',
  HUB_SORTING: '🏭',
  OUT_FOR_DELIVERY: '🛵',
  DELIVERED: '✅',
  CANCELLED: '❌',
}

export default function CourierOrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string

  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function loadOrder() {
    try {
      const res = await fetch(`/api/orders/${orderId}`)
      if (res.status === 404) {
        setNotFound(true)
        return
      }
      const data = await res.json()
      setOrder(data)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrder()
  }, [orderId])

  async function updateStatus(newStatus: string) {
    setUpdating(true)
    setMessage(null)

    const actionInfo = NEXT_ACTION_LABELS[newStatus]

    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        notes: actionInfo?.notes ?? `Status updated to ${getStatusLabel(newStatus)}`,
      }),
    })

    const data = await res.json()
    setUpdating(false)

    if (res.ok) {
      setMessage({
        type: 'success',
        text:
          newStatus === 'DELIVERED'
            ? '🎉 Delivery confirmed! Payment has been released to your wallet.'
            : `Status updated to "${getStatusLabel(newStatus)}" successfully.`,
      })
      await loadOrder()
    } else {
      setMessage({ type: 'error', text: data.error || 'Failed to update status. Please try again.' })
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-200 rounded-xl" />
          <div className="h-7 bg-gray-200 rounded-xl w-48" />
        </div>
        <div className="h-40 bg-gray-100 rounded-2xl" />
        <div className="h-32 bg-gray-100 rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-32 bg-gray-100 rounded-2xl" />
          <div className="h-32 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    )
  }

  // ── Not found ──
  if (notFound || !order) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-20">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold text-lg">Order not found</p>
          <p className="text-gray-400 text-sm mt-1">
            This order may not exist or you may not have access to it.
          </p>
          <Link href="/courier/my-orders" className="btn-primary inline-flex mt-6">
            Back to My Deliveries
          </Link>
        </div>
      </div>
    )
  }

  const currentIdx = STATUS_FLOW.indexOf(order.orderStatus)
  const isDelivered = order.orderStatus === 'DELIVERED'
  const isCancelled = order.orderStatus === 'CANCELLED'
  const nextStatus =
    !isDelivered && !isCancelled && currentIdx < STATUS_FLOW.length - 1
      ? STATUS_FLOW[currentIdx + 1]
      : null
  // Only allow couriers to advance from ASSIGNED onward (not PENDING)
  const canAdvance = nextStatus !== null && nextStatus !== 'ASSIGNED' && currentIdx >= 1
  const nextActionInfo = nextStatus ? NEXT_ACTION_LABELS[nextStatus] : null
  const courierPayout = order.transaction ? Number(order.transaction.courierPayout) : Number(order.quotedFee) * 0.85

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start gap-4">
        <Link
          href="/courier/my-orders"
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors flex-shrink-0 mt-0.5"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-extrabold text-gray-900">
              Delivery #{orderId.slice(-8).toUpperCase()}
            </h1>
            <span className={`badge text-sm px-3 py-1 ${getStatusColor(order.orderStatus)}`}>
              {getStatusLabel(order.orderStatus)}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">
            Accepted {formatDate(order.placedAt)}
          </p>
        </div>
      </div>

      {/* ── Status message ── */}
      {message && (
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border text-sm font-medium ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-red-50 text-red-700 border-red-100'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          )}
          <p className="flex-1">{message.text}</p>
          <button
            onClick={() => setMessage(null)}
            className="opacity-50 hover:opacity-100 flex-shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* ── Delivered banner ── */}
      {isDelivered && (
        <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="text-3xl flex-shrink-0">🎉</div>
          <div>
            <p className="font-extrabold text-green-800 text-lg">Delivery Complete!</p>
            <p className="text-green-700 text-sm mt-0.5">
              Payment of{' '}
              <span className="font-bold">{formatCurrency(courierPayout)}</span> has been
              released to your wallet.
            </p>
          </div>
        </div>
      )}

      {/* ── Cancelled banner ── */}
      {isCancelled && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
          <div>
            <p className="font-bold text-red-800">Order Cancelled</p>
            <p className="text-red-600 text-sm mt-0.5">
              This order has been cancelled and is no longer active.
            </p>
          </div>
        </div>
      )}

      {/* ── Next Action Card ── */}
      {canAdvance && nextActionInfo && (
        <div className="bg-orange-50 border-2 border-orange-200 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-4">
            <div className="text-2xl flex-shrink-0">{nextActionInfo.emoji}</div>
            <div>
              <p className="font-extrabold text-orange-900">Action Required</p>
              <p className="text-orange-700 text-sm mt-0.5">{nextActionInfo.notes}</p>
            </div>
          </div>
          <button
            onClick={() => nextStatus && updateStatus(nextStatus)}
            disabled={updating}
            className="w-full btn-primary py-3 font-bold text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {updating ? (
              <>
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Updating…
              </>
            ) : (
              <>
                {nextActionInfo.emoji} {nextActionInfo.label}
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      )}

      {/* ── Tracking Timeline ── */}
      <div className="card">
        <h2 className="font-extrabold text-gray-900 text-lg mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          Delivery Timeline
        </h2>

        <div className="relative">
          <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100" />
          <div className="space-y-5">
            {STATUS_FLOW.map((status, idx) => {
              const reached = !isCancelled && currentIdx >= idx
              const isCurrent = currentIdx === idx && !isCancelled
              const ms = (order.milestones ?? []).find((m: any) => m.status === status)

              return (
                <div key={status} className="flex items-start gap-4 relative">
                  {/* Node */}
                  <div
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 z-10 transition-all ${
                      isCurrent
                        ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-200 scale-110'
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
                      <span className="text-xs font-bold text-gray-400">{idx + 1}</span>
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={`flex-1 pb-2 rounded-xl transition-all ${
                      isCurrent ? 'bg-orange-50 border border-orange-100 px-3 py-2 -ml-1' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <p
                        className={`text-sm font-bold ${
                          reached ? 'text-gray-900' : 'text-gray-400'
                        }`}
                      >
                        {getStatusLabel(status)}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                            Current
                          </span>
                        )}
                      </p>
                      {ms && (
                        <p className="text-xs text-gray-400">{formatDate(ms.changedAt)}</p>
                      )}
                    </div>
                    {ms?.notes && (
                      <p className="text-xs text-gray-500 mt-0.5">{ms.notes}</p>
                    )}
                    {ms?.locationLat && (
                      <p className="text-xs text-blue-500 mt-0.5">
                        📍 {Number(ms.locationLat).toFixed(4)}, {Number(ms.locationLng).toFixed(4)}
                      </p>
                    )}
                    {!reached && (
                      <p className="text-xs text-gray-300 mt-0.5">Not yet reached</p>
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
                <div className="flex-1 pb-2">
                  <p className="text-sm font-bold text-red-700">Cancelled</p>
                  {(order.milestones ?? [])
                    .filter((m: any) => m.status === 'CANCELLED')
                    .map((ms: any) => (
                      <p key={ms.milestoneID} className="text-xs text-gray-400 mt-0.5">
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

      {/* ── Info cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Parcel Details */}
        <div className="card space-y-3">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-orange-500" />
            Parcel Details
          </h3>
          <dl className="space-y-2">
            {[
              { label: 'Item Type', value: order.parcel?.itemType ?? '—' },
              { label: 'Weight', value: `${order.parcel?.weightKG ?? 0} kg` },
              { label: 'Dimensions', value: order.parcel?.dimensionsCM || '—' },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-gray-500">{row.label}</span>
                <span className="font-semibold text-gray-800">{row.value}</span>
              </div>
            ))}
          </dl>
          {/* Special flags */}
          <div className="flex flex-wrap gap-2 pt-1">
            {order.parcel?.isFragile && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-lg border border-red-100">
                <AlertTriangle className="w-3 h-3" /> Handle Fragile
              </span>
            )}
            {order.parcel?.isPerishable && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-100">
                <Snowflake className="w-3 h-3" /> Perishable
              </span>
            )}
            {order.parcel?.requiresCertified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-50 text-purple-600 px-2.5 py-1 rounded-lg border border-purple-100">
                <Shield className="w-3 h-3" /> Certified
              </span>
            )}
            {!order.parcel?.isFragile && !order.parcel?.isPerishable && !order.parcel?.requiresCertified && (
              <span className="text-xs text-gray-400 italic">No special handling required</span>
            )}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="card space-y-3">
          <h3 className="font-extrabold text-gray-900">💰 Your Earnings</h3>
          <dl className="space-y-2">
            {[
              { label: 'Total Order Fee', value: formatCurrency(order.quotedFee) },
              { label: 'Platform Fee (15%)', value: formatCurrency(Number(order.quotedFee) * 0.15) },
              { label: 'Your Payout (85%)', value: formatCurrency(courierPayout), highlight: true },
              { label: 'Payment Status', value: order.transaction?.status ?? order.paymentStatus },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-gray-500">{row.label}</span>
                <span
                  className={
                    row.highlight
                      ? 'font-extrabold text-green-600 text-base'
                      : 'font-semibold text-gray-800'
                  }
                >
                  {row.value}
                </span>
              </div>
            ))}
          </dl>

          {/* Escrow status badge */}
          <div
            className={`text-xs font-medium px-3 py-2 rounded-xl border flex items-center gap-2 ${
              isDelivered
                ? 'bg-green-50 text-green-700 border-green-100'
                : 'bg-yellow-50 text-yellow-700 border-yellow-100'
            }`}
          >
            {isDelivered
              ? '✓ Payment released to your wallet'
              : '🔒 Payment held in escrow until delivery'}
          </div>
        </div>

        {/* Route */}
        <div className="card space-y-4 sm:col-span-2">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-500" />
            Route
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Pickup */}
            <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
              <div className="w-9 h-9 bg-green-100 text-green-700 rounded-xl flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-green-600 uppercase tracking-wide mb-0.5">
                  Pickup Hub
                </p>
                <p className="font-bold text-gray-900 text-sm">
                  {order.pickupHub?.hubName ?? '—'}
                </p>
                {order.pickupHub?.address && (
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {order.pickupHub.address}
                  </p>
                )}
                {order.pickupHub?.zone && (
                  <span className="inline-block mt-1.5 text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-md">
                    {order.pickupHub.zone.zoneName}
                  </span>
                )}
              </div>
            </div>

            {/* Drop */}
            <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4">
              <div className="w-9 h-9 bg-red-100 text-red-700 rounded-xl flex items-center justify-center font-bold flex-shrink-0 mt-0.5">
                B
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-red-600 uppercase tracking-wide mb-0.5">
                  Drop Hub
                </p>
                <p className="font-bold text-gray-900 text-sm">
                  {order.dropHub?.hubName ?? '—'}
                </p>
                {order.dropHub?.address && (
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    {order.dropHub.address}
                  </p>
                )}
                {order.dropHub?.zone && (
                  <span className="inline-block mt-1.5 text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded-md">
                    {order.dropHub.zone.zoneName}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
