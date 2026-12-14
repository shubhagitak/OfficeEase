import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/common/ToastContainer';
import { ProtectedRoute, PublicOnlyRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EmployeeDashboard } from './pages/employee/EmployeeDashboard';
import { MyRequestsPage } from './pages/employee/MyRequestsPage';
import { CatalogPage } from './pages/employee/CatalogPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageRequestsPage } from './pages/admin/ManageRequestsPage';
import { ManageSuppliesPage } from './pages/admin/ManageSuppliesPage';
import { EmployeesPage } from './pages/admin/EmployeesPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ToastContainer />
          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Employee Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<EmployeeDashboard />} />
                <Route path="requests" element={<MyRequestsPage />} />
                <Route path="catalog" element={<CatalogPage />} />
              </Route>
            </Route>

            {/* Administrator Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="requests" element={<ManageRequestsPage />} />
                <Route path="supplies" element={<ManageSuppliesPage />} />
                <Route path="employees" element={<EmployeesPage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
