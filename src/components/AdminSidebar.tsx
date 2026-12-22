import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiUsers,
  FiTarget,
  FiGift,
  FiDisc,
  FiTag,
  FiActivity,
  FiList,
  FiLogOut,
  FiImage,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/admin', icon: <FiHome className="w-5 h-5" />, label: 'Dashboard', end: true },
  { to: '/admin/customers', icon: <FiUsers className="w-5 h-5" />, label: 'Registered Customers' },
  { to: '/admin/gallery', icon: <FiImage className="w-5 h-5" />, label: 'Website Photos' },
  { to: '/admin/campaigns', icon: <FiTarget className="w-5 h-5" />, label: 'Campaigns' },
  { to: '/admin/offers', icon: <FiGift className="w-5 h-5" />, label: 'Offers' },
  { to: '/admin/wheels', icon: <FiDisc className="w-5 h-5" />, label: 'Wheels' },
  { to: '/admin/coupons', icon: <FiTag className="w-5 h-5" />, label: 'Coupons' },
  { to: '/admin/spins', icon: <FiList className="w-5 h-5" />, label: 'Spins' },
  { to: '/admin/analytics', icon: <FiActivity className="w-5 h-5" />, label: 'Analytics' },
];

const AdminSidebar: React.FC = () => {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <aside className="w-64 bg-navy-800 min-h-screen flex flex-col text-white">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-10 bg-white rounded-xl flex items-center justify-center p-1 overflow-hidden shrink-0">
            <img src="/images/tel-logo.jpg" alt="TEL Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-display font-bold text-sm leading-tight">THE EYE LAND OPTICALS</h1>
            <p className="text-white/50 text-xs">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-gold-500 text-white shadow-lg shadow-gold-500/20'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="px-4 py-2 mb-2">
          <p className="text-xs text-white/40">Logged in as</p>
          <p className="text-sm font-medium text-white/80 truncate">
            {admin?.name || admin?.email || 'Admin'}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-sm font-medium
                     text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
        >
          <FiLogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
