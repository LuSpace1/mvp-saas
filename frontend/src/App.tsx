import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  ClipboardList,
  LayoutTemplate,
  Palette,
  QrCode,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { LandingPage } from './pages/LandingPage';
import { AuthProvider } from './admin/context/AuthContext';
import { LoginPage } from './admin/pages/LoginPage';
import { DashboardPage } from './admin/pages/DashboardPage';
import { ModulePlaceholderPage } from './admin/pages/ModulePlaceholderPage';
import { AdminLayout } from './admin/components/layout/AdminLayout';
import { AdminOnlyRoute, ProtectedRoute } from './admin/components/layout/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/login" element={<LoginPage />} />

          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />

              <Route
                path="sitebuilder"
                element={
                  <ModulePlaceholderPage
                    title="Menu Builder"
                    description="Aquí podrás diseñar la estructura de tu carta: secciones, categorías y platos destacados."
                    icon={LayoutTemplate}
                  />
                }
              />
              <Route
                path="catalog"
                element={
                  <ModulePlaceholderPage
                    title="Catálogo"
                    description="Aquí administrarás tus platillos, precios, alérgenos y disponibilidad."
                    icon={UtensilsCrossed}
                  />
                }
              />
              <Route
                path="branding"
                element={
                  <ModulePlaceholderPage
                    title="Identidad y Marca"
                    description="Aquí personalizarás tu logo, colores, tipografías y la apariencia de tu carta pública."
                    icon={Palette}
                  />
                }
              />

              <Route element={<AdminOnlyRoute />}>
                <Route
                  path="operators"
                  element={
                    <ModulePlaceholderPage
                      title="Equipo y Operadores"
                      description="Aquí invitarás y gestionarás a los operadores y administradores de tu negocio."
                      icon={Users}
                    />
                  }
                />
              </Route>

              <Route
                path="qr-nfc"
                element={
                  <ModulePlaceholderPage
                    title="QR y NFC"
                    description="Aquí generarás y descargarás los códigos QR y enlaces NFC de tus mesas."
                    icon={QrCode}
                  />
                }
              />
              <Route
                path="wallet"
                element={
                  <ModulePlaceholderPage
                    title="Wallet"
                    description="Aquí configurarás tus pases de fidelidad para Apple Wallet y Google Wallet."
                    icon={Wallet}
                  />
                }
              />
              <Route
                path="orders"
                element={
                  <ModulePlaceholderPage
                    title="Comandas QR"
                    description="Aquí recibirás y gestionarás las comandas enviadas desde las mesas con QR."
                    icon={ClipboardList}
                  />
                }
              />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
