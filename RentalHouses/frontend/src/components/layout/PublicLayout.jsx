// src/components/layout/PublicLayout.jsx
import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { useLogout } from '../../hooks/useAuth.js'
import { useState } from 'react'

export default function PublicLayout() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl">🏠</span>
            <span className="text-xl font-black text-blue-600 font-heading">Nyumba</span>
            <span className="text-xs text-gray-400 border border-gray-200 rounded px-1.5 py-0.5 hidden sm:block">Kenya</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/search" className="px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium">Find a Home</Link>
            <Link to="/about" className="px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium">About</Link>
            <Link to="/contact" className="px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all font-medium">Contact</Link>
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/dashboard" className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 hover:bg-gray-50 transition-all text-sm font-medium text-gray-700">
                  <span className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold">{user.firstName?.[0]}</span>
                  Dashboard
                </Link>
                <button onClick={logout} className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all cursor-pointer">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all">Sign in</Link>
                <Link to="/register" className="btn-primary !py-2 !px-4 text-sm">Get Started</Link>
              </>
            )}
            <button className="md:hidden p-2 text-gray-600 cursor-pointer" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 flex flex-col gap-1 animate-fade-in">
            {[['/', 'Home'], ['/search', 'Find a Home'], ['/about', 'About'], ['/contact', 'Contact']].map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}
                className="px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">{label}</Link>
            ))}
          </div>
        )}
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4"><span className="text-xl">🏠</span><span className="font-black text-lg">Nyumba</span></div>
            <p className="text-gray-400 text-sm leading-relaxed">Kenya's trusted property rental platform. Find homes, avoid scams, connect with verified agents.</p>
          </div>
          {[
            ['For Tenants', [['Search Houses', '/search'], ['Post a Request', '/requests'], ['About', '/about']]],
            ['For Owners', [['List a Property', '/register?role=landlord'], ['Agent Login', '/login'], ['Pricing', '/about']]],
            ['Company', [['About Us', '/about'], ['Contact', '/contact'], ['Privacy Policy', '/privacy']]],
          ].map(([title, links]) => (
            <div key={title}>
              <h4 className="font-semibold mb-3 text-sm">{title}</h4>
              {links.map(([label, to]) => (
                <Link key={label} to={to} className="block text-gray-400 text-sm mb-1.5 hover:text-white transition-colors">{label}</Link>
              ))}
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 text-center py-5 text-xs text-gray-500">
          © 2026 Nyumba Technologies Ltd · Nairobi, Kenya 🇰🇪 · <Link to="/privacy" className="hover:text-white">Privacy</Link> · <Link to="/terms" className="hover:text-white">Terms</Link>
        </div>
      </footer>
    </div>
  )
}
