import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ClientList = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch(`/clients?search=${search}&page=1&limit=50`);
      if (response.ok) {
        const data = await response.json();
        setClients(data.clients);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve client catalog.');
      }
    } catch (err) {
      console.error(err);
      setError('Database connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClients();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="space-y-12 max-w-[1400px] mx-auto">
      
      {/* Page Header & Stats */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="font-headline-xl text-headline-xl text-on-surface">Client Directory</h1>
          <p className="text-on-surface-variant font-body-md text-body-md mt-2">Manage your private portfolio of high-value legal mandates.</p>
        </div>
        <div className="hidden sm:flex gap-4">
          <div className="glass-panel px-6 py-4 rounded text-center">
            <div className="text-label-sm font-label-sm uppercase tracking-tighter opacity-60">Total Mandates</div>
            <div className="text-headline-md font-headline-md text-primary">{clients.length}</div>
          </div>
          <div className="glass-panel px-6 py-4 rounded text-center">
            <div className="text-label-sm font-label-sm uppercase tracking-tighter opacity-60">ISO Vaults</div>
            <div className="text-headline-md font-headline-md text-primary">AES</div>
          </div>
        </div>
      </div>

      {/* Filters & Search Section */}
      <div className="glass-panel p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex gap-4">
          <button className="px-4 py-2 bg-primary/10 text-primary border border-primary/30 font-label-md text-label-md">All Clients</button>
          <button className="px-4 py-2 hover:bg-white/5 text-on-surface-variant font-label-md text-label-md transition-colors" onClick={() => alert('Feature coming soon.')}>Corporate</button>
          <button className="px-4 py-2 hover:bg-white/5 text-on-surface-variant font-label-md text-label-md transition-colors" onClick={() => alert('Feature coming soon.')}>Private Wealth</button>
        </div>
        <div className="relative w-80 group">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors">search</span>
          <input 
            className="w-full bg-surface-container-low border-b border-outline/30 focus:border-primary focus:ring-0 text-body-sm font-body-sm py-2.5 pl-12 text-on-surface focus:outline-none placeholder-on-surface-variant/50" 
            placeholder="Search by name, ID or phone..." 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {error}
        </div>
      )}

      {/* Client Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter">
        
        {/* Add New Card (Admin/Employee only) */}
        {user.role !== 'lawyer' && (
          <div 
            onClick={() => navigate('/clients/new')}
            className="glass-panel p-6 flex flex-col items-center justify-center border-dashed border-2 border-primary/20 hover:border-primary/50 group cursor-pointer min-h-[250px] transition-all rounded"
          >
            <div className="w-12 h-12 rounded-full border border-primary/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-primary text-3xl">add</span>
            </div>
            <p className="font-label-md text-label-md text-primary font-bold uppercase tracking-wider">Onboard Client</p>
            <p className="text-on-surface-variant text-body-sm font-body-sm text-center mt-2 px-4 opacity-60">Add a new legal entity or individual to the Aethelgard registry.</p>
          </div>
        )}

        {/* Dynamic Client Cards */}
        {loading ? (
          <div className="col-span-full text-center py-lg text-outline uppercase text-xs">Retrieving client directory...</div>
        ) : clients.length > 0 ? (
          clients.map(client => (
            <div 
              key={client.id} 
              onClick={() => navigate(`/clients/${client.id}`)}
              className="glass-panel p-6 flex flex-col group cursor-pointer relative overflow-hidden rounded min-h-[250px] justify-between"
            >
              <div>
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-12 h-12 rounded border border-white/10 flex-shrink-0 flex items-center justify-center bg-primary/10 text-primary font-bold uppercase text-lg select-none">
                    {client.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-headline-md text-[16px] text-on-surface group-hover:text-primary transition-colors font-bold line-clamp-1">{client.fullName}</h3>
                    <p className="text-label-sm font-label-sm text-on-surface-variant">ID: {client.nationalId || 'NID-PENDING'}</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-on-surface-variant">Phone</span>
                    <span className="text-on-surface font-medium">{client.phoneNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-on-surface-variant">Email</span>
                    <span className="text-on-surface font-medium truncate max-w-[120px]" title={client.email}>{client.email || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/clients/${client.id}`);
                  }}
                  className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-label-md font-label-md transition-all text-xs uppercase tracking-wider font-bold"
                >
                  View Details
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-lg text-outline uppercase text-xs">No client profiles found matching search query.</div>
        )}
      </div>

      {/* Compliance & Activity Summary (Bottom bento section) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-headline-md text-headline-md text-on-surface uppercase">Activity Log</h2>
          <div className="glass-panel overflow-hidden rounded">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-label-md font-label-md uppercase tracking-widest text-on-surface-variant">
                <tr className="text-[10px]">
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Action Log</th>
                  <th className="px-6 py-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-on-surface-variant">
                {clients.slice(0, 3).map((c, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-1 h-8 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
                      <span className="font-bold text-on-surface">{c.fullName}</span>
                    </td>
                    <td className="px-6 py-4">Onboarded CRM Profile</td>
                    <td className="px-6 py-4 text-right">{new Date(c.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Circular Verified Gauge */}
        <div className="space-y-6">
          <h2 className="font-headline-md text-headline-md text-on-surface uppercase">Security verified</h2>
          <div className="glass-panel p-8 flex flex-col items-center justify-center aspect-square relative rounded">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" fill="transparent" r="70" stroke="rgba(255,255,255,0.05)" strokeWidth="8"></circle>
                <circle cx="80" cy="80" fill="transparent" r="70" stroke="#f2ca50" strokeDasharray="440" strokeDashoffset="110" strokeWidth="8"></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-primary">100%</span>
                <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">Verified</span>
              </div>
            </div>
            <div className="mt-6 text-center text-xs">
              <p className="text-on-surface-variant">All legal portfolios secure and verified by ISO 27001 protocol.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ClientList;
