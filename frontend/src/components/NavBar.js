import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/NavBar.css';

const NavBar = ({ userRole, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h1>📚 Smart Library</h1>
        </div>
        
        <div className="navbar-menu">
          <a href="/" className="nav-link">Dashboard</a>
          {(userRole === 'admin' || userRole === 'librarian') && (
            <a href="/admin" className="nav-link">Admin Panel</a>
          )}
        </div>
        
        <div className="navbar-user">
          <span className="user-role">{userRole}</span>
          <button className="button-secondary" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;