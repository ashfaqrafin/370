'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Package,
  MapPin,
  Truck,
  Clock,
  Star,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  Shield,
  Snowflake,
  AlertTriangle,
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
    HELD: 'bg-yellow-100 text-yellow-800',
    RELEASED: 'bg-green-100 text-green-800',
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
    HELD: 'Held in Escrow',
    RELEASED: 'Released',
  }
  return labels[status] ?? status
}

const MILESTONE_FLOW = [
  'PENDING',
  'ASSIGNED',
  'HUB_SORTING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
]

const MILESTONE_ICONS: Record<string, string> = {
  PENDING: '📋',
  ASSIGNED: '🚴',
  HUB_SORTING: '🏭',
  OUT_FOR_DELIVERY: '🛵',
  DELIVERED: '✅',
  CANCELLED: '❌',
}

export default function SenderOrderDetailPage() {
  const params = useParams()
  const orderId = params.id as string

  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  // Rating state
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [ratingSubmitting, setRatingSubmitting] = useState(false)
  const [ratingSubmitted, setRatingSubmitted] = useState(false)
  const [ratingError, setRatingError] = useState('')

  // Copy tracking link
  const [copied, setCopied] = useState(false)

  const trackingUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/track/${orderId}`
      : `/track/${orderId}`

  useEffect(() => {
    fetch(`/api/orders/${orderId}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true)
          setLoading(false)
          return null
        }
        return r.json()
      })
      .then((data) => {
        if (data) {
          setOrder(data)
          // Check if already rated
          if (data.ratings?.length > 0) setRatingSubmitted(true)
        }
        setLoading(false)
      })
      .catch(() => {
        setNotFound(true)
        setLoading(false)
      })
  }, [orderId])

  async function submitRating() {
    if (!rating) return
    setRatingSubmitting(true)
    setRatingError('')

    const res = await fetch('/api/ratings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderID: orderId, score: rating, comment }),
    })
    const data = await res.json()

    setRatingSubmitting(false)
    if (res.ok) {
      setRatingSubmitted(true)
    } else {
      setRatingError(data.error || 'Failed to submit rating')
    }
  }

  function copyTrackingLink() {
    navigator.clipboard.writeText(trackingUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-64" />
        <div className="h-48 bg-gray-100 rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-40 bg-gray-100 rounded-2xl" />
          <div className="h-40 bg-gray-100 rounded-2xl" />
        </div>
      </div>
    )
  }

  // ── Not found ──
  if (notFound || !order) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card text-center py-20">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold text-lg">Order not found</p>
          <p className="text-gray-400 text-sm mt-1">
            The order ID may be incorrect or you don&apos;t have access.
          </p>
          <Link href="/sender/orders" className="btn-primary inline-flex mt-6">
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  const currentIdx = MILESTONE_FLOW.indexOf(order.orderStatus)
  const isCancelled = order.orderStatus === 'CANCELLED'
  const isDelivered = order.orderStatus === 'DELIVERED'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start gap-4">
        <Link
          href="/sender/orders"
          className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors flex-shrink-0 mt-0.5"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-extrabold text-gray-900">
              Order #{orderId.slice(-8).toUpperCase()}
            </h1>
            <span className={`badge text-sm px-3 py-1 ${getStatusColor(order.orderStatus)}`}>
              {getStatusLabel(order.orderStatus)}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1">Placed {formatDate(order.placedAt)}</p>
        </div>
      </div>

      {/* ── Delivery complete banner ── */}
      {isDelivered && (
        <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0">
            ✅
          </div>
          <div>
            <p className="font-extrabold text-green-800 text-lg">Package Delivered!</p>
            <p className="text-green-700 text-sm mt-0.5">
              Your package was successfully delivered. Payment has been released to the courier.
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
              This order was cancelled. If funds were escrowed, they will be refunded.
            </p>
          </div>
        </div>
      )}

      {/* ── Tracking Timeline ── */}
      <div className="card">
        <h2 className="font-extrabold text-gray-900 text-lg mb-6 flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-500" />
          Tracking Timeline
        </h2>

        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100" />

          <div className="space-y-5">
            {MILESTONE_FLOW.map((milestone, idx) => {
              const reached = !isCancelled && currentIdx >= idx
              const isCurrent = currentIdx === idx && !isCancelled
              const ms = (order.milestones ?? []).find((m: any) => m.status === milestone)

              return (
                <div key={milestone} className="flex items-start gap-4 relative">
                  {/* Node */}
                  <div
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 z-10 text-sm transition-all ${
                      isCurrent
                        ? 'bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-200 scale-110'
                        : reached
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'bg-white border-gray-200 text-gray-300'
                    }`}
                  >
                    {reached ? (
                      isCurrent ? (
                        MILESTONE_ICONS[milestone]
                      ) : (
                        <CheckCircle className="w-5 h-5" />
                      )
                    ) : (
                      <span className="text-xs font-bold">{idx + 1}</span>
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
                        {getStatusLabel(milestone)}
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
                      <p className="text-xs text-gray-500 mt-1">{ms.notes}</p>
                    )}
                    {ms?.locationLat && (
                      <p className="text-xs text-blue-500 mt-1">
                        📍 {Number(ms.locationLat).toFixed(4)},{' '}
                        {Number(ms.locationLng).toFixed(4)}
                      </p>
                    )}
                    {!reached && !ms && (
                      <p className="text-xs text-gray-300 mt-0.5">Not yet reached</p>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Cancelled milestone */}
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

      {/* ── Info cards grid ── */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Parcel Info */}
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
          {/* Flags */}
          <div className="flex flex-wrap gap-2 pt-1">
            {order.parcel?.isFragile && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-lg border border-red-100">
                <AlertTriangle className="w-3 h-3" /> Fragile
              </span>
            )}
            {order.parcel?.isPerishable && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg border border-blue-100">
                <Snowflake className="w-3 h-3" /> Perishable
              </span>
            )}
            {order.parcel?.requiresCertified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-50 text-purple-600 px-2.5 py-1 rounded-lg border border-purple-100">
                <Shield className="w-3 h-3" /> Certified Required
              </span>
            )}
            {!order.parcel?.isFragile &&
              !order.parcel?.isPerishable &&
              !order.parcel?.requiresCertified && (
                <span className="text-xs text-gray-400 italic">No special handling</span>
              )}
          </div>
        </div>

        {/* Payment Info */}
        <div className="card space-y-3">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
            💳 Payment
          </h3>
          <dl className="space-y-2">
            {[
              {
                label: 'Quoted Fee',
                value: formatCurrency(order.quotedFee),
                bold: true,
              },
              { label: 'Urgency Factor', value: `${order.urgencyFactor}×` },
              {
                label: 'Payment Status',
                value: getStatusLabel(order.paymentStatus),
              },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-gray-500">{row.label}</span>
                <span className={row.bold ? 'font-extrabold text-gray-900' : 'font-semibold text-gray-800'}>
                  {row.value}
                </span>
              </div>
            ))}
          </dl>

          {order.transaction && (
            <>
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">
                  Transaction Breakdown
                </p>
                {[
                  {
                    label: 'Total Amount',
                    value: formatCurrency(order.transaction.amount),
                  },
                  {
                    label: 'Platform Fee (15%)',
                    value: formatCurrency(order.transaction.platformFee),
                  },
                  {
                    label: 'Courier Payout (85%)',
                    value: formatCurrency(order.transaction.courierPayout),
                  },
                  {
                    label: 'Escrow Status',
                    value: order.transaction.status,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-xs">
                    <span className="text-gray-400">{row.label}</span>
                    <span className="font-semibold text-gray-700">{row.value}</span>
                  </div>
                ))}
              </div>

              {order.transaction.releasedAt && (
                <p className="text-xs text-green-600 font-medium">
                  ✓ Released on {formatDate(order.transaction.releasedAt)}
                </p>
              )}
            </>
          )}

          {/* Escrow badge */}
          <div
            className={`text-xs font-medium px-3 py-2 rounded-xl border flex items-center gap-2 ${
              order.paymentStatus === 'RELEASED'
                ? 'bg-green-50 text-green-700 border-green-100'
                : order.paymentStatus === 'HELD'
                  ? 'bg-yellow-50 text-yellow-700 border-yellow-100'
                  : 'bg-gray-50 text-gray-600 border-gray-100'
            }`}
          >
            <span>
              {order.paymentStatus === 'RELEASED'
                ? '✓ Funds released to courier'
                : order.paymentStatus === 'HELD'
                  ? '🔒 Funds held securely in escrow'
                  : '⏳ Awaiting payment'}
            </span>
          </div>
        </div>

        {/* Route Info */}
        <div className="card space-y-4">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-500" />
            Route
          </h3>

          <div className="space-y-3">
            {/* Pickup */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 text-green-700 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                A
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-800">
                  {order.pickupHub?.hubName ?? '—'}
                </p>
                {order.pickupHub?.address && (
                  <p className="text-xs text-gray-400 mt-0.5">{order.pickupHub.address}</p>
                )}
                {order.pickupHub?.zone && (
                  <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md mt-1 inline-block">
                    {order.pickupHub.zone.zoneName}
                  </span>
                )}
              </div>
            </div>

            {/* Route line */}
            <div className="flex items-center gap-2 ml-4">
              <div className="w-0.5 h-6 bg-gradient-to-b from-green-300 to-red-300 mx-auto" />
            </div>

            {/* Drop */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-red-100 text-red-700 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                B
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-800">
                  {order.dropHub?.hubName ?? '—'}
                </p>
                {order.dropHub?.address && (
                  <p className="text-xs text-gray-400 mt-0.5">{order.dropHub.address}</p>
                )}
                {order.dropHub?.zone && (
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md mt-1 inline-block">
                    {order.dropHub.zone.zoneName}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Courier Info */}
        <div className="card space-y-3">
          <h3 className="font-extrabold text-gray-900 flex items-center gap-2">
            <Truck className="w-4 h-4 text-orange-500" />
            Courier
          </h3>

          {order.courier ? (
            <>
              <div className="flex items-center gap-3 bg-blue-50 rounded-xl p-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                  🚴
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    {order.courier.user?.email ?? 'Courier'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.courier.vehicleType ?? 'Vehicle not specified'}
                  </p>
                </div>
              </div>
              <dl className="space-y-2">
                {[
                  {
                    label: 'Trust Index',
                    value: `⭐ ${Number(order.courier.trustIndex ?? 0).toFixed(1)} / 5.0`,
                  },
                  {
                    label: 'Certification',
                    value:
                      order.courier.certificationLevel === 'CERTIFIED'
                        ? '🛡️ Certified'
                        : '⭐ Standard',
                  },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-sm">
                    <span className="text-gray-500">{row.label}</span>
                    <span className="font-semibold text-gray-800">{row.value}</span>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4 text-center">
              <p className="text-yellow-700 font-semibold text-sm">
                Awaiting Courier Assignment
              </p>
              <p className="text-yellow-600 text-xs mt-1">
                A courier will accept your order shortly
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Rating Section ── */}
      {isDelivered && (
        <div className="card">
          <h2 className="font-extrabold text-gray-900 text-lg mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Rate This Delivery
          </h2>

          {ratingSubmitted ? (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-green-800">Rating submitted!</p>
                <p className="text-green-600 text-sm mt-0.5">
                  Thank you for your feedback. It helps improve courier Trust Scores.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="label mb-2">Your Rating</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="text-3xl transition-transform hover:scale-110 focus:outline-none"
                      aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    >
                      <span
                        className={
                          star <= (hoverRating || rating) ? 'text-yellow-400' : 'text-gray-200'
                        }
                      >
                        ★
                      </span>
                    </button>
                  ))}
                  {(hoverRating || rating) > 0 && (
                    <span className="ml-3 text-sm font-semibold text-gray-600">
                      {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent!'][hoverRating || rating]}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Comment (optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was your delivery experience? Any feedback for the courier?"
                  className="input resize-none h-24"
                  maxLength={500}
                />
                <p className="text-xs text-gray-400 mt-1 text-right">
                  {comment.length}/500
                </p>
              </div>

              {ratingError && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-xl border border-red-100">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {ratingError}
                </div>
              )}

              <button
                onClick={submitRating}
                disabled={!rating || ratingSubmitting}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {ratingSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <Star className="w-4 h-4" />
                    Submit Rating
                  </>
                )}
              </button>

              <p className="text-xs text-gray-400">
                Your rating (weighted at 60% sender contribution) updates the courier&apos;s
                Trust Index, which determines eligibility for high-value deliveries.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── Public Tracking Link ── */}
      <div className="card bg-gray-50 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <ExternalLink className="w-4 h-4 text-gray-500" />
            Share Tracking Link
          </h3>
          <Link
            href={`/track/${orderId}`}
            target="_blank"
            className="text-xs text-orange-500 font-semibold hover:underline flex items-center gap-1"
          >
            Open <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Share this public link with the recipient — no login required.
        </p>
        <div className="flex items-center gap-2">
          <code className="flex-1 text-xs bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-blue-600 truncate font-mono">
            {trackingUrl}
          </code>
          <button
            onClick={copyTrackingLink}
            className={`flex-shrink-0 flex items-center gap-1.5 text-xs font-semibold px-3 py-2.5 rounded-xl border transition-all ${
              copied
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
            }`}
          >
            {copied ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" /> Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
