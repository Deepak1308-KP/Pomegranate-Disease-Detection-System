import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import './Navbar.css';

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-logo">🌱</span>
          <span className="brand-text">PomegranateAI</span>
        </Link>

        <button 
          className={`navbar-toggle ${isMenuOpen ? 'active' : ''}`}
          onClick={toggleMenu}
          aria-label="Toggle navigation"
        >
          <span className="toggle-bar"></span>
          <span className="toggle-bar"></span>
          <span className="toggle-bar"></span>
        </button>

        <ul className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <li className="navbar-item">
            <Link 
              to="/" 
              className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <span>🏠</span>
              Home
            </Link>
          </li>
          <li className="navbar-item">
            <Link 
              to="/disease-detect" 
              className={`navbar-link ${location.pathname === '/disease-detect' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <span>🔍</span>
              Disease Detection
            </Link>
          </li>
          <li className="navbar-item">
            <Link 
              to="/advisory" 
              className={`navbar-link ${location.pathname === '/advisory' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <span>💡</span>
              Expert Advisory
            </Link>
          </li>
          {isAuthenticated && (
            <>
              <li className="navbar-item">
                <Link 
                  to="/history" 
                  className={`navbar-link ${location.pathname === '/history' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>📸</span>
                  History
                </Link>
              </li>
              {user?.role === 'admin' && (
                <li className="navbar-item">
                  <Link 
                    to="/admin" 
                    className={`navbar-link ${location.pathname === '/admin' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <span>👨‍💼</span>
                    Admin
                  </Link>
                </li>
              )}
              <li className="navbar-item">
                <Link 
                  to="/profile" 
                  className={`navbar-link ${location.pathname === '/profile' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>👤</span>
                  {user?.name || 'Profile'}
                </Link>
              </li>
              <li className="navbar-item">
                <button 
                  className="navbar-link logout-btn"
                  onClick={() => {
                    logout();
                    closeMenu();
                    navigate('/login');
                  }}
                >
                  <span>🚪</span>
                  Logout
                </button>
              </li>
            </>
          )}
          {!isAuthenticated && (
            <>
              <li className="navbar-item">
                <Link 
                  to="/login" 
                  className={`navbar-link ${location.pathname === '/login' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>🔐</span>
                  Login
                </Link>
              </li>
              <li className="navbar-item">
                <Link 
                  to="/register" 
                  className={`navbar-link ${location.pathname === '/register' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <span>📝</span>
                  Register
                </Link>
              </li>
            </>
          )}
          <li className="navbar-item">
            <ThemeToggle />
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;