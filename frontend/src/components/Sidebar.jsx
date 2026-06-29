import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const links = [
    { to: "/", label: "Dashboard", icon: "dashboard", roles: ["admin", "lawyer", "employee"] },
    { to: "/clients", label: "Clients", icon: "group", roles: ["admin", "employee", "lawyer"] },
    { to: "/cases", label: "Cases", icon: "folder_special", roles: ["admin", "employee", "lawyer"] },
    { to: "/calendar", label: "Hearings", icon: "event_note", roles: ["admin", "employee", "lawyer"] },
    { to: "/financials", label: "Finance", icon: "account_balance_wallet", roles: ["admin"] },
    { to: "/expenses", label: "Expenses", icon: "receipt_long", roles: ["admin", "employee", "lawyer"] },
    { to: "/vault", label: "Documents", icon: "description", roles: ["admin", "employee", "lawyer"] },
    { to: "/staff", label: "Staff Roster", icon: "shield_person", roles: ["admin"] },
    { to: "/settings", label: "System settings", icon: "settings", roles: ["admin"] },
    { to: "/profile", label: "My Settings", icon: "person", roles: ["admin", "employee", "lawyer"] }
  ];

  const allowedLinks = links.filter(link => link.roles.includes(user.role));

  return (
    <>
      {/* Mobile Menu Toggle Button Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 md:hidden backdrop-blur-sm"
          onClick={toggleSidebar}
        />
      )}

      {/* SideNavBar */}
      <aside className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 border-r border-primary/20 bg-surface/10 backdrop-blur-[20px] shadow-[0_0_20px_rgba(212,175,55,0.05)] transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Brand */}
        <div className="p-8">
          <div className="font-headline-md text-headline-md text-primary font-bold tracking-tight">Aethelgard</div>
          <div className="font-label-md text-label-md text-on-surface-variant opacity-60">Legal Excellence</div>
        </div>

        {/* Links */}
        <nav className="flex-1 px-4 space-y-2 mt-4 custom-scrollbar overflow-y-auto">
          {allowedLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => {
                if (window.innerWidth < 768) toggleSidebar();
              }}
              className={({ isActive }) => `flex items-center gap-3 px-4 py-3 font-label-md text-label-md text-on-surface-variant font-medium hover:text-on-surface hover:bg-white/5 active:scale-95 transition-all duration-300 rounded ${
                isActive ? 'sidebar-active text-primary bg-primary/10 border-l-2 border-primary font-bold' : ''
              }`}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Action Panel Footer */}
        <div className="p-6 mt-auto border-t border-white/5 space-y-4">
          {user.role !== 'lawyer' && (
            <button 
              onClick={() => navigate('/cases/new')}
              className="w-full py-3 bg-primary text-on-primary font-label-md text-label-md font-bold uppercase tracking-widest rounded-sm hover:brightness-110 active:scale-95 transition-all shadow-[0_0_15px_rgba(242,202,80,0.3)]"
            >
              New Matter
            </button>
          )}

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-error font-medium hover:bg-error-container/10 transition-all text-label-md font-label-md rounded"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span>Secure Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
