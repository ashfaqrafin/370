'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, ArrowRight, Search, Filter } from 'lucide-react'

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

const STATUS_OPTIONS = [
  'ALL',
  'ASSIGNED',
  'HUB_SORTING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]

export default function CourierMyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = orders.filter((o) => {
    const matchStatus = filter === 'ALL' || o.orderStatus === filter
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      o.orderID.toLowerCase().includes(q) ||
      o.parcel?.itemType?.toLowerCase().includes(q) ||
      o.pickupHub?.hubName?.toLowerCase().includes(q) ||
      o.dropHub?.hubName?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const counts = STATUS_OPTIONS.reduce<Record<string, number>>((acc, s) => {
    acc[s] = s === 'ALL' ? orders.length : orders.filter((o) => o.orderStatus === s).length
    return acc
  }, {})

  const totalEarned = orders
    .filter((o) => o.orderStatus === 'DELIVERED')
    .reduce((sum, o) => sum + Number(o.quotedFee) * 0.85, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">My Deliveries</h1>
          <p className="text-gray-500 text-sm mt-1">
            {orders.length} total deliveries &middot; Earned:{' '}
            <span className="font-bold text-green-600">৳{totalEarned.toFixed(2)}</span>
          </p>
        </div>
        <Link
          href="/courier/available"
          className="btn-primary self-start sm:self-auto flex items-center gap-2 text-sm"
        >
          <Package className="w-4 h-4" />
          Find New Orders
        </Link>
      </div>

      {/* Filters */}
      <div className="card space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, item type, or hub name…"
            className="input pl-9"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                filter === s
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'ALL' ? 'All' : getStatusLabel(s)}
              {counts[s] > 0 && (
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                    filter === s ? 'bg-orange-400 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {counts[s]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Orders list */}
      <div className="card">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              🚴
            </div>
            <p className="text-gray-600 font-semibold">
              {search || filter !== 'ALL' ? 'No deliveries match your filters' : 'No deliveries yet'}
            </p>
            <p className="text-gray-400 text-sm mt-1">
              {search || filter !== 'ALL'
                ? 'Try adjusting the search or status filter'
                : 'Accept an order from the Available Orders page to start earning'}
            </p>
            {!search && filter === 'ALL' && (
              <Link
                href="/courier/available"
                className="btn-primary inline-flex items-center gap-2 mt-5 text-sm"
              >
                <Package className="w-4 h-4" />
                Find Available Orders
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((order: any) => {
              const isDelivered = order.orderStatus === 'DELIVERED'
              const payout = Number(order.quotedFee) * 0.85

              return (
                <Link
                  key={order.orderID}
                  href={`/courier/my-orders/${order.orderID}`}
                  className="flex items-center justify-between py-4 px-2 -mx-2 rounded-xl hover:bg-orange-50 transition-colors group"
                >
                  {/* Left */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg ${
                        isDelivered ? 'bg-green-100' : 'bg-orange-100'
                      }`}
                    >
                      {isDelivered ? '✅' : '🚴'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-gray-900">
                          #{order.orderID.slice(-8).toUpperCase()}
                        </p>
                        <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                          {getStatusLabel(order.orderStatus)}
                        </span>
                        {order.parcel?.isFragile && (
                          <span className="badge bg-red-50 text-red-600 text-xs">⚠️ Fragile</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">
                        {order.parcel?.itemType ?? '—'} &middot; {order.parcel?.weightKG ?? 0}kg
                        &middot; {formatDate(order.placedAt)}
                      </p>
                      {order.pickupHub && order.dropHub && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">
                          {order.pickupHub.hubName} &rarr; {order.dropHub.hubName}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right */}
                  <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                    <div className="text-right hidden sm:block">
                      <p
                        className={`text-sm font-extrabold ${
                          isDelivered ? 'text-green-600' : 'text-gray-900'
                        }`}
                      >
                        {isDelivered ? '+' : ''}{formatCurrency(payout)}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {isDelivered ? 'Earned (85%)' : `Potential: ${formatCurrency(payout)}`}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Summary footer */}
      {!loading && filtered.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-500 px-1">
          <p>
            Showing <span className="font-semibold text-gray-700">{filtered.length}</span> of{' '}
            <span className="font-semibold text-gray-700">{orders.length}</span> deliveries
          </p>
          <p>
            Total earned:{' '}
            <span className="font-extrabold text-green-600">
              ৳
              {filtered
                .filter((o) => o.orderStatus === 'DELIVERED')
                .reduce((s, o) => s + Number(o.quotedFee) * 0.85, 0)
                .toFixed(2)}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
