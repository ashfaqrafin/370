'use client'
import { useEffect, useState } from 'react'
import {
  Package,
  MapPin,
  Zap,
  CheckCircle,
  AlertCircle,
  Shield,
  Snowflake,
  AlertTriangle,
  RefreshCw,
  Clock,
} from 'lucide-react'

function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-BD', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AvailableOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  async function loadOrders(showRefresh = false) {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)

    try {
      const res = await fetch('/api/courier/available')
      const data = await res.json()
      setOrders(Array.isArray(data) ? data : [])
    } catch {
      setOrders([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  async function acceptOrder(orderID: string) {
    setAccepting(orderID)
    setMessage(null)

    const res = await fetch(`/api/orders/${orderID}/accept`, { method: 'POST' })
    const data = await res.json()

    if (res.ok) {
      setMessage({ type: 'success', text: 'Order accepted! Head to the pickup hub to collect the parcel.' })
      loadOrders(true)
    } else {
      setMessage({ type: 'error', text: data.error || 'Failed to accept order. Please try again.' })
    }
    setAccepting(null)
  }

  const urgencyLabel = (factor: number) => {
    if (factor >= 2.0) return { label: 'Urgent', color: 'bg-red-100 text-red-700' }
    if (factor >= 1.5) return { label: 'Express', color: 'bg-orange-100 text-orange-700' }
    return { label: 'Standard', color: 'bg-gray-100 text-gray-600' }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Available Orders</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Loading…' : `${orders.length} order${orders.length !== 1 ? 's' : ''} available in your zone`}
          </p>
        </div>
        <button
          onClick={() => loadOrders(true)}
          disabled={refreshing || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Status message */}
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
          <div className="flex-1">
            {message.text}
            {message.type === 'success' && (
              <a href="/courier/my-orders" className="ml-2 underline font-bold">
                View My Deliveries →
              </a>
            )}
          </div>
          <button
            onClick={() => setMessage(null)}
            className="text-current opacity-50 hover:opacity-100 flex-shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* How earnings work */}
      <div className="bg-orange-50 border border-orange-100 rounded-2xl px-5 py-4 flex items-center gap-4">
        <div className="text-2xl flex-shrink-0">💰</div>
        <div className="text-sm text-orange-800">
          <span className="font-bold">You keep 85%</span> of every delivery fee. Peak Hour and
          Weather multipliers can boost your earnings by up to{' '}
          <span className="font-bold">1.8×</span>. Payments are released instantly upon delivery
          confirmation via escrow.
        </div>
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="card text-center py-20">
          <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
            📦
          </div>
          <p className="text-gray-700 font-semibold text-lg">No orders available right now</p>
          <p className="text-gray-400 text-sm mt-2 max-w-sm mx-auto">
            New orders appear here as senders place them. Make sure your availability is toggled
            ON from the dashboard.
          </p>
          <button
            onClick={() => loadOrders(true)}
            className="btn-primary inline-flex items-center gap-2 mt-6 text-sm"
          >
            <RefreshCw className="w-4 h-4" /> Check Again
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => {
            const urg = urgencyLabel(order.urgencyFactor)
            const yourPayout = Number(order.quotedFee) * 0.85

            return (
              <div
                key={order.orderID}
                className="card hover:border-orange-200 hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-5">
                  {/* Left: order details */}
                  <div className="flex-1 space-y-4 min-w-0">
                    {/* Top row: ID + badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Package className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-extrabold text-gray-900 text-sm">
                            #{order.orderID.slice(-8).toUpperCase()}
                          </p>
                          <p className="text-xs text-gray-400">{formatDate(order.placedAt)}</p>
                        </div>
                      </div>

                      {/* Urgency badge */}
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${urg.color}`}>
                        <Zap className="w-3 h-3 inline mr-0.5" />
                        {urg.label} ({order.urgencyFactor}×)
                      </span>

                      {/* Special flags */}
                      {order.parcel?.requiresCertified && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-purple-100 text-purple-700 px-2.5 py-1 rounded-lg">
                          <Shield className="w-3 h-3" /> Certified Only
                        </span>
                      )}
                      {order.parcel?.isFragile && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 text-red-600 px-2.5 py-1 rounded-lg">
                          <AlertTriangle className="w-3 h-3" /> Fragile
                        </span>
                      )}
                      {order.parcel?.isPerishable && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-lg">
                          <Snowflake className="w-3 h-3" /> Perishable
                        </span>
                      )}
                    </div>

                    {/* Parcel info */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-0.5">Item Type</p>
                        <p className="text-sm font-bold text-gray-800 truncate">
                          {order.parcel?.itemType ?? '—'}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3">
                        <p className="text-xs text-gray-400 mb-0.5">Weight</p>
                        <p className="text-sm font-bold text-gray-800">
                          {order.parcel?.weightKG ?? 0} kg
                        </p>
                      </div>
                      {order.parcel?.dimensionsCM && (
                        <div className="bg-gray-50 rounded-xl p-3">
                          <p className="text-xs text-gray-400 mb-0.5">Dimensions</p>
                          <p className="text-sm font-bold text-gray-800">
                            {order.parcel.dimensionsCM}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Route */}
                    <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                      <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <div className="flex items-center gap-2 text-sm min-w-0 flex-1 flex-wrap">
                        <div className="text-center">
                          <span className="inline-block bg-green-100 text-green-800 text-xs font-bold px-2 py-0.5 rounded">
                            PICKUP
                          </span>
                          <p className="font-semibold text-gray-800 mt-0.5 text-xs sm:text-sm">
                            {order.pickupHub?.hubName ?? '—'}
                          </p>
                          {order.pickupHub?.zone && (
                            <p className="text-xs text-gray-400">{order.pickupHub.zone.zoneName}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 flex-shrink-0">
                          <div className="w-6 h-px bg-gray-300" />
                          <span className="text-sm">🚴</span>
                          <div className="w-6 h-px bg-gray-300" />
                        </div>
                        <div className="text-center">
                          <span className="inline-block bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded">
                            DROP
                          </span>
                          <p className="font-semibold text-gray-800 mt-0.5 text-xs sm:text-sm">
                            {order.dropHub?.hubName ?? '—'}
                          </p>
                          {order.dropHub?.zone && (
                            <p className="text-xs text-gray-400">{order.dropHub.zone.zoneName}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: pricing + accept button */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-4 sm:gap-3 sm:min-w-[140px] flex-shrink-0">
                    <div className="sm:text-right">
                      <p className="text-xs text-gray-400">Customer pays</p>
                      <p className="text-xl font-extrabold text-gray-900">
                        {formatCurrency(order.quotedFee)}
                      </p>
                      <div className="mt-1 bg-green-50 border border-green-100 rounded-xl px-3 py-2">
                        <p className="text-xs text-green-600 font-medium">Your Payout</p>
                        <p className="text-lg font-extrabold text-green-700">
                          {formatCurrency(yourPayout)}
                        </p>
                        <p className="text-xs text-green-500">85% of fee</p>
                      </div>
                    </div>

                    <button
                      onClick={() => acceptOrder(order.orderID)}
                      disabled={accepting === order.orderID || !!accepting}
                      className="btn-primary whitespace-nowrap text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 w-full sm:w-auto justify-center"
                    >
                      {accepting === order.orderID ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Accepting…
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Accept Order
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1 text-xs text-gray-400 sm:justify-end">
                      <Clock className="w-3 h-3" />
                      <span>Posted {formatDate(order.placedAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
