import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import DeclareLostObject from './pages/DeclareLostObject.jsx'
import DeclareFoundObject from './pages/DeclareFoundObject.jsx'
import DeclareLostPerson from './pages/DeclareLostPerson.jsx'
import DeclareFoundPerson from './pages/DeclareFoundPerson.jsx'
import BraceletsAndTags from './pages/BraceletsAndTags.jsx'
import MyDeclarations from './pages/MyDeclarations.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import MatchValidation from './pages/MatchValidation.jsx'
import ZonesManagement from './pages/ZonesManagement.jsx'
import EventsManagement from './pages/EventsManagement.jsx'
import AdminEventReports from './pages/AdminEventReports.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './router/ProtectedRoute.jsx'
import { Navigate } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import UserHome from './pages/UserHome.jsx'
import UserLayout from './components/layouts/UserLayout.jsx'
import AdminLayout from './components/layouts/AdminLayout.jsx'
import PublicLayout from './components/layouts/PublicLayout.jsx'
import DeclareFoundObjectPublic from './pages/DeclareFoundObjectPublic.jsx'
import PricingPage from './pages/PricingPage.jsx'
import PremiumAccess from './pages/PremiumAccess.jsx'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/declare-found" element={<DeclareFoundObjectPublic />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/premium-access" element={<PremiumAccess />} />
          </Route>
          <Route path="/lost-object" element={<Navigate to="/user/lost-object" replace />} />
          <Route path="/found-object" element={<Navigate to="/user/found-object" replace />} />
          <Route path="/lost-person" element={<Navigate to="/user/lost-person" replace />} />
          <Route path="/found-person" element={<Navigate to="/user/found-person" replace />} />
          <Route path="/my" element={<Navigate to="/user/my" replace />} />
          <Route path="/user" element={
            <ProtectedRoute roles={['viewer']}>
              <UserLayout />
            </ProtectedRoute>
          }>
            <Route index element={<UserHome />} />
            <Route path="lost-object" element={<DeclareLostObject />} />
            <Route path="found-object" element={<DeclareFoundObject />} />
            <Route path="lost-person" element={<DeclareLostPerson />} />
            <Route path="found-person" element={<DeclareFoundPerson />} />
            <Route path="bracelets" element={<BraceletsAndTags />} />
            <Route path="my" element={<MyDeclarations />} />
          </Route>
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<ErrorBoundary><AdminDashboard /></ErrorBoundary>} />
            <Route path="zones" element={<ErrorBoundary><ZonesManagement /></ErrorBoundary>} />
            <Route path="events" element={<ErrorBoundary><EventsManagement /></ErrorBoundary>} />
            <Route path="matches" element={<ErrorBoundary><MatchValidation /></ErrorBoundary>} />
            <Route path="event-reports" element={<ErrorBoundary><AdminEventReports /></ErrorBoundary>} />
          </Route>
          <Route path="/matches" element={<Navigate to="/admin/matches" replace />} />
          <Route path="/zones" element={<Navigate to="/admin/zones" replace />} />
          <Route path="/staff" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
