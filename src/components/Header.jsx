import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [masterOpen, setMasterOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMasterOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;
  const isMasterActive = ['/master/customer', '/master/model', '/master/item'].includes(location.pathname);

  const navBtn = (active) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-white text-indigo-700 shadow-sm'
        : 'text-indigo-100 hover:bg-indigo-500 hover:text-white'
    }`;

  return (
    <header className="bg-gradient-to-r from-indigo-600 to-indigo-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
        
            <span className="text-white font-bold text-xl hidden sm:block">GLIAL INTEGRATED SERVICES</span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-2">
            {/* Master Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setMasterOpen(!masterOpen)}
                className={navBtn(isMasterActive)}
              >
                Master
                <svg className={`inline-block w-4 h-4 ml-1 transition-transform ${masterOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {masterOpen && (
                <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-xl border border-slate-200 py-1 min-w-[180px] animate-in fade-in slide-in-from-top-2">
                  <Link to="/master/customer" onClick={() => setMasterOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    Customer Master
                  </Link>
                  <Link to="/master/model" onClick={() => setMasterOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    Model Master
                  </Link>
                  <Link to="/master/item" onClick={() => setMasterOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                    Item Master
                  </Link>
                </div>
              )}
            </div>

            <Link to="/transactions" className={navBtn(isActive('/transactions'))}>
              Transactions
            </Link>
            <Link to="/reports" className={navBtn(isActive('/reports'))}>
              Reports
            </Link>
          </nav>

          {/* User Info */}
          <div className="flex items-center gap-3">
            <span className="text-indigo-200 text-sm hidden sm:block">
              {user?.username}
              <span className="ml-1 px-2 py-0.5 bg-indigo-500/50 rounded-full text-xs uppercase tracking-wider">
                {user?.role}
              </span>
            </span>
            <button onClick={handleLogout}
              className="px-3 py-1.5 bg-indigo-500/30 hover:bg-red-500/80 text-white text-sm rounded-lg transition-all duration-200">
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
