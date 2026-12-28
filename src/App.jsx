import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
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
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-[#F7FAF7] text-slate-800 font-sans selection:bg-emerald-200 selection:text-emerald-900">
              <Navbar />
              <main className="flex-1">
                <ErrorBoundary>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Landing />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/search" element={<ProductSearch />} />
                    <Route path="/stores" element={<NearbyMap />} />
                    <Route path="/stores/:storeId" element={<StoreDetails />} />
                    <Route path="/crop-prices" element={<CropMarket />} />
                    <Route path="/crop-market" element={<Navigate to="/crop-prices" replace />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/contact" element={<Contact />} />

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
              <Footer />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
