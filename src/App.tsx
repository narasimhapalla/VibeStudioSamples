import { HashRouter, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PageTransition } from './components/PageTransition'
import { LoginPage } from './pages/LoginPage'
import { HomePage } from './pages/HomePage'
import { UserInfoPage } from './pages/UserInfoPage'
import { ProductsScreen } from './pages/ProductsScreen'
import { UsersScreen } from './pages/UsersScreen'
import { UserDetailScreen } from './pages/UserDetailScreen'
import { CartsScreen } from './pages/CartsScreen'
import { CartDetailsScreen } from './pages/CartDetailsScreen'

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <PageTransition>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-info"
            element={
              <ProtectedRoute>
                <UserInfoPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <ProductsScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <UsersScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-detail"
            element={
              <ProtectedRoute>
                <UserDetailScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/carts"
            element={
              <ProtectedRoute>
                <CartsScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart-details"
            element={
              <ProtectedRoute>
                <CartDetailsScreen />
              </ProtectedRoute>
            }
          />
        </PageTransition>
      </HashRouter>
    </AuthProvider>
  )
}

export default App
