import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: '\uD83D\uDCCA' },
  { to: '/loans', label: 'EMI & Loans', icon: '\uD83D\uDCB3' },
  { to: '/transactions', label: 'Transactions', icon: '\uD83D\uDCB8' },
  { to: '/credit-cards', label: 'Credit Cards', icon: '\uD83C\uDFE6' },
  { to: '/debit-cards', label: 'Debit Cards', icon: '\uD83D\uDCB3' },
  { to: '/banks', label: 'Bank Accounts', icon: '\uD83C\uDFDB\uFE0F' },
  { to: '/reports', label: 'Reports', icon: '\uD83D\uDCC4' },
  { to: '/settings', label: 'Settings', icon: '\u2699\uFE0F' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h2>Finance Tracker</h2>
      </div>
      <ul className="nav-menu">
        {links.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span>{link.icon}</span> {link.label}
            </NavLink>
          </li>
        ))}
        {user?.role === 'admin' && (
          <li>
            <NavLink
              to="/admin/users"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span>{'\uD83D\uDEE1\uFE0F'}</span> Admin
            </NavLink>
          </li>
        )}
      </ul>
      <div className="sidebar-footer">
        <div className="sidebar-user">{user?.name}</div>
        <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
