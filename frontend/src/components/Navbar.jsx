import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ toggleSidebar }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (!user) return null;

  const getRoleTitle = (role) => {
    if (role === 'admin') return 'Super Partner';
    if (role === 'lawyer') return 'Senior Litigator';
    return 'Administrative Associate';
  };

  return (
    <header className="flex justify-between items-center w-full px-margin-desktop h-20 sticky top-0 z-40 bg-surface/5 backdrop-blur-[40px] border-b border-primary/20">
      {/* Brand logo & Search trigger */}
      <div className="flex items-center gap-8">
        <button 
          onClick={toggleSidebar}
          className="p-1 text-on-surface-variant hover:text-primary transition-colors md:hidden"
        >
          <span className="material-symbols-outlined text-[28px]">menu</span>
        </button>
        <span 
          onClick={() => navigate('/')} 
          className="font-headline-md text-headline-md text-primary font-black cursor-pointer uppercase select-none hidden sm:block"
        >
          Aethelgard Legal
        </span>
        <div className="hidden lg:flex items-center bg-white/5 border border-white/10 px-4 py-2 rounded-lg focus-within:ring-1 focus-within:ring-primary/50 transition-all">
          <span className="material-symbols-outlined text-on-surface-variant mr-3">search</span>
          <input 
            className="bg-transparent border-none focus:ring-0 text-label-md font-label-md w-64 text-on-surface placeholder:text-on-surface-variant focus:outline-none" 
            placeholder="Search files, cases, or clients..." 
            type="text"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                navigate(`/cases?search=${e.target.value}`);
              }
            }}
          />
        </div>
      </div>

      {/* Right control utilities */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-on-surface-variant">
          <button 
            onClick={() => navigate('/calendar')}
            className="hover:text-primary transition-colors p-2"
          >
            <span className="material-symbols-outlined">calendar_today</span>
          </button>
          
          {/* Security alerts triggers */}
          <div className="flex items-center gap-sm border-l border-white/10 pl-4">
            <div className="flex items-center gap-xs text-[10px] uppercase font-bold tracking-wider text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
              <span>ISO 27001</span>
            </div>
            <div className="flex items-center gap-xs text-[10px] uppercase font-bold tracking-wider text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>gpp_good</span>
              <span>AES-256</span>
            </div>
          </div>
        </div>
        
        <div className="h-8 w-[1px] bg-white/10"></div>
        
        {/* Profile */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="font-label-md text-label-md text-on-surface font-bold">{user.name}</p>
            <p className="text-[10px] uppercase tracking-widest text-primary font-bold">{getRoleTitle(user.role)}</p>
          </div>
          <div 
            onClick={() => navigate('/profile')} 
            className="w-10 h-10 rounded-full border-2 border-primary/30 p-[2px] cursor-pointer flex items-center justify-center bg-primary/10 text-primary font-bold uppercase select-none"
          >
            {user.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
