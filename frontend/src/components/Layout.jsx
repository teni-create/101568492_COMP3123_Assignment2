import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/employees" aria-label="TeamDesk home"><span className="brand-mark">T</span><span>team<span className="brand-light">desk</span></span></Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/employees" end>Employees</NavLink>
          <NavLink to="/employees/add">Add employee</NavLink>
        </nav>
        <div className="user-menu"><span className="avatar avatar-small">{(user?.username || 'U').slice(0, 1).toUpperCase()}</span><span className="user-name">{user?.username || 'Account'}</span><button className="button button-quiet button-small" onClick={() => { logout(); navigate('/login', { replace: true }); }}>Log out</button></div>
      </header>
      <main className="page-wrap">{children}</main>
    </div>
  );
}
