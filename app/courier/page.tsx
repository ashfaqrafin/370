'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Truck,
  DollarSign,
  Star,
  Package,
  ArrowRight,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Shield,
  AlertCircle,
  Clock,
} from 'lucide-react'

function formatCurrency(amount: number | string): string {
  return `৳${Number(amount).toFixed(2)}`
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-BD', {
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

export default function CourierDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [available, setAvailable] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState(false)
  const [toggleError, setToggleError] = useState('')

  async function loadData() {
    try {
      const [profileRes, ordersRes, availableRes] = await Promise.all([
        fetch('/api/profile'),
        fetch('/api/orders'),
        fetch('/api/courier/available'),
      ])
      const [profileData, ordersData, availableData] = await Promise.all([
        profileRes.json(),
        ordersRes.json(),
        availableRes.json(),
      ])
      setProfile(profileData)
      setOrders(Array.isArray(ordersData) ? ordersData : [])
      setAvailable(Array.isArray(availableData) ? availableData : [])
    } catch {
      // silently ignore — we'll show empty states
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function toggleAvailability() {
    if (!profile?.courier) return
    setToggling(true)
    setToggleError('')
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: !profile.courier.isAvailable }),
      })
      if (!res.ok) {
        setToggleError('Failed to update availability')
      } else {
        await loadData()
      }
    } catch {
      setToggleError('Network error')
    } finally {
      setToggling(false)
    }
  }

  const isAvailable = profile?.courier?.isAvailable ?? false
  const delivered = orders.filter((o) => o.orderStatus === 'DELIVERED').length
  const activeOrders = orders.filter(
    (o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus)
  )
  const wallet = Number(profile?.courier?.walletBalance ?? 0)
  const trustIndex = Number(profile?.courier?.trustIndex ?? 0)

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Courier Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {profile?.email ?? 'Loading…'}
          </p>
        </div>

        {/* Availability toggle */}
        <div className="flex flex-col items-start sm:items-end gap-1">
          <button
            onClick={toggleAvailability}
            disabled={toggling || loading}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all border-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              isAvailable
                ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            {toggling ? (
              <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isAvailable ? (
              <ToggleRight className="w-5 h-5" />
            ) : (
              <ToggleLeft className="w-5 h-5" />
            )}
            {isAvailable ? 'Available for Orders' : 'Currently Offline'}
          </button>
          {toggleError && (
            <p className="text-xs text-red-500">{toggleError}</p>
          )}
        </div>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="p-3 rounded-xl bg-green-50 text-green-500 flex-shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-gray-900 truncate">
              {loading ? '—' : formatCurrency(wallet)}
            </p>
            <p className="text-sm text-gray-500">Wallet Balance</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-yellow-50 text-yellow-500 flex-shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-gray-900">
              {loading ? '—' : `${trustIndex.toFixed(1)}/5`}
            </p>
            <p className="text-sm text-gray-500">Trust Index</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500 flex-shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-gray-900">
              {loading ? '—' : delivered}
            </p>
            <p className="text-sm text-gray-500">Delivered</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-gray-900">
              {loading ? '—' : available.length}
            </p>
            <p className="text-sm text-gray-500">Available Orders</p>
          </div>
        </div>
      </div>

      {/* ── Certification & Trust Card ── */}
      {!loading && profile?.courier && (
        <div
          className={`rounded-2xl border-2 p-5 flex items-center gap-4 ${
            profile.courier.certificationLevel === 'CERTIFIED'
              ? 'bg-green-50 border-green-200'
              : 'bg-yellow-50 border-yellow-200'
          }`}
        >
          <div className="text-3xl flex-shrink-0">
            {profile.courier.certificationLevel === 'CERTIFIED' ? '🛡️' : '⭐'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-extrabold text-gray-900">
              {profile.courier.certificationLevel === 'CERTIFIED'
                ? 'Certified Courier'
                : 'Standard Courier'}
            </p>
            <p className="text-sm text-gray-600 mt-0.5">
              {profile.courier.certificationLevel === 'CERTIFIED'
                ? 'You can accept all deliveries including high-value, inter-city, and restricted routes.'
                : 'You can accept standard deliveries. Contact admin to upgrade for inter-city access.'}
            </p>
          </div>
          <div className="flex-shrink-0">
            <div className="text-right">
              <p className="text-xs text-gray-500">Vehicle</p>
              <p className="text-sm font-bold text-gray-800">
                {profile.courier.vehicleType ?? 'Not set'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Two-column: Available Orders + Active Deliveries ── */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Available Orders Preview */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-500" />
              Available Orders
            </h2>
            <Link
              href="/courier/available"
              className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : available.length === 0 ? (
            <div className="text-center py-10">
              <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium text-sm">
                No available orders right now
              </p>
              <p className="text-gray-400 text-xs mt-1">
                {isAvailable
                  ? 'New orders will appear here when posted in your zone'
                  : 'Toggle your availability to see orders'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {available.slice(0, 4).map((order: any) => (
                <div
                  key={order.orderID}
                  className="flex items-center justify-between p-3 bg-gray-50 hover:bg-orange-50 rounded-xl transition-colors border border-transparent hover:border-orange-100"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-gray-800">
                        #{order.orderID.slice(-6).toUpperCase()}
                      </p>
                      {order.parcel?.requiresCertified && (
                        <span className="text-xs font-semibold bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                          🛡️
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {order.parcel?.itemType} · {order.parcel?.weightKG}kg
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {order.pickupHub?.hubName} → {order.dropHub?.hubName}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0 ml-3">
                    <p className="text-sm font-extrabold text-green-600">
                      {formatCurrency(order.quotedFee)}
                    </p>
                    <Link
                      href="/courier/available"
                      className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-2.5 py-1 rounded-lg font-semibold transition-colors"
                    >
                      Accept
                    </Link>
                  </div>
                </div>
              ))}
              {available.length > 4 && (
                <Link
                  href="/courier/available"
                  className="block text-center text-sm text-orange-500 font-semibold hover:underline py-2"
                >
                  +{available.length - 4} more available orders
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Active Deliveries */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-orange-500" />
              Active Deliveries
            </h2>
            <Link
              href="/courier/my-orders"
              className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activeOrders.length === 0 ? (
            <div className="text-center py-10">
              <Truck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium text-sm">No active deliveries</p>
              <p className="text-gray-400 text-xs mt-1">
                Accept an available order to start earning
              </p>
              <Link
                href="/courier/available"
                className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-orange-500 hover:underline"
              >
                Browse orders <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeOrders.slice(0, 4).map((order: any) => (
                <Link
                  key={order.orderID}
                  href={`/courier/my-orders/${order.orderID}`}
                  className="flex items-center justify-between p-3 bg-gray-50 hover:bg-orange-50 rounded-xl transition-colors border border-transparent hover:border-orange-100 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-800">
                      #{order.orderID.slice(-6).toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {order.parcel?.itemType} · {formatDate(order.placedAt)}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {order.pickupHub?.hubName} → {order.dropHub?.hubName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                      {getStatusLabel(order.orderStatus)}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-orange-400 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Earnings Preview ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-orange-500" />
            Earnings Summary
          </h2>
          <Link
            href="/courier/earnings"
            className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
          >
            Full history <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Wallet Balance',
              value: formatCurrency(wallet),
              sub: 'Available to withdraw',
              color: 'bg-green-50 border-green-100',
              textColor: 'text-green-700',
              valueColor: 'text-green-800',
            },
            {
              label: 'Completed Orders',
              value: String(delivered),
              sub: 'Total deliveries made',
              color: 'bg-blue-50 border-blue-100',
              textColor: 'text-blue-700',
              valueColor: 'text-blue-800',
            },
            {
              label: 'Trust Score',
              value: `${trustIndex.toFixed(1)} / 5.0`,
              sub: trustIndex >= 4.5 ? 'Excellent! 🏆' : trustIndex >= 3.5 ? 'Good 👍' : 'Keep improving',
              color: 'bg-yellow-50 border-yellow-100',
              textColor: 'text-yellow-700',
              valueColor: 'text-yellow-800',
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-4 ${item.color}`}
            >
              <p className={`text-xs font-semibold uppercase tracking-wide ${item.textColor}`}>
                {item.label}
              </p>
              <p className={`text-2xl font-extrabold mt-1 ${item.valueColor}`}>
                {loading ? '—' : item.value}
              </p>
              <p className={`text-xs mt-0.5 ${item.textColor} opacity-70`}>
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Tip card ── */}
      <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
          💡
        </div>
        <div>
          <p className="font-bold text-orange-900 text-sm">Earn More with Peak Hour Multipliers</p>
          <p className="text-orange-700 text-xs mt-1 leading-relaxed">
            Accept deliveries during peak hours (8–10 AM) or bad weather to earn up to{' '}
            <strong>1.8× your standard rate</strong>. Check the Available Orders page for
            active multiplier indicators on each order.
          </p>
        </div>
      </div>
    </div>
  )
}
