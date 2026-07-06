import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">Tools Issue Management System</div>
      <div className="nav-links">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Mechanic Register</Link>
            <Link to="/admin-login">Admin Login</Link>
          </>
        )}
        {user && user.role === 'mechanic' && <Link to="/mechanic-dashboard">Dashboard</Link>}
        {user && user.role === 'admin' && <Link to="/admin-dashboard">Admin Dashboard</Link>}
        {user && <button onClick={handleLogout}>Logout</button>}
      </div>
    </nav>
  );
}
