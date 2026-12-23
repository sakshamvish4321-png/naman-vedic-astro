import React from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { LanguageGate } from './components/LanguageGate';
import { AdminLoginModal } from './components/AdminLoginModal';
import { HomePage } from './pages/HomePage';
import { TalkPage } from './pages/TalkPage';
import { ProductDetailPage, ShopPage } from './pages/ShopPage';
import { YagyaDetailPage, YagyaPage } from './pages/YagyaPage';
import { PanchangPage } from './pages/PanchangPage';
import { HoroscopePage } from './pages/HoroscopePage';
import { KundaliPage } from './pages/KundaliPage';
import { MatchingPage } from './pages/MatchingPage';
import { BrihatKundaliPage } from './pages/BrihatKundaliPage';
import { RemediesPage } from './pages/RemediesPage';
import { NumerologyPage } from './pages/NumerologyPage';
import { VastuPage } from './pages/VastuPage';
import { DisclaimerPage, NotFoundPage, PrivacyPage } from './pages/StaticPages';
import { AdminPage } from './pages/AdminPage';

const AppRoutes: React.FC = () => {
  const { hasChosenLang } = useApp();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  if (!hasChosenLang && !isAdminRoute) {
    return (
      <>
        <LanguageGate />
        <AdminLoginModal />
      </>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/talk" element={<TalkPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/:slug" element={<ProductDetailPage />} />
        <Route path="/yagya" element={<YagyaPage />} />
        <Route path="/yagya/:slug" element={<YagyaDetailPage />} />
        <Route path="/panchang" element={<PanchangPage />} />
        <Route path="/horoscope" element={<HoroscopePage />} />
        <Route path="/kundali" element={<KundaliPage />} />
        <Route path="/matching" element={<MatchingPage />} />
        <Route path="/brihat-kundali" element={<BrihatKundaliPage />} />
        <Route path="/remedies" element={<RemediesPage />} />
        <Route path="/numerology" element={<NumerologyPage />} />
        <Route path="/vastu" element={<VastuPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/disclaimer" element={<DisclaimerPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
