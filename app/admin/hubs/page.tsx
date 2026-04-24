'use client'
import { useEffect, useState } from 'react'
import { MapPin, Package, RefreshCw, TrendingUp, AlertCircle, Building2 } from 'lucide-react'

interface Hub {
  hubID: string
  hubName: string
  address: string
  latitude: number
  longitude: number
  capacity: number
  currentLoad: number
  zone: {
    zoneID: string
    zoneName: string
    zoneType: string
    cityName: string
    isInterCity: boolean
  }
  pickupOrders?: any[]
  dropOrders?: any[]
}

function getLoadColor(pct: number): string {
  if (pct > 85) return 'bg-red-500'
  if (pct > 65) return 'bg-yellow-500'
  return 'bg-green-500'
}

function getLoadBadgeColor(pct: number): string {
  if (pct > 85) return 'bg-red-100 text-red-700 border-red-200'
  if (pct > 65) return 'bg-yellow-100 text-yellow-700 border-yellow-200'
  return 'bg-green-100 text-green-700 border-green-200'
}

function getLoadLabel(pct: number): string {
  if (pct > 85) return 'Critical'
  if (pct > 65) return 'Busy'
  if (pct > 30) return 'Moderate'
  return 'Available'
}

function getZoneTypeStyle(type: string): string {
  const styles: Record<string, string> = {
    URBAN: 'bg-orange-100 text-orange-700 border-orange-200',
    SUBURBAN: 'bg-blue-100 text-blue-700 border-blue-200',
    INTER_CITY: 'bg-purple-100 text-purple-700 border-purple-200',
  }
  return styles[type] ?? 'bg-gray-100 text-gray-700 border-gray-200'
}

function getZoneTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    URBAN: 'Urban',
    SUBURBAN: 'Suburban',
    INTER_CITY: 'Inter-City',
  }
  return labels[type] ?? type
}

