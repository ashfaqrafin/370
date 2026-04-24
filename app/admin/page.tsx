'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  BarChart3,
  Package,
  Users,
  DollarSign,
  CheckCircle,
  TrendingUp,
  MapPin,
  Clock,
  ArrowRight,
  AlertCircle,
  Truck,
  RefreshCw,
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

const STATUS_COLORS_HEX: Record<string, string> = {
  PENDING: '#eab308',
  ASSIGNED: '#3b82f6',
  HUB_SORTING: '#a855f7',
  OUT_FOR_DELIVERY: '#f97316',
  DELIVERED: '#22c55e',
  CANCELLED: '#ef4444',
}

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  async function loadData(showRefresh = false) {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/analytics')
      if (!res.ok) throw new Error('Failed to load analytics')
      const d = await res.json()
      setData(d)
    } catch (e: any) {
      setError(e.message ?? 'Failed to load analytics data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded-xl w-56" />
          <div className="h-9 bg-gray-200 rounded-xl w-24" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-gray-100 rounded-2xl" />
      </div>
    )
  }

  // ── Error state ──
  if (error) {
    return (
      <div className="card text-center py-20 max-w-lg mx-auto">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-gray-800 font-bold text-lg">Failed to Load Analytics</p>
        <p className="text-gray-500 text-sm mt-1">{error}</p>
        <button onClick={() => loadData()} className="btn-primary mt-6 inline-flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    )
  }

  const totalOrders: number = data?.totalOrders ?? 0
  const deliveredOrders: number = data?.deliveredOrders ?? 0
  const totalRevenue: number = Number(data?.totalRevenue ?? 0)
  const totalCouriers: number = data?.totalCouriers ?? 0
  const totalSenders: number = data?.totalSenders ?? 0
  const recentOrders: any[] = data?.recentOrders ?? []
  const ordersByStatus: any[] = data?.ordersByStatus ?? []
  const hubStats: any[] = data?.hubStats ?? []
  const zoneStats: any[] = data?.zoneStats ?? []

  const deliveryRate =
    totalOrders > 0 ? ((deliveredOrders / totalOrders) * 100).toFixed(1) : '0.0'
  const platformRevenue = totalRevenue * 0.15
  const pendingOrders = ordersByStatus.find((s) => s.orderStatus === 'PENDING')?._count?.orderID ?? 0
  const activeOrders = ordersByStatus
    .filter((s) => !['DELIVERED', 'CANCELLED', 'PENDING'].includes(s.orderStatus))
    .reduce((sum, s) => sum + (s._count?.orderID ?? 0), 0)

  return (
    <div className="space-y-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Admin Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">
            Platform-wide performance overview &middot; Real-time data
          </p>
        </div>
        <button
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* ── Hero Revenue Banner ── */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-xl">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1">
              Total Platform Revenue
            </p>
            <p className="text-4xl font-extrabold text-white">{formatCurrency(totalRevenue)}</p>
            <p className="text-gray-400 text-xs mt-2">
              Platform earnings: <span className="text-orange-400 font-bold">{formatCurrency(platformRevenue)}</span>
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1">
              Delivery Rate
            </p>
            <p className="text-4xl font-extrabold text-green-400">{deliveryRate}%</p>
            <p className="text-gray-500 text-xs mt-1">
              {deliveredOrders} / {totalOrders} orders
            </p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1">
              Active Orders
            </p>
            <p className="text-4xl font-extrabold text-orange-400">{activeOrders}</p>
            <p className="text-gray-500 text-xs mt-1">In progress now</p>
          </div>
          <div className="text-center">
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-1">
              Platform Users
            </p>
            <p className="text-4xl font-extrabold text-blue-400">
              {totalSenders + totalCouriers}
            </p>
            <p className="text-gray-500 text-xs mt-1">
              {totalSenders} senders · {totalCouriers} couriers
            </p>
          </div>
        </div>
      </div>

      {/* ── KPI Stats Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Orders',
            value: totalOrders,
            sub: `${pendingOrders} pending`,
            icon: <Package className="w-6 h-6" />,
            color: 'text-orange-500 bg-orange-50',
          },
          {
            label: 'Total Revenue',
            value: formatCurrency(totalRevenue),
            sub: `${formatCurrency(platformRevenue)} to platform`,
            icon: <DollarSign className="w-6 h-6" />,
            color: 'text-green-500 bg-green-50',
          },
          {
            label: 'Active Couriers',
            value: totalCouriers,
            sub: `${totalSenders} registered senders`,
            icon: <Users className="w-6 h-6" />,
            color: 'text-blue-500 bg-blue-50',
          },
          {
            label: 'Delivered',
            value: deliveredOrders,
            sub: `${deliveryRate}% delivery rate`,
            icon: <CheckCircle className="w-6 h-6" />,
            color: 'text-purple-500 bg-purple-50',
          },
        ].map((stat) => (
          <div key={stat.label} className="stat-card flex-col items-start gap-3 sm:flex-row sm:items-center">
            <div className={`p-3 rounded-xl flex-shrink-0 ${stat.color}`}>{stat.icon}</div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Three-column row: Status, Hubs, Zones ── */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Order Status Breakdown */}
        <div className="card">
          <h2 className="font-extrabold text-gray-900 text-lg mb-5 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-orange-500" />
            Orders by Status
          </h2>

          {ordersByStatus.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No data available</p>
          ) : (
            <div className="space-y-4">
              {ordersByStatus
                .sort((a, b) => b._count.orderID - a._count.orderID)
                .map((item) => {
                  const count: number = item._count?.orderID ?? 0
                  const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0
                  const hex =
                    STATUS_COLORS_HEX[item.orderStatus] ?? '#6b7280'

                  return (
                    <div key={item.orderStatus}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className={`badge ${getStatusColor(item.orderStatus)}`}>
                          {getStatusLabel(item.orderStatus)}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-800">{count}</span>
                          <span className="text-xs text-gray-400">({pct}%)</span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: hex,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}

              {/* Total */}
              <div className="pt-3 border-t border-gray-100 flex justify-between text-sm">
                <span className="text-gray-500 font-medium">Total Orders</span>
                <span className="font-extrabold text-gray-900">{totalOrders}</span>
              </div>
            </div>
          )}
        </div>

        {/* Hub Load */}
        <div className="card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-500" />
              Hub Capacity
            </h2>
            <Link
              href="/admin/hubs"
              className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {hubStats.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No hubs configured</p>
          ) : (
            <div className="space-y-4">
              {hubStats.map((hub: any) => {
                const loadPct = hub.capacity > 0
                  ? Math.min(Math.round((hub.currentLoad / hub.capacity) * 100), 100)
                  : 0
                const barColor =
                  loadPct > 85
                    ? 'bg-red-500'
                    : loadPct > 65
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                const textColor =
                  loadPct > 85
                    ? 'text-red-700 bg-red-50'
                    : loadPct > 65
                      ? 'text-yellow-700 bg-yellow-50'
                      : 'text-green-700 bg-green-50'

                return (
                  <div key={hub.hubID}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex-1 min-w-0 mr-2">
                        <p className="text-sm font-semibold text-gray-800 truncate">
                          {hub.hubName}
                        </p>
                        {hub.zone && (
                          <p className="text-xs text-gray-400">{hub.zone.zoneName}</p>
                        )}
                      </div>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg flex-shrink-0 ${textColor}`}
                      >
                        {loadPct}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${loadPct}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {hub.currentLoad} / {hub.capacity} parcels
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Zone & Platform Summary */}
        <div className="card">
          <h2 className="font-extrabold text-gray-900 text-lg mb-5 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Platform Summary
          </h2>

          <div className="space-y-3 mb-6">
            {[
              { label: 'Total Senders', value: totalSenders, icon: '📦' },
              { label: 'Total Couriers', value: totalCouriers, icon: '🚴' },
              { label: 'Active Zones', value: zoneStats.length, icon: '🗺️' },
              { label: 'Urban Hubs', value: hubStats.length, icon: '🏭' },
              { label: 'Orders Delivered', value: deliveredOrders, icon: '✅' },
              { label: 'Orders Pending', value: pendingOrders, icon: '⏳' },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{row.icon}</span>
                  <span className="text-sm text-gray-600">{row.label}</span>
                </div>
                <span className="font-extrabold text-gray-900 text-sm">{row.value}</span>
              </div>
            ))}
          </div>

          {/* Revenue breakdown */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">
              Revenue Split
            </p>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Gross Revenue</span>
              <span className="font-bold text-gray-900">{formatCurrency(totalRevenue)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Platform (15%)</span>
              <span className="font-bold text-green-600">{formatCurrency(platformRevenue)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Courier Payouts (85%)</span>
              <span className="font-bold text-blue-600">
                {formatCurrency(totalRevenue * 0.85)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Zone cards ── */}
      {zoneStats.length > 0 && (
        <div className="card">
          <h2 className="font-extrabold text-gray-900 text-lg mb-5 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-500" />
            Zone Overview
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {zoneStats.map((zone: any) => {
              const zoneTypeColors: Record<string, string> = {
                URBAN: 'border-orange-200 bg-orange-50',
                SUBURBAN: 'border-blue-200 bg-blue-50',
                INTER_CITY: 'border-purple-200 bg-purple-50',
              }
              const badgeColors: Record<string, string> = {
                URBAN: 'bg-orange-100 text-orange-700',
                SUBURBAN: 'bg-blue-100 text-blue-700',
                INTER_CITY: 'bg-purple-100 text-purple-700',
              }
              const zoneColor = zoneTypeColors[zone.zoneType] ?? 'border-gray-200 bg-gray-50'
              const badgeColor = badgeColors[zone.zoneType] ?? 'bg-gray-100 text-gray-700'
              const hubCount: number = zone._count?.hubs ?? zone.hubs?.length ?? 0
              const activeMultipliers: number = zone.multipliers?.length ?? 0

              return (
                <div
                  key={zone.zoneID}
                  className={`rounded-2xl border-2 p-4 ${zoneColor}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{zone.zoneName}</p>
                      <p className="text-xs text-gray-500">{zone.cityName}</p>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${badgeColor}`}>
                        {zone.zoneType.replace('_', ' ')}
                      </span>
                      {zone.isInterCity && (
                        <span className="text-xs font-semibold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                          🛣️ Inter-City
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs">
                    <div>
                      <p className="text-gray-400">Hubs</p>
                      <p className="font-bold text-gray-800">{hubCount}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Active Multipliers</p>
                      <p className="font-bold text-gray-800">{activeMultipliers}</p>
                    </div>
                    {activeMultipliers > 0 && (
                      <div>
                        <p className="text-gray-400">Max Factor</p>
                        <p className="font-bold text-orange-600">
                          {Math.max(...zone.multipliers.map((m: any) => m.factor)).toFixed(1)}×
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Recent Orders Table ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-500" />
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
          >
            View all orders <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-gray-100">
                  {[
                    'Order ID',
                    'Placed',
                    'Sender',
                    'Item',
                    'Route',
                    'Courier',
                    'Status',
                    'Fee',
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left py-3 px-2 text-xs font-bold text-gray-400 uppercase tracking-wide"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map((order: any) => (
                  <tr
                    key={order.orderID}
                    className="hover:bg-gray-50 transition-colors group"
                  >
                    <td className="py-3 px-2">
                      <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded-lg">
                        #{order.orderID.slice(-8).toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(order.placedAt).toLocaleDateString('en-BD', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-700 font-medium">
                      {order.sender?.user?.email?.split('@')[0] ?? '—'}
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-600">
                      <div>
                        <p className="font-semibold">{order.parcel?.itemType ?? '—'}</p>
                        <p className="text-gray-400">{order.parcel?.weightKG ?? 0}kg</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-xs text-gray-500">
                      <div>
                        <p className="font-medium text-gray-700">
                          {order.pickupHub?.hubName?.split(' ')[0] ?? '—'}
                        </p>
                        <p className="text-gray-400">
                          → {order.dropHub?.hubName?.split(' ')[0] ?? '—'}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-xs">
                      {order.courier ? (
                        <div className="flex items-center gap-1">
                          <span className="text-blue-600">🚴</span>
                          <span className="text-gray-600">
                            {order.courier.user?.email?.split('@')[0] ?? '—'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="font-extrabold text-gray-900 text-sm">
                        {formatCurrency(order.quotedFee)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t-2 border-gray-100">
                <tr>
                  <td colSpan={7} className="py-3 px-2 text-xs text-gray-400">
                    Showing last {recentOrders.length} orders
                  </td>
                  <td className="py-3 px-2 text-right">
                    <span className="font-extrabold text-gray-900">
                      {formatCurrency(
                        recentOrders.reduce((sum, o) => sum + Number(o.quotedFee), 0)
                      )}
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* ── Incentive Multipliers Notice ── */}
      <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
          ⚡
        </div>
        <div className="flex-1">
          <p className="font-bold text-orange-900 text-sm">Active Incentive Multipliers</p>
          {zoneStats.some((z: any) => z.multipliers?.length > 0) ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {zoneStats
                .filter((z: any) => z.multipliers?.length > 0)
                .flatMap((z: any) =>
                  z.multipliers.map((m: any) => (
                    <span
                      key={m.multiplierID}
                      className="text-xs font-semibold bg-orange-100 text-orange-700 px-3 py-1.5 rounded-xl border border-orange-200"
                    >
                      {z.zoneName} · {m.multiplierType.replace('_', ' ')} ·{' '}
                      <span className="font-extrabold">{m.factor}×</span>
                    </span>
                  ))
                )}
            </div>
          ) : (
            <p className="text-orange-700 text-xs mt-1">
              No active multipliers at this time. Configure them in zone settings to incentivize
              couriers during peak hours or adverse weather conditions.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
