import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './components/layout/RouteGuards';
import Sidebar from './components/layout/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Banks from './pages/Banks';
import Loans from './pages/Loans';
import CreditCards from './pages/CreditCards';
import DebitCards from './pages/DebitCards';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import AdminUsers from './pages/AdminUsers';
import NotFound from './pages/NotFound';

function AppLayout({ children }) {
  return (
    <div id="mainApp">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <div className="full-loader">Loading...</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/banks" element={<AppLayout><Banks /></AppLayout>} />
        <Route path="/loans" element={<AppLayout><Loans /></AppLayout>} />
        <Route path="/credit-cards" element={<AppLayout><CreditCards /></AppLayout>} />
        <Route path="/debit-cards" element={<AppLayout><DebitCards /></AppLayout>} />
        <Route path="/transactions" element={<AppLayout><Transactions /></AppLayout>} />
        <Route path="/reports" element={<AppLayout><Reports /></AppLayout>} />
        <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />

        <Route element={<AdminRoute />}>
          <Route path="/admin/users" element={<AppLayout><AdminUsers /></AppLayout>} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
