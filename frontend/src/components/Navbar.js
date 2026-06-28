import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ✅ Task<span>Pro</span>
      </Link>

      <div className="navbar-actions">
        {location.pathname !== '/add-task' && (
          <Link to="/add-task" className="btn btn-primary btn-sm">+ Add Task</Link>
        )}
        <button
          className="theme-toggle"
          onClick={toggleDarkMode}
          title={darkMode ? 'Light Mode' : 'Dark Mode'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
        <div className="navbar-user">
          <div className="avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <span style={{ display: 'none' }}>{user?.name}</span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
