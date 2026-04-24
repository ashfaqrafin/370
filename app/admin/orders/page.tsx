'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package,
  Search,
  Filter,
  RefreshCw,
  ArrowUpDown,
  ExternalLink,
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

function getPaymentColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: 'bg-gray-100 text-gray-600',
    HELD: 'bg-yellow-100 text-yellow-700',
    RELEASED: 'bg-green-100 text-green-700',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-600'
}

const STATUS_OPTIONS = [
  'ALL',
  'PENDING',
  'ASSIGNED',
  'HUB_SORTING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]

type SortField = 'placedAt' | 'quotedFee' | 'orderStatus'
type SortDir = 'asc' | 'desc'

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [sortField, setSortField] = useState<SortField>('placedAt')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  async function loadOrders(showRefresh = false) {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const res = await fetch('/api/admin/all-orders')
      if (!res.ok) throw new Error()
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

  // Filter
  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === 'ALL' || o.orderStatus === statusFilter
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      o.orderID.toLowerCase().includes(q) ||
      o.parcel?.itemType?.toLowerCase().includes(q) ||
      o.sender?.user?.email?.toLowerCase().includes(q) ||
      o.courier?.user?.email?.toLowerCase().includes(q) ||
      o.pickupHub?.hubName?.toLowerCase().includes(q) ||
      o.dropHub?.hubName?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let valA: any
    let valB: any
    if (sortField === 'placedAt') {
      valA = new Date(a.placedAt).getTime()
      valB = new Date(b.placedAt).getTime()
    } else if (sortField === 'quotedFee') {
      valA = Number(a.quotedFee)
      valB = Number(b.quotedFee)
    } else {
      valA = a.orderStatus
      valB = b.orderStatus
    }
    if (valA < valB) return sortDir === 'asc' ? -1 : 1
    if (valA > valB) return sortDir === 'asc' ? 1 : -1
    return 0
  })

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  // Counts per status for chips
  const counts = STATUS_OPTIONS.reduce<Record<string, number>>((acc, s) => {
    acc[s] = s === 'ALL' ? orders.length : orders.filter((o) => o.orderStatus === s).length
    return acc
  }, {})

  // Totals
  const totalRevenue = sorted.reduce((sum, o) => sum + Number(o.quotedFee), 0)
  const totalDelivered = sorted.filter((o) => o.orderStatus === 'DELIVERED').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">All Orders</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Loading…' : `${orders.length} total orders across the platform`}
          </p>
        </div>
        <button
          onClick={() => loadOrders(true)}
          disabled={refreshing || loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Summary strip */}
      {!loading && orders.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Orders', value: orders.length, color: 'bg-gray-50 border-gray-100' },
            {
              label: 'Delivered',
              value: orders.filter((o) => o.orderStatus === 'DELIVERED').length,
              color: 'bg-green-50 border-green-100',
            },
            {
              label: 'Pending',
              value: orders.filter((o) => o.orderStatus === 'PENDING').length,
              color: 'bg-yellow-50 border-yellow-100',
            },
            {
              label: 'Gross Revenue',
              value: formatCurrency(orders.reduce((s, o) => s + Number(o.quotedFee), 0)),
              color: 'bg-orange-50 border-orange-100',
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border p-4 ${item.color}`}
            >
              <p className="text-xs text-gray-500 font-medium">{item.label}</p>
              <p className="text-xl font-extrabold text-gray-900 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search + filters */}
      <div className="card space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, item type, sender email, courier email, or hub name…"
            className="input pl-9"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === s
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'ALL' ? 'All' : getStatusLabel(s)}
              {counts[s] > 0 && (
                <span
                  className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                    statusFilter === s
                      ? 'bg-orange-400 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {counts[s]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-2">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-14 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              📦
            </div>
            <p className="text-gray-600 font-semibold text-lg">
              {search || statusFilter !== 'ALL'
                ? 'No orders match your filters'
                : 'No orders on the platform yet'}
            </p>
            <p className="text-gray-400 text-sm mt-1">
              {search || statusFilter !== 'ALL'
                ? 'Try adjusting the search terms or status filter'
                : 'Orders will appear here once senders start placing deliveries'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Order ID
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      <button
                        onClick={() => toggleSort('placedAt')}
                        className="flex items-center gap-1 hover:text-gray-700 transition-colors"
                      >
                        Placed
                        <ArrowUpDown
                          className={`w-3 h-3 ${sortField === 'placedAt' ? 'text-orange-500' : ''}`}
                        />
                      </button>
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Sender
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Item
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Route
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Courier
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      <button
                        onClick={() => toggleSort('orderStatus')}
                        className="flex items-center gap-1 hover:text-gray-700 transition-colors"
                      >
                        Status
                        <ArrowUpDown
                          className={`w-3 h-3 ${sortField === 'orderStatus' ? 'text-orange-500' : ''}`}
                        />
                      </button>
                    </th>
                    <th className="text-left py-3 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      Payment
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wide">
                      <button
                        onClick={() => toggleSort('quotedFee')}
                        className="flex items-center gap-1 hover:text-gray-700 transition-colors ml-auto"
                      >
                        Fee
                        <ArrowUpDown
                          className={`w-3 h-3 ${sortField === 'quotedFee' ? 'text-orange-500' : ''}`}
                        />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sorted.map((order: any) => (
                    <tr
                      key={order.orderID}
                      className="hover:bg-gray-50 transition-colors group"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                            #{order.orderID.slice(-8).toUpperCase()}
                          </span>
                          <Link
                            href={`/track/${order.orderID}`}
                            target="_blank"
                            className="opacity-0 group-hover:opacity-100 text-orange-400 hover:text-orange-600 transition-all"
                            title="Open public tracking"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-gray-500 whitespace-nowrap">
                        {new Date(order.placedAt).toLocaleDateString('en-BD', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-xs font-semibold text-gray-700 max-w-[120px] truncate">
                          {order.sender?.user?.email ?? '—'}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-xs font-semibold text-gray-800">
                          {order.parcel?.itemType ?? '—'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {order.parcel?.weightKG ?? 0}kg
                          {order.parcel?.isFragile ? ' · ⚠️' : ''}
                          {order.parcel?.requiresCertified ? ' · 🛡️' : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-xs text-gray-700 font-medium">
                          {order.pickupHub?.hubName?.split(' ').slice(0, 2).join(' ') ?? '—'}
                        </p>
                        <p className="text-xs text-gray-400">
                          → {order.dropHub?.hubName?.split(' ').slice(0, 2).join(' ') ?? '—'}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        {order.courier ? (
                          <div className="flex items-center gap-1">
                            <span className="text-xs">🚴</span>
                            <p className="text-xs text-gray-600 max-w-[100px] truncate">
                              {order.courier.user?.email?.split('@')[0] ?? '—'}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                          {getStatusLabel(order.orderStatus)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`badge ${getPaymentColor(order.paymentStatus)}`}>
                          {order.paymentStatus === 'HELD'
                            ? '🔒 Held'
                            : order.paymentStatus === 'RELEASED'
                              ? '✓ Released'
                              : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <p className="font-extrabold text-gray-900 text-sm">
                          {formatCurrency(order.quotedFee)}
                        </p>
                        <p className="text-xs text-gray-400">
                          {order.urgencyFactor}× urgency
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 border-gray-100 bg-gray-50">
                  <tr>
                    <td colSpan={8} className="py-3 px-4 text-xs text-gray-500">
                      Showing{' '}
                      <span className="font-bold text-gray-700">{sorted.length}</span> of{' '}
                      <span className="font-bold text-gray-700">{orders.length}</span> orders
                      &nbsp;·&nbsp;
                      <span className="font-bold text-green-600">{totalDelivered} delivered</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <p className="font-extrabold text-gray-900">
                        {formatCurrency(totalRevenue)}
                      </p>
                      <p className="text-xs text-gray-400">
                        Platform: {formatCurrency(totalRevenue * 0.15)}
                      </p>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="lg:hidden divide-y divide-gray-50">
              {sorted.map((order: any) => (
                <div key={order.orderID} className="py-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                        #{order.orderID.slice(-8).toUpperCase()}
                      </span>
                      <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </div>
                    <span className="font-extrabold text-gray-900 text-sm">
                      {formatCurrency(order.quotedFee)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-400">Sender</p>
                      <p className="font-medium text-gray-700 truncate">
                        {order.sender?.user?.email?.split('@')[0] ?? '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400">Courier</p>
                      <p className="font-medium text-gray-700 truncate">
                        {order.courier?.user?.email?.split('@')[0] ?? 'Unassigned'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400">Item</p>
                      <p className="font-medium text-gray-700">
                        {order.parcel?.itemType ?? '—'} · {order.parcel?.weightKG ?? 0}kg
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400">Placed</p>
                      <p className="font-medium text-gray-700">
                        {new Date(order.placedAt).toLocaleDateString('en-BD', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-3 py-2">
                    <span className="font-semibold text-gray-700">
                      {order.pickupHub?.hubName?.split(' ')[0] ?? '?'}
                    </span>
                    <span>→</span>
                    <span className="font-semibold text-gray-700">
                      {order.dropHub?.hubName?.split(' ')[0] ?? '?'}
                    </span>
                    <span className="ml-auto">
                      <span className={`badge ${getPaymentColor(order.paymentStatus)}`}>
                        {order.paymentStatus === 'HELD'
                          ? '🔒 Escrowed'
                          : order.paymentStatus === 'RELEASED'
                            ? '✓ Released'
                            : 'Pending'}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
