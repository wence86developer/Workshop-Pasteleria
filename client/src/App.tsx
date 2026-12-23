/**
 * Root App Component
 *
 * Wraps the application with CartProvider, LikesProvider, ReviewsProvider, AuthProvider,
 * and configures client-side routing for both the Public Storefront and Admin Panel (/admin).
 */
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import { LikesProvider } from "./context/LikesContext";
import { ReviewsProvider } from "./context/ReviewsContext";
import { AuthProvider } from "./context/AuthContext";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import { CartPanel } from "./components/shop/CartPanel";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import { NewsPage } from "./pages/NewsPage";
import { ArticleDetailPage } from "./pages/ArticleDetailPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { AdminLayout } from "./components/admin/AdminLayout";
import { DashboardPage } from "./pages/admin/DashboardPage";
import { CatalogPage } from "./pages/admin/CatalogPage";
import { OrdersPage } from "./pages/admin/OrdersPage";
import { AnalyticsPage } from "./pages/admin/AnalyticsPage";
import { ArticlesPage } from "./pages/admin/ArticlesPage";
import { ArticleEditorPage } from "./pages/admin/ArticleEditorPage";
import { MediaLibraryPage } from "./pages/admin/MediaLibraryPage";
import { GalleryPage } from "./pages/admin/GalleryPage";
import { ContentPromotionsPage } from "./pages/admin/ContentPromotionsPage";
import { ContactsPage } from "./pages/admin/ContactsPage";
import { UsersPage } from "./pages/admin/UsersPage";
import { SettingsPage } from "./pages/admin/SettingsPage";
import { DatabaseViewPage } from "./pages/admin/DatabaseViewPage";

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route
            path="orders"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "order_manager"]}>
                <OrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="catalog"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <CatalogPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "order_manager"]}>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="articles"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "author"]}>
                <ArticlesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="articles/:id"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "author"]}>
                <ArticleEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="content"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor"]}>
                <ContentPromotionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="media"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "author"]}>
                <MediaLibraryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="gallery"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <GalleryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="contacts"
            element={
              <ProtectedRoute allowedRoles={["admin", "editor", "order_manager"]}>
                <ContactsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "editor", "author", "order_manager"]}
              >
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="database"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <DatabaseViewPage />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-pastel-pink">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/novedades" element={<NewsPage />} />
          <Route path="/novedades/:slug" element={<ArticleDetailPage />} />
        </Routes>
      </div>
      <Footer />
      <CartPanel />
      <ScrollToTop />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <SiteSettingsProvider>
        <CartProvider>
          <LikesProvider>
            <ReviewsProvider>
              <Router>
                <AppRoutes />
              </Router>
            </ReviewsProvider>
          </LikesProvider>
        </CartProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  );
}

export default App;