export default function AdminHubsPage() {
  const [hubs, setHubs] = useState<Hub[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [filterZone, setFilterZone] = useState('ALL')
  const [filterLoad, setFilterLoad] = useState('ALL')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  async function loadHubs(showRefresh = false) {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/hubs')
      if (!res.ok) throw new Error('Failed to load hubs')
      const data = await res.json()
      setHubs(Array.isArray(data) ? data : [])
    } catch (e: any) {
      setError(e.message ?? 'Failed to load hubs')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadHubs()
  }, [])

  // Unique zone types for filter
  const zoneTypes = Array.from(new Set(hubs.map((h) => h.zone?.zoneType).filter(Boolean)))

  // Filter hubs
  const filtered = hubs.filter((hub) => {
    const loadPct = hub.capacity > 0 ? Math.round((hub.currentLoad / hub.capacity) * 100) : 0
    const matchZone = filterZone === 'ALL' || hub.zone?.zoneType === filterZone
    const matchLoad =
      filterLoad === 'ALL' ||
      (filterLoad === 'CRITICAL' && loadPct > 85) ||
      (filterLoad === 'BUSY' && loadPct > 65 && loadPct <= 85) ||
      (filterLoad === 'AVAILABLE' && loadPct <= 65)
    return matchZone && matchLoad
  })

  // Aggregate stats
  const totalCapacity = hubs.reduce((s, h) => s + h.capacity, 0)
  const totalLoad = hubs.reduce((s, h) => s + h.currentLoad, 0)
  const overallPct = totalCapacity > 0 ? Math.round((totalLoad / totalCapacity) * 100) : 0
  const criticalHubs = hubs.filter(
    (h) => h.capacity > 0 && (h.currentLoad / h.capacity) * 100 > 85
  ).length
  const availableHubs = hubs.filter(
    (h) => h.capacity > 0 && (h.currentLoad / h.capacity) * 100 <= 65
  ).length

  // Loading skeleton
  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded-xl w-48" />
          <div className="h-9 bg-gray-200 rounded-xl w-24" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-2xl" />
          ))}
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 bg-gray-100 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="card text-center py-20 max-w-md mx-auto">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-gray-800 font-bold text-lg">Failed to Load Hubs</p>
        <p className="text-gray-500 text-sm mt-1">{error}</p>
        <button
          onClick={() => loadHubs()}
          className="btn-primary mt-6 inline-flex items-center gap-2 text-sm"
        >
          <RefreshCw className="w-4 h-4" /> Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Urban Hubs</h1>
          <p className="text-gray-500 text-sm mt-1">
            {hubs.length} hub{hubs.length !== 1 ? 's' : ''} across{' '}
            {new Set(hubs.map((h) => h.zone?.zoneName)).size} zones
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View toggle */}
          <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'grid' ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                viewMode === 'list' ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              List
            </button>
          </div>
          <button
            onClick={() => loadHubs(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Aggregate Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 flex-shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{hubs.length}</p>
            <p className="text-sm text-gray-500">Total Hubs</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-500 flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{totalLoad}</p>
            <p className="text-sm text-gray-500">
              Active Load{' '}
              <span className="text-xs text-gray-400">/ {totalCapacity}</span>
            </p>
          </div>
        </div>

        <div className="stat-card">
          <div
            className={`p-3 rounded-xl flex-shrink-0 ${
              criticalHubs > 0 ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'
            }`}
          >
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{criticalHubs}</p>
            <p className="text-sm text-gray-500">Critical Hubs</p>
            <p className="text-xs text-gray-400">&gt;85% capacity</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="p-3 rounded-xl bg-green-50 text-green-500 flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{overallPct}%</p>
            <p className="text-sm text-gray-500">Network Load</p>
            <p className="text-xs text-gray-400">{availableHubs} hubs available</p>
          </div>
        </div>
      </div>

      {/* ── Network Load Bar ── */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-500" />
            Overall Network Load
          </h2>
          <span
            className={`text-sm font-bold px-3 py-1 rounded-xl border ${getLoadBadgeColor(overallPct)}`}
          >
            {overallPct}% — {getLoadLabel(overallPct)}
          </span>
        </div>
        <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-4 rounded-full transition-all duration-700 ${getLoadColor(overallPct)}`}
            style={{ width: `${Math.min(overallPct, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1.5">
          <span>{totalLoad} parcels in transit</span>
          <span>{totalCapacity - totalLoad} slots remaining</span>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Zone type filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Zone:
          </span>
          {['ALL', ...zoneTypes].map((type) => (
            <button
              key={type}
              onClick={() => setFilterZone(type)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                filterZone === type
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {type === 'ALL' ? 'All Zones' : getZoneTypeLabel(type)}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-gray-200 hidden sm:block" />

        {/* Load filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Load:
          </span>
          {[
            { value: 'ALL', label: 'All' },
            { value: 'CRITICAL', label: '🔴 Critical' },
            { value: 'BUSY', label: '🟡 Busy' },
            { value: 'AVAILABLE', label: '🟢 Available' },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterLoad(opt.value)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                filterLoad === opt.value
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {(filterZone !== 'ALL' || filterLoad !== 'ALL') && (
          <button
            onClick={() => { setFilterZone('ALL'); setFilterLoad('ALL') }}
            className="text-xs text-orange-500 font-semibold hover:underline ml-1"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* ── Hubs: Grid View ── */}
      {viewMode === 'grid' && (
        <>
          {filtered.length === 0 ? (
            <div className="card text-center py-20">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-semibold">No hubs match the selected filters</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting the zone or load filters</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((hub) => {
                const loadPct =
                  hub.capacity > 0
                    ? Math.min(Math.round((hub.currentLoad / hub.capacity) * 100), 100)
                    : 0

                return (
                  <div
                    key={hub.hubID}
                    className="card hover:shadow-md hover:border-orange-100 transition-all duration-200 space-y-4"
                  >
                    {/* Hub header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="bg-orange-100 text-orange-600 p-2.5 rounded-xl flex-shrink-0 mt-0.5">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-gray-900 text-sm leading-tight">
                            {hub.hubName}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                            {hub.address}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-xl border flex-shrink-0 ${getLoadBadgeColor(loadPct)}`}
                      >
                        {loadPct}%
                      </span>
                    </div>

                    {/* Zone badge */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${getZoneTypeStyle(hub.zone?.zoneType)}`}
                      >
                        {getZoneTypeLabel(hub.zone?.zoneType)}
                      </span>
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-lg">
                        {hub.zone?.zoneName ?? '—'}
                      </span>
                      {hub.zone?.isInterCity && (
                        <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
                          🛣️ Inter-City
                        </span>
                      )}
                    </div>

                    {/* Capacity bar */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-gray-500 font-medium">Capacity Usage</span>
                        <span className="font-bold text-gray-700">
                          {hub.currentLoad} / {hub.capacity} parcels
                        </span>
                      </div>
                      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-3 rounded-full transition-all duration-500 ${getLoadColor(loadPct)}`}
                          style={{ width: `${loadPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs mt-1">
                        <span className={`font-semibold ${getLoadBadgeColor(loadPct).split(' ')[1]}`}>
                          {getLoadLabel(loadPct)}
                        </span>
                        <span className="text-gray-400">
                          {hub.capacity - hub.currentLoad} slots free
                        </span>
                      </div>
                    </div>

                    {/* Coordinates */}
                    <div className="flex items-center gap-1.5 bg-gray-50 rounded-xl px-3 py-2.5 text-xs text-gray-500">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      <span className="font-mono">
                        {hub.latitude?.toFixed(4)}, {hub.longitude?.toFixed(4)}
                      </span>
                      <a
                        href={`https://www.google.com/maps?q=${hub.latitude},${hub.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto text-orange-500 hover:text-orange-600 font-semibold hover:underline flex-shrink-0"
                      >
                        Maps ↗
                      </a>
                    </div>

                    {/* Status indicator */}
                    {loadPct > 85 && (
                      <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                        <p className="text-xs text-red-700 font-medium">
                          Hub is at critical capacity. Consider diverting incoming parcels.
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* ── Hubs: List View ── */}
      {viewMode === 'list' && (
        <div className="card overflow-hidden">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600 font-semibold">No hubs match the selected filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {['Hub', 'Zone', 'Address', 'Capacity', 'Load %', 'Status', 'Coordinates'].map(
                      (h) => (
                        <th
                          key={h}
                          className="text-left py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wide whitespace-nowrap"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((hub) => {
                    const loadPct =
                      hub.capacity > 0
                        ? Math.min(Math.round((hub.currentLoad / hub.capacity) * 100), 100)
                        : 0
                    return (
                      <tr key={hub.hubID} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Building2 className="w-4 h-4 text-orange-600" />
                            </div>
                            <p className="font-bold text-gray-900 text-sm whitespace-nowrap">
                              {hub.hubName}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-lg border inline-block ${getZoneTypeStyle(hub.zone?.zoneType)}`}
                            >
                              {getZoneTypeLabel(hub.zone?.zoneType)}
                            </span>
                            <p className="text-xs text-gray-500">{hub.zone?.zoneName}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-xs text-gray-600 max-w-[180px]">{hub.address}</p>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm font-bold text-gray-900">
                            {hub.currentLoad} / {hub.capacity}
                          </p>
                          <p className="text-xs text-gray-400">
                            {hub.capacity - hub.currentLoad} free
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1.5">
                            <div className="h-2 bg-gray-100 rounded-full w-24 overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all ${getLoadColor(loadPct)}`}
                                style={{ width: `${loadPct}%` }}
                              />
                            </div>
                            <p
                              className={`text-xs font-bold ${
                                loadPct > 85
                                  ? 'text-red-600'
                                  : loadPct > 65
                                    ? 'text-yellow-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {loadPct}%
                            </p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${getLoadBadgeColor(loadPct)}`}
                          >
                            {getLoadLabel(loadPct)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <p className="font-mono text-xs text-gray-500">
                              {hub.latitude?.toFixed(4)}, {hub.longitude?.toFixed(4)}
                            </p>
                            <a
                              href={`https://www.google.com/maps?q=${hub.latitude},${hub.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-orange-500 hover:text-orange-600 text-xs font-semibold hover:underline flex-shrink-0"
                            >
                              ↗
                            </a>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="border-t-2 border-gray-100 bg-gray-50">
                  <tr>
                    <td
                      colSpan={3}
                      className="py-3 px-4 text-xs text-gray-500 font-medium"
                    >
                      Showing <span className="font-bold text-gray-700">{filtered.length}</span> of{' '}
                      <span className="font-bold text-gray-700">{hubs.length}</span> hubs
                    </td>
                    <td className="py-3 px-4 text-xs font-bold text-gray-700">
                      {totalLoad} / {totalCapacity}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold text-gray-700">{overallPct}%</td>
                    <td colSpan={2} className="py-3 px-4 text-xs text-gray-500">
                      {criticalHubs > 0 && (
                        <span className="text-red-600 font-semibold">
                          ⚠️ {criticalHubs} critical hub{criticalHubs > 1 ? 's' : ''}
                        </span>
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Hub capacity alert ── */}
      {criticalHubs > 0 && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
            🚨
          </div>
          <div>
            <p className="font-bold text-red-900 text-sm">
              {criticalHubs} Hub{criticalHubs > 1 ? 's' : ''} at Critical Capacity
            </p>
            <p className="text-red-700 text-xs mt-1 leading-relaxed">
              {filtered
                .filter((h) => h.capacity > 0 && (h.currentLoad / h.capacity) * 100 > 85)
                .map((h) => h.hubName)
                .join(', ')}{' '}
              {criticalHubs > 1 ? 'are' : 'is'} operating above 85% capacity. Consider
              redirecting new parcels to nearby hubs or increasing capacity to prevent
              delivery delays.
            </p>
          </div>
        </div>
      )}

      {/* ── Zone distribution info ── */}
      <div className="card">
        <h2 className="font-extrabold text-gray-900 text-lg mb-5 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-orange-500" />
          Hub Distribution by Zone Type
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {['URBAN', 'SUBURBAN', 'INTER_CITY'].map((type) => {
            const typeHubs = hubs.filter((h) => h.zone?.zoneType === type)
            const typeLoad = typeHubs.reduce((s, h) => s + h.currentLoad, 0)
            const typeCap = typeHubs.reduce((s, h) => s + h.capacity, 0)
            const typePct = typeCap > 0 ? Math.round((typeLoad / typeCap) * 100) : 0
            const styleMap: Record<string, string> = {
              URBAN: 'bg-orange-50 border-orange-200',
              SUBURBAN: 'bg-blue-50 border-blue-200',
              INTER_CITY: 'bg-purple-50 border-purple-200',
            }
            const barColorMap: Record<string, string> = {
              URBAN: 'bg-orange-500',
              SUBURBAN: 'bg-blue-500',
              INTER_CITY: 'bg-purple-500',
            }
            const textColorMap: Record<string, string> = {
              URBAN: 'text-orange-700',
              SUBURBAN: 'text-blue-700',
              INTER_CITY: 'text-purple-700',
            }

            return (
              <div
                key={type}
                className={`rounded-2xl border-2 p-5 ${styleMap[type] ?? 'bg-gray-50 border-gray-200'}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <p
                    className={`font-extrabold text-sm ${textColorMap[type] ?? 'text-gray-700'}`}
                  >
                    {getZoneTypeLabel(type)} Hubs
                  </p>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${getZoneTypeStyle(type)}`}
                  >
                    {typeHubs.length} hub{typeHubs.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {typeHubs.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No hubs configured</p>
                ) : (
                  <>
                    <div className="space-y-1 mb-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">Load</span>
                        <span className="font-bold text-gray-700">
                          {typeLoad} / {typeCap}
                        </span>
                      </div>
                      <div className="h-2.5 bg-white rounded-full overflow-hidden border border-gray-200">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-500 ${barColorMap[type] ?? 'bg-gray-500'}`}
                          style={{ width: `${typePct}%` }}
                        />
                      </div>
                      <p className={`text-xs font-bold ${textColorMap[type] ?? 'text-gray-600'}`}>
                        {typePct}% utilization
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      {typeHubs.map((hub) => {
                        const hp =
                          hub.capacity > 0
                            ? Math.min(Math.round((hub.currentLoad / hub.capacity) * 100), 100)
                            : 0
                        return (
                          <div
                            key={hub.hubID}
                            className="flex items-center justify-between text-xs bg-white rounded-lg px-2.5 py-1.5 border border-gray-100"
                          >
                            <span className="text-gray-700 font-medium truncate mr-2">
                              {hub.hubName.split(' ').slice(0, 2).join(' ')}
                            </span>
                            <span
                              className={`font-bold flex-shrink-0 ${
                                hp > 85
                                  ? 'text-red-600'
                                  : hp > 65
                                    ? 'text-yellow-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {hp}%
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
