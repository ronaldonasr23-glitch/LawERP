import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const StaffManagement = () => {
  const { apiFetch, user } = useContext(AuthContext);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New staff form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('lawyer');
  const [formLoading, setFormLoading] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  const fetchStaff = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/staff');
      if (response.ok) {
        const data = await response.json();
        setStaff(data.staff);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to sync staff roster.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg('');
    if (!name || !email || !password || !role) {
      setFormMsg('Please provide all mandatory credentials.');
      return;
    }

    setFormLoading(true);
    try {
      const response = await apiFetch('/staff', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await response.json();
      if (response.ok) {
        setFormMsg('Staff registered successfully.');
        setName('');
        setEmail('');
        setPassword('');
        setRole('lawyer');
        fetchStaff();
      } else {
        setFormMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setFormMsg('Failed to create user account.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      const response = await apiFetch(`/staff/${id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: newRole })
      });
      if (response.ok) {
        fetchStaff();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to modify role.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to backend.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('WARNING: Removing a staff member is permanent and revokes all active sessions. Proceed?')) return;
    try {
      const response = await apiFetch(`/staff/${id}`, { method: 'DELETE' });
      if (response.ok) {
        fetchStaff();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to remove member.');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to backend.');
    }
  };

  return (
    <div className="space-y-md">
      {/* Title */}
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">Firm Team Management</h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">Supervise system credentials keys, assign operational roles and audits rosters</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        
        {/* Registration form */}
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base h-fit">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Register Staff Account</h3>
          
          {formMsg && (
            <div className="p-xs bg-white/5 border border-primary/30 text-primary text-[11px] uppercase rounded">
              {formMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-sm">
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Full Name *</label>
              <input 
                type="text"
                placeholder="Arthur Pendragon, Esq."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={formLoading}
                required
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Professional Email *</label>
              <input 
                type="email"
                placeholder="lawyer@aethelgard.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={formLoading}
                required
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Security Access Key *</label>
              <input 
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={formLoading}
                required
              />
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">System Authorization Role *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={formLoading}
                required
              >
                <option value="lawyer">Lawyer (Brief Counsel)</option>
                <option value="employee">Administrative Employee</option>
                <option value="admin">Super Administrator</option>
              </select>
            </div>

            <button 
              type="submit"
              disabled={formLoading}
              className="w-full bg-primary text-on-primary py-2.5 font-label-md text-[10px] uppercase tracking-wider font-bold btn-hover mt-md"
            >
              {formLoading ? 'Logging...' : 'Register Account'}
            </button>
          </form>
        </div>

        {/* Staff Table list */}
        <div className="lg:col-span-2 glass-panel p-md border border-primary/10 rounded flex flex-col gap-base min-h-[300px]">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Active Team Roster</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 font-label-md text-outline uppercase py-2">
                  <th className="py-2 text-[10px]">Staff Member Name</th>
                  <th className="py-2 text-[10px]">Email</th>
                  <th className="py-2 text-[10px]">Access Role</th>
                  <th className="py-2 text-right text-[10px]">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-body-sm text-on-surface-variant">
                {loading ? (
                  <tr>
                    <td colSpan="4" className="py-md text-center text-outline uppercase">Retrieving rosters...</td>
                  </tr>
                ) : staff.length > 0 ? (
                  staff.map(member => (
                    <tr key={member.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2.5 font-bold text-on-surface flex items-center gap-xs">
                        <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-[10px] font-bold uppercase">
                          {member.name.charAt(0)}
                        </div>
                        <span>{member.name} {member.id === user.id && '(You)'}</span>
                      </td>
                      <td className="py-2.5">{member.email}</td>
                      <td className="py-2.5">
                        {member.id === user.id ? (
                          <span className="capitalize font-bold text-primary">{member.role}</span>
                        ) : (
                          <select 
                            value={member.role}
                            onChange={(e) => handleRoleChange(member.id, e.target.value)}
                            className="bg-surface-container border border-white/5 p-1 text-[10px] uppercase text-primary font-bold rounded focus:outline-none"
                          >
                            <option value="lawyer">Lawyer</option>
                            <option value="employee">Employee</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </td>
                      <td className="py-2.5 text-right">
                        {member.id !== user.id && (
                          <button 
                            onClick={() => handleDelete(member.id)}
                            className="text-error hover:text-red-400 font-bold uppercase tracking-widest text-[10px]"
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-lg text-center text-outline uppercase">No team members registered.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StaffManagement;
