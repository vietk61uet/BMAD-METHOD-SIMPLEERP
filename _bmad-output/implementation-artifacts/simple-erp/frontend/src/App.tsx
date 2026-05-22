import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'

import MainLayout from './components/layout/MainLayout/MainLayout'
import RoleGuard from './components/common/RoleGuard'
import LoginPage from './pages/Login/LoginPage'
import DashboardPage from './pages/Dashboard/DashboardPage'
import EmployeeListPage from './pages/Employees/EmployeeListPage'
import EmployeeDetailPage from './pages/Employees/EmployeeDetailPage'
import EmployeeFormPage from './pages/Employees/EmployeeFormPage'
import ProductListPage from './pages/Products/ProductListPage'
import ProductDetailPage from './pages/Products/ProductDetailPage'
import ProductFormPage from './pages/Products/ProductFormPage'
import NotFoundPage from './pages/NotFound/NotFoundPage'

import { useAuthStore } from './stores/authStore'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="employees" element={<EmployeeListPage />} />
          <Route path="employees/new" element={
            <RoleGuard roles={['ADMIN', 'MANAGER']}>
              <EmployeeFormPage />
            </RoleGuard>
          } />
          <Route path="employees/:id" element={<EmployeeDetailPage />} />
          <Route path="employees/:id/edit" element={
            <RoleGuard roles={['ADMIN', 'MANAGER']}>
              <EmployeeFormPage />
            </RoleGuard>
          } />
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={
            <RoleGuard roles={['ADMIN', 'MANAGER']}>
              <ProductFormPage />
            </RoleGuard>
          } />
          <Route path="products/:id" element={<ProductDetailPage />} />
          <Route path="products/:id/edit" element={
            <RoleGuard roles={['ADMIN', 'MANAGER']}>
              <ProductFormPage />
            </RoleGuard>
          } />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Box>
  )
}

export default App
