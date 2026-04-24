'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Package,
  Clock,
  CheckCircle,
  TrendingUp,
  PlusCircle,
  ArrowRight,
  Truck,
  AlertCircle,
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

export default function SenderDashboard() {
  const { data: session } = useSession()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load orders')
        setLoading(false)
      })
  }, [])

  const total = orders.length
  const active = orders.filter(
    (o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus)
  ).length
  const delivered = orders.filter((o) => o.orderStatus === 'DELIVERED').length
  const totalSpend = orders.reduce((s, o) => s + Number(o.quotedFee), 0)

  const recentOrders = orders.slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Sender Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Welcome back,{' '}
            <span className="font-semibold text-gray-700">
              {session?.user?.email?.split('@')[0]}
            </span>{' '}
            — here&apos;s your delivery overview
          </p>
        </div>
        <Link
          href="/sender/orders/new"
          className="btn-primary flex items-center gap-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          New Delivery
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{total}</p>
            <p className="text-sm text-gray-500">Total Orders</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500 flex-shrink-0">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{active}</p>
            <p className="text-sm text-gray-500">In Progress</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-green-50 text-green-500 flex-shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{delivered}</p>
            <p className="text-sm text-gray-500">Delivered</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-500 flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">
              {formatCurrency(totalSpend)}
            </p>
            <p className="text-sm text-gray-500">Total Spent</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          {
            href: '/sender/orders/new',
            icon: <PlusCircle className="w-5 h-5" />,
            title: 'Place New Delivery',
            desc: 'Get an instant quote and send a parcel',
            color: 'bg-orange-500 text-white hover:bg-orange-600',
          },
          {
            href: '/sender/orders',
            icon: <List className="w-5 h-5" />,
            title: 'Track Orders',
            desc: 'View all your deliveries and statuses',
            color: 'bg-white text-gray-800 hover:bg-gray-50 border border-gray-200',
          },
          {
            href: '/profile',
            icon: <User className="w-5 h-5" />,
            title: 'Manage Profile',
            desc: 'Update your pickup address and billing',
            color: 'bg-white text-gray-800 hover:bg-gray-50 border border-gray-200',
          },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className={`p-5 rounded-2xl flex items-start gap-4 transition-all ${action.color} group`}
          >
            <div className="flex-shrink-0 mt-0.5 opacity-80 group-hover:opacity-100">
              {action.icon}
            </div>
            <div>
              <p className="font-bold text-sm">{action.title}</p>
              <p
                className={`text-xs mt-0.5 ${action.color.includes('orange') ? 'text-orange-100' : 'text-gray-500'}`}
              >
                {action.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-500" />
            Recent Orders
          </h2>
          <Link
            href="/sender/orders"
            className="text-orange-500 text-sm font-semibold hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 text-sm p-3 rounded-xl border border-red-100 mb-4">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-18 bg-gray-100 rounded-xl animate-pulse h-16" />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="text-center py-14">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-orange-400" />
            </div>
            <p className="text-gray-700 font-semibold">No orders yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Place your first delivery to get started
            </p>
            <Link
              href="/sender/orders/new"
              className="btn-primary inline-flex items-center gap-2 mt-5 text-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Place your first delivery
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentOrders.map((order: any) => (
              <Link
                key={order.orderID}
                href={`/sender/orders/${order.orderID}`}
                className="flex items-center justify-between py-4 px-2 -mx-2 rounded-xl hover:bg-orange-50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Package className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-bold text-gray-900">
                        #{order.orderID.slice(-8).toUpperCase()}
                      </p>
                      <span className={`badge ${getStatusColor(order.orderStatus)}`}>
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {order.parcel?.itemType} &middot;{' '}
                      {order.parcel?.weightKG}kg &middot;{' '}
                      {formatDate(order.placedAt)}
                    </p>
                    {order.pickupHub && order.dropHub && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {order.pickupHub.hubName} &rarr; {order.dropHub.hubName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-extrabold text-gray-900">
                      {formatCurrency(order.quotedFee)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {order.paymentStatus === 'HELD'
                        ? '🔒 Escrowed'
                        : order.paymentStatus === 'RELEASED'
                          ? '✓ Released'
                          : 'Pending'}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-orange-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Escrow info banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="text-xl">🔒</span>
        </div>
        <div>
          <p className="font-bold text-blue-900 text-sm">
            Escrow Payment Protection
          </p>
          <p className="text-blue-700 text-xs mt-1 leading-relaxed">
            All payments are held securely in escrow when you place an order.
            Funds are only released to the courier upon confirmed delivery —
            your money is fully protected until the package arrives.
          </p>
        </div>
      </div>
    </div>
  )
}

// These are needed for the quick actions section above
function List({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function User({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}
