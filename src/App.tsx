import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { Login } from './pages/auth/Login';
import { Signup } from './pages/auth/Signup';
import { ForgotPassword } from './pages/auth/ForgotPassword';
import { ResetPassword } from './pages/auth/ResetPassword';
import { Onboarding } from './pages/auth/Onboarding';
import { Pricing } from './pages/auth/Pricing';
import { Dashboard } from './pages/dashboard/Dashboard';
import { Brands } from './pages/brands/Brands';
import { BrandDetail } from './pages/brands/BrandDetail';
import { Products } from './pages/products/Products';
import { ProductDetail } from './pages/products/ProductDetail';
import { Languages } from './pages/languages/Languages';
import { Translation } from './pages/translation/Translation';
import { Output } from './pages/translation/Output';
import { Inventory } from './pages/inventory/Inventory';
import { InventoryDetail } from './pages/inventory/InventoryDetail';
import { Compliance } from './pages/compliance/Compliance';
import { ManageMarket } from './pages/compliance/ManageMarket';
import { Reports } from './pages/reports/Reports';
import { Moon } from './pages/moon/Moon';
import { Wizard } from './pages/moon/Wizard';
import { CampaignView } from './pages/moon/Showcase';
import { Packaging } from './pages/packaging/Packaging';
import { Settings } from './pages/settings/Settings';
import { Subscription } from './pages/subscription/Subscription';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      {/* The app opens straight on the dashboard (demo workspace). Sign-in, sign-up and onboarding stay available at their own addresses. */}
      <Route index element={<Navigate to="/dashboard" replace />} />
      <Route path="login" element={<Login />} />
      <Route path="signup" element={<Signup />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password" element={<ResetPassword />} />
      <Route path="onboarding" element={<Onboarding />} />
      <Route path="pricing" element={<Pricing />} />

      <Route element={<AppShell />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="brands" element={<Brands />} />
        <Route path="brands/:id" element={<BrandDetail />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:sku" element={<ProductDetail />} />
        <Route path="languages" element={<Languages />} />
        <Route path="translation" element={<Translation />} />
        <Route path="translation/output" element={<Output />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="inventory/:id" element={<InventoryDetail />} />
        <Route path="compliance" element={<Compliance />} />
        <Route path="compliance/:code" element={<ManageMarket tab="overview" />} />
        <Route path="compliance/:code/regulatory" element={<ManageMarket tab="regulatory" />} />
        <Route path="compliance/:code/files" element={<ManageMarket tab="documents" />} />
        <Route path="compliance/:code/history" element={<ManageMarket tab="history" />} />
        <Route path="reports" element={<Reports />} />
        <Route path="moon" element={<Moon />} />
        <Route path="moon/preview" element={<Navigate to="/moon" replace />} />
        <Route path="moon/:id" element={<Wizard />} />
        <Route path="moon/:id/view" element={<CampaignView />} />
        <Route path="packaging" element={<Packaging />} />
        <Route path="settings" element={<Settings />} />
        <Route path="subscription" element={<Subscription />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
