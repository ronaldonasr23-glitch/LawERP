import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Mouse movement light leak interaction
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (user) {
      navigate('/');
    }

    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX - window.innerWidth / 2) * 0.02,
        y: (e.clientY - window.innerHeight / 2) * 0.02
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError('Please input email and password.');
      return;
    }

    setLocalLoading(true);
    setLocalError('');

    try {
      await login(email, password);
      // AuthContext will update, triggering redirect inside useEffect
    } catch (err) {
      setLocalError(err.message || 'Verification failed. Denied access.');
      setLocalLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-margin-mobile md:p-0 relative bg-background overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 geometric-bg z-0"></div>
      
      {/* Dynamic Light leaks */}
      <div 
        className="light-leak top-[-10%] left-[-10%] animate-pulse" 
        style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
      ></div>
      <div 
        className="light-leak bottom-[-10%] right-[-10%] animate-pulse" 
        style={{ 
          animationDelay: '2s',
          transform: `translate(${mousePos.x * 1.5}px, ${mousePos.y * 1.5}px)` 
        }}
      ></div>

      {/* Login Container */}
      <main className="relative z-10 w-full max-w-[480px]">
        <div className="glass-panel p-lg md:p-xl flex flex-col gap-lg rounded-lg border border-primary/20 bg-surface-container-low/40">
          
          {/* Brand Identity */}
          <header className="flex flex-col items-center text-center gap-base">
            <div className="w-16 h-16 flex items-center justify-center border border-primary/30 bg-primary/5 mb-base">
              <span className="material-symbols-outlined text-primary text-[40px]" style={{ fontVariationSettings: "'FILL' 1" }}>balance</span>
            </div>
            <h1 className="font-headline-md text-2xl text-primary tracking-tight font-black uppercase">
              Aethelgard Legal
            </h1>
            <p className="font-label-md text-xs text-on-surface-variant uppercase tracking-[0.2em]">
              Secure Enterprise Access
            </p>
          </header>

          {/* Error Alert Card */}
          {localError && (
            <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded-sm flex items-center gap-sm animate-shake">
              <span className="material-symbols-outlined text-[18px]">error</span>
              <span>{localError}</span>
            </div>
          )}

          {/* Login Form */}
          <form className="flex flex-col gap-md" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider pl-xs">Professional Email</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-base top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors text-[20px]">mail</span>
                <input 
                  className="w-full bg-surface-container-low/60 border-b border-outline-variant py-4 pl-12 pr-base font-body-md text-on-surface placeholder:text-surface-variant transition-all duration-300 focus:outline-none" 
                  placeholder="email@aethelgard.com" 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={localLoading}
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider pl-xs">Security Key</label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-base top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors text-[20px]">lock</span>
                <input 
                  className="w-full bg-surface-container-low/60 border-b border-outline-variant py-4 pl-12 pr-base font-body-md text-on-surface placeholder:text-surface-variant transition-all duration-300 focus:outline-none" 
                  placeholder="••••••••••••" 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={localLoading}
                  required
                />
              </div>
            </div>

            {/* Utilities */}
            <div className="flex justify-between items-center px-xs mt-xs">
              <label className="flex items-center gap-base cursor-pointer group">
                <div className="relative">
                  <input className="peer hidden" type="checkbox" defaultChecked />
                  <div className="w-4 h-4 border border-outline group-hover:border-primary peer-checked:bg-primary transition-all flex items-center justify-center rounded-sm">
                    <span className="material-symbols-outlined text-[12px] text-on-primary hidden peer-checked:block font-bold">check</span>
                  </div>
                </div>
                <span className="font-label-md text-[11px] text-on-surface-variant group-hover:text-on-surface transition-colors uppercase tracking-wider">Remember Station</span>
              </label>
              <button 
                type="button"
                onClick={() => alert('Please contact the firm Systems Administrator to recover your security keys.')}
                className="font-label-md text-[11px] text-primary hover:text-primary-fixed transition-colors underline underline-offset-4 decoration-primary/30 uppercase tracking-wider"
              >
                Forgot key?
              </button>
            </div>

            {/* CTA */}
            <button 
              className={`btn-hover mt-base w-full py-4 font-label-md text-xs uppercase tracking-[0.15em] font-extrabold flex items-center justify-center gap-base transition-all duration-300 group ${
                localLoading ? 'bg-primary/50 text-on-primary/65 cursor-not-allowed' : 'bg-primary text-on-primary'
              }`}
              type="submit"
              disabled={localLoading}
            >
              {localLoading ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                  Validating Credentials...
                </>
              ) : (
                <>
                  Secure Login
                  <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Message */}
          <footer className="flex flex-col gap-md">
            <div className="flex items-center gap-base">
              <div className="h-[0.5px] flex-1 bg-white/10"></div>
              <span className="font-label-sm text-[10px] text-surface-variant uppercase tracking-widest">Encrypted Session</span>
              <div className="h-[0.5px] flex-1 bg-white/10"></div>
            </div>
            <div className="flex justify-center gap-lg">
              <div className="flex items-center gap-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                <span className="font-label-sm text-[11px]">ISO 27001</span>
              </div>
              <div className="flex items-center gap-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>gpp_good</span>
                <span className="font-label-sm text-[11px]">AES-256</span>
              </div>
            </div>
          </footer>
        </div>

        {/* System Status Bar */}
        <div className="mt-md flex justify-center items-center gap-md">
          <div className="flex items-center gap-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="font-label-sm text-[10px] text-outline uppercase tracking-tighter">System: Online</span>
          </div>
          <div className="w-[1px] h-3 bg-outline/20"></div>
          <div className="font-label-sm text-[10px] text-outline uppercase tracking-tighter">Node: LUX-04</div>
        </div>
      </main>

      {/* Decorative Image Panel (Desktop Only) */}
      <aside className="hidden xl:block fixed right-0 top-0 h-screen w-1/3 z-0">
        <div className="h-full w-full relative overflow-hidden border-l border-primary/20">
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-surface-dim z-10"></div>
          <div className="absolute inset-0 bg-primary/5 mix-blend-overlay z-10"></div>
          <div 
            className="w-full h-full bg-cover bg-center grayscale-[0.5] contrast-125 opacity-30" 
            style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuC4-rFYXIM7ovU7Byhgtpt7WwpJegKPMBrTS8twBfNJK4MSKsllExb25nS3QK5vkoyvId8c3tCQeJCXfsq2aadKj5UNUMWGZMXt6vORiJsTYNjit9HdTmsD0RH9zgwfS7uMcUQM8GskRzNK-T1x6nmMTRzozV-HaL0MsYIaWaihpztpZK6FnRtqVyWUXydC38Sm3sLY2OzRgOxjlCF7WdGYQBQ8xtQ-olKkCHExDI5kNB99yRNDtVBzellHnbl1kz2Qgt0nZRdOG_k')` }}
          ></div>
        </div>
      </aside>
    </div>
  );
};

export default Login;
