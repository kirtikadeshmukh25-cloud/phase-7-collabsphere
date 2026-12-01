import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="cs-glass sticky top-0 z-30 px-6 py-3 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2.5 text-[#fff7ed] font-bold text-xl tracking-tight group">
        <div className="cs-icon-badge">
          <Layers className="w-5 h-5" />
        </div>
        <span className="cs-text-gradient">CollabSphere</span>
        <span className="cs-badge cs-badge-orange">
          <Sparkles className="w-3 h-3" /> AI
        </span>
      </Link>

      {user && (
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-[#fff7ed]">{user.name}</p>
            <p className="text-xs text-[#9a8d82]">{user.email}</p>
          </div>
          <button onClick={handleLogout} className="cs-btn-danger cs-btn-sm flex items-center gap-1.5">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}