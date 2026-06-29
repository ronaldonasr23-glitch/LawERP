import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setLoading(true);
    setMsg({ type: '', text: '' });

    try {
      const payload = { name, email };
      if (password) payload.password = password;

      await updateProfile(payload);
      setMsg({ type: 'success', text: 'Profile configuration updated successfully.' });
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      setMsg({ type: 'error', text: error.message || 'Failed to update configurations.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-md">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline-md text-xl text-primary uppercase font-black">Security & Profile Settings</h2>
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Configure your user credentials and preference parameters</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        {/* Profile Card Summary */}
        <div className="glass-panel p-md flex flex-col items-center text-center justify-center gap-md border border-primary/10 rounded">
          <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center text-primary text-4xl font-black uppercase">
            {user?.name.charAt(0)}
          </div>
          <div>
            <h3 className="font-headline-md text-lg text-on-surface">{user?.name}</h3>
            <p className="text-xs text-primary uppercase tracking-widest font-bold mt-1">{user?.role}</p>
            <p className="text-xs text-outline mt-2">{user?.email}</p>
          </div>
          <div className="w-full h-[1px] bg-white/10"></div>
          <div className="flex flex-col gap-sm w-full text-left px-sm text-xs text-on-surface-variant">
            <div className="flex justify-between">
              <span className="uppercase text-[10px]">Access Level</span>
              <span className="font-bold uppercase text-primary">{user?.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="uppercase text-[10px]">Encryption State</span>
              <span className="text-emerald-500 font-bold uppercase">AES-256 Enabled</span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2 glass-panel p-md border border-primary/10 rounded">
          {msg.text && (
            <div className={`p-sm mb-md text-xs rounded border ${
              msg.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                : 'bg-error-container/20 border-error text-error'
            }`}>
              {msg.text}
            </div>
          )}

          <form onSubmit={handleUpdate} className="space-y-md">
            <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Roster Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Full Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Professional Email</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                  required
                />
              </div>
            </div>

            <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2 pt-md">Security Keys</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">New Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Confirm New Password</label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                  className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-md">
              <button 
                type="submit" 
                disabled={loading}
                className="bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest px-lg py-3 btn-hover font-bold"
              >
                {loading ? 'Updating...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
