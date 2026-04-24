'use client'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Truck,
  Package,
  Home,
  List,
  PlusCircle,
  DollarSign,
  BarChart3,
  MapPin,
  LogOut,
  User,
  Bell,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  exact?: boolean
}

const senderNav: NavItem[] = [
  { href: '/sender', label: 'Dashboard', icon: <Home className="w-5 h-5" />, exact: true },
  { href: '/sender/orders', label: 'My Orders', icon: <List className="w-5 h-5" /> },
  { href: '/sender/orders/new', label: 'New Delivery', icon: <PlusCircle className="w-5 h-5" /> },
]

const courierNav: NavItem[] = [
  { href: '/courier', label: 'Dashboard', icon: <Home className="w-5 h-5" />, exact: true },
  { href: '/courier/available', label: 'Available Orders', icon: <Package className="w-5 h-5" /> },
  { href: '/courier/my-orders', label: 'My Deliveries', icon: <List className="w-5 h-5" /> },
  { href: '/courier/earnings', label: 'Earnings', icon: <DollarSign className="w-5 h-5" /> },
]

const adminNav: NavItem[] = [
  { href: '/admin', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" />, exact: true },
  { href: '/admin/orders', label: 'All Orders', icon: <List className="w-5 h-5" /> },
  { href: '/admin/hubs', label: 'Urban Hubs', icon: <MapPin className="w-5 h-5" /> },
]

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = session?.user?.activeRole ?? 'SENDER'
  const navItems =
    role === 'ADMIN' ? adminNav : role === 'COURIER' ? courierNav : senderNav

  const roleConfig = {
    ADMIN: { label: 'Administrator', color: 'bg-purple-100 text-purple-700', emoji: '⚙️' },
    COURIER: { label: 'Freelance Courier', color: 'bg-blue-100 text-blue-700', emoji: '🚴' },
    SENDER: { label: 'Sender', color: 'bg-orange-100 text-orange-700', emoji: '📦' },
  }
  const rc = roleConfig[role as keyof typeof roleConfig] ?? roleConfig.SENDER

  function isActive(item: NavItem) {
    if (item.exact) return pathname === item.href
    return pathname === item.href || pathname.startsWith(item.href + '/')
  }

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-white border-r border-gray-100">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-orange-500 text-white p-2 rounded-xl group-hover:bg-orange-600 transition-colors">
            <Truck className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg text-gray-900">UrbanLogix</span>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-gray-50">
          <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
            {rc.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {session?.user?.email ?? 'Loading...'}
            </p>
            <span
              className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full mt-0.5 inline-block',
                rc.color
              )}
            >
              {rc.label}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 mb-2">
          Navigation
        </p>
        {navItems.map((item) => {
          const active = isActive(item)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                active
                  ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <span className={active ? 'text-white' : 'text-gray-400'}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight className="w-4 h-4 opacity-70" />}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-0.5">
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
            pathname === '/profile'
              ? 'bg-orange-500 text-white'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          )}
        >
          <User className="w-5 h-5" />
          Profile Settings
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop sidebar — always visible */}
      <div className="hidden lg:flex lg:w-64 lg:flex-shrink-0">
        <div className="flex flex-col w-full">
          <Sidebar />
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile sidebar drawer */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 lg:hidden transition-transform duration-300 ease-in-out',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <Sidebar />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header bar */}
        <header className="bg-white border-b border-gray-100 px-4 lg:px-8 py-4 flex items-center justify-between flex-shrink-0">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile logo (only visible on mobile) */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="bg-orange-500 text-white p-1.5 rounded-lg">
              <Truck className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-gray-900">UrbanLogix</span>
          </div>

          {/* Desktop: breadcrumb-style title */}
          <div className="hidden lg:flex items-center gap-2 text-sm text-gray-500">
            <span className="font-semibold text-gray-900">
              {navItems.find((i) => isActive(i))?.label ?? 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <button className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full ring-2 ring-white" />
            </button>

            {/* Desktop avatar */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-gray-100">
              <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center text-sm">
                {rc.emoji}
              </div>
              <span className="text-sm font-medium text-gray-700 max-w-[140px] truncate">
                {session?.user?.email?.split('@')[0]}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
