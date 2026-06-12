import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { useLogout } from '../../hooks/useAuth.js'
import { useNotifications } from '../../hooks/useNotifications.js'
import { useChatStore } from '../../store/chatStore.js'
import { useState, useEffect } from 'react'

const NAV = {
  tenant: [
    { to: '/dashboard',     icon: '⊞', label: 'Overview' },
    { to: '/search',        icon: '🔍', label: 'Find Houses' },
    { to: '/requests',      icon: '📋', label: 'My Requests' },
    { to: '/saved',         icon: '♥', label: 'Saved' },
    { to: '/messages',      icon: '💬', label: 'Messages', chat: true },
    { to: '/notifications', icon: '🔔', label: 'Alerts', badge: true },
    { to: '/profile',       icon: '👤', label: 'Profile' },
  ],
  landlord: [
    { to: '/dashboard',      icon: '⊞', label: 'Overview' },
    { to: '/my-listings',    icon: '🏘️',  label: 'My Listings' },
    { to: '/listings/create',icon: '➕', label: 'Add Property' },
    { to: '/marketplace',    icon: '📋', label: 'Requests' },
    { to: '/messages',       icon: '💬', label: 'Messages', chat: true },
    { to: '/notifications',  icon: '🔔', label: 'Alerts', badge: true },
    { to: '/profile',        icon: '👤', label: 'Profile' },
  ],
  agent: [
    { to: '/dashboard',     icon: '⊞', label: 'Overview' },
    { to: '/marketplace',   icon: '📋', label: 'Marketplace' },
    { to: '/my-listings',   icon: '🏘️',  label: 'My Properties' },
    { to: '/messages',      icon: '💬', label: 'Messages', chat: true },
    { to: '/verification',  icon: '✅', label: 'Verification' },
    { to: '/notifications', icon: '🔔', label: 'Alerts', badge: true },
    { to: '/profile',       icon: '👤', label: 'Profile' },
  ],
  admin: [
    { to: '/dashboard',           icon: '📊', label: 'Analytics' },
    { to: '/admin/users',         icon: '👥', label: 'Users' },
    { to: '/admin/properties',    icon: '🏘️',  label: 'Moderation' },
    { to: '/admin/verifications', icon: '✅', label: 'Verify Agents' },
    { to: '/notifications',       icon: '🔔', label: 'Alerts', badge: true },
    { to: '/profile',             icon: '👤', label: 'Profile' },
  ],
}

export default function DashboardLayout() {
  const user = useAuthStore(s => s.user)
  const logout = useLogout()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { data: notifData } = useNotifications({ limit: 1, isRead: false })
  const { conversations } = useChatStore()
  const unreadNotifs = notifData?.unreadCount || 0
  const unreadMessages = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

  // Connect socket when user is present
  const { connectSocket } = useChatStore()
  useEffect(() => {
    const stored = localStorage.getItem('nyumba-auth')
    if (stored && user) {
      try {
        const token = JSON.parse(stored)?.state?.token
        if (token) connectSocket(token)
      } catch {}
    }
  }, [user])

  const navItems = NAV[user?.role] || NAV.tenant

  const SidebarContent = () => (
    <div className="h-full flex flex-col">
      <div className="px-5 py-5 border-b border-gray-100">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl">🏠</span>
          <span className="text-lg font-black text-blue-600 font-heading">Nyumba</span>
          <span className="text-xs text-gray-400 bg-blue-50 px-1.5 py-0.5 rounded text-blue-500 font-medium">v2</span>
        </Link>
      </div>
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{user?.firstName} {user?.lastName}</p>
            <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 rounded-full px-2 py-0.5 font-medium capitalize">{user?.role}</span>
          </div>
        </div>
      </div>
      <nav className="flex-1 px-3 py-3 overflow-y-auto">
        {navItems.map(({ to, icon, label, badge, chat }) => {
          const active = location.pathname === to || (to !== '/dashboard' && location.pathname.startsWith(to))
          const badgeCount = badge ? unreadNotifs : chat ? unreadMessages : 0
          return (
            <Link key={to} to={to} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-sm font-medium transition-all ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
              <span className="text-base w-5 text-center">{icon}</span>
              <span className="flex-1">{label}</span>
              {badgeCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{badgeCount > 9 ? '9+' : badgeCount}</span>
              )}
            </Link>
          )
        })}
      </nav>
      <div className="px-3 py-3 border-t border-gray-100">
        <button onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer">
          <span>🚪</span> Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-gray-200 flex-shrink-0">
        <SidebarContent />
      </aside>
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-white h-full shadow-xl">
            <SidebarContent />
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 h-14 flex items-center justify-between px-4 flex-shrink-0">
          <button className="md:hidden p-2 text-gray-600 cursor-pointer" onClick={() => setSidebarOpen(true)}>☰</button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <Link to="/messages" className="relative w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-all">
              💬
              {unreadMessages > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center font-bold" style={{fontSize:'9px'}}>{unreadMessages}</span>}
            </Link>
            <Link to="/notifications" className="relative w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-all">
              🔔
              {unreadNotifs > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold" style={{fontSize:'9px'}}>{unreadNotifs}</span>}
            </Link>
            <Link to="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-all">
              <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold">{user?.firstName?.[0]}</span>
              <span className="hidden sm:block text-sm font-medium text-gray-700">{user?.firstName}</span>
            </Link>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="page-enter"><Outlet /></div>
        </main>
      </div>
    </div>
  )
}
