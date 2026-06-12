import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore.js'
import PublicLayout from './components/layout/PublicLayout.jsx'
import DashboardLayout from './components/layout/DashboardLayout.jsx'
import LandingPage from './pages/public/LandingPage.jsx'
import AboutPage from './pages/public/AboutPage.jsx'
import ContactPage from './pages/public/ContactPage.jsx'
import SearchResults from './pages/tenant/SearchResults.jsx'
import PropertyDetails from './pages/tenant/PropertyDetails.jsx'
import LoginPage from './pages/auth/LoginPage.jsx'
import RegisterPage from './pages/auth/RegisterPage.jsx'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx'
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx'
import TenantDashboard from './pages/tenant/TenantDashboard.jsx'
import SavedProperties from './pages/tenant/SavedProperties.jsx'
import HouseRequests from './pages/tenant/HouseRequests.jsx'
import TenantProfile from './pages/tenant/TenantProfile.jsx'
import TenantNotifications from './pages/tenant/TenantNotifications.jsx'
import LandlordDashboard from './pages/landlord/LandlordDashboard.jsx'
import PropertyManagement from './pages/landlord/PropertyManagement.jsx'
import CreateListing from './pages/landlord/CreateListing.jsx'
import EditListing from './pages/landlord/EditListing.jsx'
import AgentDashboard from './pages/agent/AgentDashboard.jsx'
import RequestMarketplace from './pages/agent/RequestMarketplace.jsx'
import AgentVerification from './pages/agent/AgentVerification.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import UserManagement from './pages/admin/UserManagement.jsx'
import PropertyModeration from './pages/admin/PropertyModeration.jsx'
import VerificationManagement from './pages/admin/VerificationManagement.jsx'
import MessagesPage from './pages/chat/MessagesPage.jsx'
import ToastContainer from './components/common/ToastContainer.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'

function DashboardByRole() {
  const user = useAuthStore(s => s.user)
  if (!user) return null
  if (user.role === 'tenant')   return <TenantDashboard />
  if (user.role === 'landlord') return <LandlordDashboard />
  if (user.role === 'agent')    return <AgentDashboard />
  if (user.role === 'admin')    return <AdminDashboard />
  return null
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center p-4">
      <div className="text-6xl mb-4">🏚️</div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Not Found</h1>
      <p className="text-gray-500 mb-6">The page you're looking for doesn't exist.</p>
      <a href="/" className="btn-primary">Go Home →</a>
    </div>
  )
}

export default function App() {
  const user = useAuthStore(s => s.user)
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/"              element={<LandingPage />} />
          <Route path="/about"         element={<AboutPage />} />
          <Route path="/contact"       element={<ContactPage />} />
          <Route path="/search"        element={<SearchResults />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
        </Route>
        <Route path="/login"    element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard"    element={<DashboardByRole />} />
            <Route path="/notifications" element={<TenantNotifications />} />
            <Route path="/profile"      element={<TenantProfile />} />
            <Route path="/messages"     element={<MessagesPage />} />
            <Route path="/saved"        element={<ProtectedRoute roles={['tenant']}><SavedProperties /></ProtectedRoute>} />
            <Route path="/requests"     element={<HouseRequests />} />
            <Route path="/my-listings"  element={<ProtectedRoute roles={['landlord','agent']}><PropertyManagement /></ProtectedRoute>} />
            <Route path="/listings/create" element={<ProtectedRoute roles={['landlord','agent']}><CreateListing /></ProtectedRoute>} />
            <Route path="/listings/:id/edit" element={<ProtectedRoute roles={['landlord','agent']}><EditListing /></ProtectedRoute>} />
            <Route path="/marketplace"  element={<ProtectedRoute roles={['agent','landlord','admin']}><RequestMarketplace /></ProtectedRoute>} />
            <Route path="/verification" element={<ProtectedRoute roles={['agent']}><AgentVerification /></ProtectedRoute>} />
            <Route path="/admin/users"         element={<ProtectedRoute roles={['admin']}><UserManagement /></ProtectedRoute>} />
            <Route path="/admin/properties"    element={<ProtectedRoute roles={['admin']}><PropertyModeration /></ProtectedRoute>} />
            <Route path="/admin/verifications" element={<ProtectedRoute roles={['admin']}><VerificationManagement /></ProtectedRoute>} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer />
    </>
  )
}
