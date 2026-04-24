'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  CheckCircle,
  Package,
  Wallet,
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

export default function EarningsPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/courier/earnings')
      .then((r) => r.json())
      .then((d) => {
        setData(d)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load earnings data')
        setLoading(false)
      })
  }, [])

  const ledger: any[] = data?.ledger ?? []
  const walletBalance = Number(data?.courier?.walletBalance ?? 0)
  const totalEarned = ledger
    .filter((e) => e.entryType === 'CREDIT')
    .reduce((sum, e) => sum + Number(e.amount), 0)
  const totalDebits = ledger
    .filter((e) => e.entryType === 'DEBIT')
    .reduce((sum, e) => sum + Number(e.amount), 0)
  const transactionCount = ledger.length

  // Group by month for a mini chart
  const monthlyEarnings = ledger
    .filter((e) => e.entryType === 'CREDIT')
    .reduce<Record<string, number>>((acc, e) => {
      const month = new Date(e.createdAt).toLocaleDateString('en-BD', {
        month: 'short',
        year: '2-digit',
      })
      acc[month] = (acc[month] ?? 0) + Number(e.amount)
      return acc
    }, {})

  const monthlyKeys = Object.keys(monthlyEarnings)
  const maxMonthly = Math.max(...Object.values(monthlyEarnings), 1)

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-gray-100 rounded-2xl" />
        <div className="h-80 bg-gray-100 rounded-2xl" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card text-center py-16">
        <p className="text-red-600 font-semibold">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary mt-4 text-sm inline-flex"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Earnings &amp; Wallet</h1>
        <p className="text-gray-500 text-sm mt-1">
          Your financial overview and transaction history
        </p>
      </div>

      {/* ── Wallet Banner ── */}
      <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg shadow-orange-200">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-5 h-5 opacity-80" />
              <p className="text-orange-100 text-sm font-medium">Wallet Balance</p>
            </div>
            <p className="text-5xl font-extrabold mt-1">{formatCurrency(walletBalance)}</p>
            <p className="text-orange-200 text-xs mt-2">
              Available for withdrawal &middot; Updated in real-time
            </p>
          </div>
          <div className="bg-white/20 rounded-2xl p-4 text-center min-w-[100px]">
            <p className="text-white/80 text-xs mb-1">Trust Index</p>
            <p className="text-3xl font-extrabold">
              {Number(data?.courier?.trustIndex ?? 0).toFixed(1)}
            </p>
            <p className="text-orange-200 text-xs mt-0.5">out of 5.0</p>
          </div>
        </div>

        {/* Quick stats row */}
        <div className="mt-5 pt-5 border-t border-orange-400/50 grid grid-cols-3 gap-4">
          {[
            { label: 'Total Earned', value: formatCurrency(totalEarned) },
            { label: 'Transactions', value: String(transactionCount) },
            {
              label: 'Certification',
              value: data?.courier?.certificationLevel === 'CERTIFIED' ? '🛡️ Certified' : '⭐ Standard',
            },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="text-lg font-extrabold text-white">{item.value}</p>
              <p className="text-orange-200 text-xs mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="p-3 rounded-xl bg-green-50 text-green-500 flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{formatCurrency(totalEarned)}</p>
            <p className="text-sm text-gray-500">Total Credited</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500 flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{transactionCount}</p>
            <p className="text-sm text-gray-500">Total Transactions</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">
              {ledger.filter((e) => e.entryType === 'CREDIT').length}
            </p>
            <p className="text-sm text-gray-500">Paid Deliveries</p>
          </div>
        </div>
      </div>

      {/* ── Monthly Earnings Chart ── */}
      {monthlyKeys.length > 0 && (
        <div className="card">
          <h2 className="font-extrabold text-gray-900 text-lg mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Monthly Earnings
          </h2>
          <div className="flex items-end gap-3 h-36 overflow-x-auto pb-2">
            {monthlyKeys.map((month) => {
              const value = monthlyEarnings[month]
              const heightPct = Math.max((value / maxMonthly) * 100, 4)
              return (
                <div key={month} className="flex flex-col items-center gap-2 flex-1 min-w-[56px]">
                  <p className="text-xs font-bold text-gray-600 whitespace-nowrap">
                    {formatCurrency(value)}
                  </p>
                  <div className="w-full flex items-end justify-center">
                    <div
                      className="w-full bg-orange-500 rounded-t-lg transition-all hover:bg-orange-600"
                      style={{ height: `${heightPct}px`, maxHeight: '96px', minHeight: '6px' }}
                      title={`${month}: ${formatCurrency(value)}`}
                    />
                  </div>
                  <p className="text-xs text-gray-400 whitespace-nowrap">{month}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Transaction History ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-extrabold text-gray-900 text-lg flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-orange-500" />
            Transaction History
          </h2>
          {transactionCount > 0 && (
            <span className="text-sm text-gray-500 font-medium">
              {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {ledger.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              💸
            </div>
            <p className="text-gray-700 font-semibold">No transactions yet</p>
            <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">
              Complete your first delivery to see earnings appear here. Payments are released
              instantly via escrow upon delivery confirmation.
            </p>
            <Link
              href="/courier/available"
              className="btn-primary inline-flex items-center gap-2 mt-5 text-sm"
            >
              <Package className="w-4 h-4" />
              Browse Available Orders
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {ledger.map((entry: any) => {
              const isCredit = entry.entryType === 'CREDIT'
              const orderShortId = entry.transaction?.order?.orderID
                ? `#${entry.transaction.order.orderID.slice(-8).toUpperCase()}`
                : '—'

              return (
                <div
                  key={entry.ledgerID}
                  className="flex items-center justify-between py-4 hover:bg-gray-50 rounded-xl px-2 -mx-2 transition-colors group"
                >
                  {/* Left: icon + details */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isCredit ? 'bg-green-100' : 'bg-red-50'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowUpRight className="w-5 h-5 text-green-600" />
                      ) : (
                        <ArrowDownLeft className="w-5 h-5 text-red-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-gray-900">
                          {isCredit ? 'Delivery Payment' : 'Debit'}
                        </p>
                        <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                          {orderShortId}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatDate(entry.createdAt)}
                      </p>
                      {entry.transaction?.order?.orderStatus === 'DELIVERED' && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          <span className="text-xs text-green-600 font-medium">
                            Escrow released on delivery
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: amount */}
                  <div className="flex flex-col items-end flex-shrink-0 ml-4">
                    <p
                      className={`text-base font-extrabold ${
                        isCredit ? 'text-green-600' : 'text-red-500'
                      }`}
                    >
                      {isCredit ? '+' : '-'}
                      {formatCurrency(entry.amount)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {isCredit ? '85% of order fee' : 'Debit'}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Footer totals */}
        {ledger.length > 0 && (
          <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-2 gap-4">
            <div className="bg-green-50 rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-1">
                Total Credits
              </p>
              <p className="text-xl font-extrabold text-green-700">
                +{formatCurrency(totalEarned)}
              </p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4 text-center">
              <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide mb-1">
                Current Balance
              </p>
              <p className="text-xl font-extrabold text-orange-700">
                {formatCurrency(walletBalance)}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Escrow info footer ── */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
          🔒
        </div>
        <div>
          <p className="font-bold text-blue-900 text-sm">How Payments Work</p>
          <p className="text-blue-700 text-xs mt-1 leading-relaxed">
            When a sender places an order, payment is immediately held in escrow. Once you mark
            the delivery as <strong>Delivered</strong>, the escrow is automatically released —
            <strong> 85% goes to your wallet</strong> and 15% goes to the platform. No delays,
            no disputes.
          </p>
        </div>
      </div>
    </div>
  )
}
