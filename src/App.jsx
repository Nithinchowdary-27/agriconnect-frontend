import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Welcome from './pages/Welcome';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import FarmerDashboard from './pages/FarmerDashboard';
import ProductSearch from './pages/ProductSearch';
import StoreDetails from './pages/StoreDetails';
import NearbyMap from './pages/NearbyMap';
import CropMarket from './pages/CropMarket';
import OwnerDashboard from './pages/OwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Contact from './pages/Contact';
import MachinerySearch from './pages/MachinerySearch';
import MachineDetails from './pages/MachineDetails';
import FarmerBookings from './pages/FarmerBookings';
import MachineOwnerDashboard from './pages/MachineOwnerDashboard';
import MachineOwnerPortal from './pages/MachineOwnerPortal';
import NotFound from './pages/NotFound';

function AppShell() {
  const location = useLocation();
  const isWelcomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-slate-800 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      {!isWelcomePage && <Navbar />}
      <main className="flex-1">
        <ErrorBoundary>
          <Routes>
            {/* Public Front Page, Auth & Legal */}
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/contact" element={<Contact />} />

            {/* Authenticated Main App Routes */}
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <Landing />
                </ProtectedRoute>
              }
            />
            <Route
              path="/search"
              element={
                <ProtectedRoute>
                  <ProductSearch />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stores"
              element={
                <ProtectedRoute>
                  <NearbyMap />
                </ProtectedRoute>
              }
            />
            <Route
              path="/stores/:storeId"
              element={
                <ProtectedRoute>
                  <StoreDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="/crop-prices"
              element={
                <ProtectedRoute>
                  <CropMarket />
                </ProtectedRoute>
              }
            />
            <Route path="/crop-market" element={<Navigate to="/crop-prices" replace />} />
            <Route path="/machinery" element={<MachinerySearch />} />
            <Route path="/machinery/:machineId" element={<MachineDetails />} />
            <Route path="/machine-owner" element={<MachineOwnerPortal />} />
            <Route
              path="/machine-dashboard"
              element={<Navigate to="/machine-owner/dashboard" replace />}
            />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/machine-owner/dashboard"
              element={
                <ProtectedRoute allowedRoles={['machine_owner']}>
                  <MachineOwnerDashboard />
                </ProtectedRoute>
              }
            />

            {/* Role Protected Routes */}
            <Route
              path="/farmer-dashboard"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/owner-dashboard"
              element={
                <ProtectedRoute allowedRoles={['store_owner', 'admin']}>
                  <OwnerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* 404 Catch-All */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>
      </main>
      {!isWelcomePage && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
