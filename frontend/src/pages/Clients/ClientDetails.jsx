import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ClientDetails = () => {
  const { id } = useParams();
  const { user, apiFetch } = useContext(AuthContext);
  const navigate = useNavigate();

  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('cases'); // cases, payments, documents

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editMsg, setEditMsg] = useState('');

  const fetchClientDetails = async () => {
    try {
      const response = await apiFetch(`/clients/${id}`);
      if (response.ok) {
        const data = await response.json();
        setClient(data.client);
        setFullName(data.client.fullName);
        setEmail(data.client.email || '');
        setPhoneNumber(data.client.phoneNumber);
        setNationalId(data.client.nationalId || '');
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve client profile.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchClientDetails();
      setLoading(false);
    };
    loadData();
  }, [id]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setEditMsg('');
    try {
      const response = await apiFetch(`/clients/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          email,
          phoneNumber,
          nationalId
        })
      });
      const data = await response.json();
      if (response.ok) {
        setEditMsg('Profile successfully updated.');
        setShowEditModal(false);
        fetchClientDetails();
      } else {
        setEditMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setEditMsg('Failed to update client.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Opening client file...</p>
      </div>
    );
  }

  if (error || !client) {
    return (
      <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
        {error || 'Client profile not found.'}
      </div>
    );
  }

  // Calculate summary metrics
  const clientCases = client.cases || [];
  const clientDocs = client.documents || [];
  const totalBilled = clientCases.reduce((sum, c) => sum + parseFloat(c.financialRecord?.totalFees || 0), 0);
  const totalPaid = clientCases.reduce((sum, c) => sum + parseFloat(c.financialRecord?.paidAmount || 0), 0);
  const outstanding = totalBilled - totalPaid;

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto text-xs sm:text-sm">
      {/* Page Header */}
      <div className="flex justify-between items-end flex-wrap gap-md">
        <div className="space-y-xs">
          <div className="flex items-center gap-sm flex-wrap">
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-black uppercase">{client.fullName}</h2>
            <span className="bg-primary/20 text-primary border border-primary/50 text-[10px] px-sm py-xs uppercase font-bold tracking-widest rounded-sm">
              VIP Mandate
            </span>
          </div>
          <div className="flex items-center gap-base text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">mail</span>
            <span className="text-body-sm font-label-md">{client.email || 'No email registered'}</span>
          </div>
        </div>
        <div className="flex gap-sm">
          <Link 
            to="/clients" 
            className="px-6 py-2 border border-primary/30 text-primary font-bold rounded-lg hover:bg-primary/5 transition-all text-xs uppercase tracking-wider"
          >
            Client Directory
          </Link>
          {user.role !== 'lawyer' && (
            <button 
              onClick={() => setShowEditModal(true)}
              className="px-6 py-2 bg-primary text-on-primary-fixed font-bold rounded-lg hover:brightness-110 transition-all text-xs uppercase tracking-wider"
            >
              Update Details
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-gutter">
        {/* Left Column: Personal Stats */}
        <aside className="col-span-12 lg:col-span-3 space-y-gutter">
          <div className="glass-panel p-md space-y-md rounded">
            <div className="aspect-square w-full rounded overflow-hidden border border-primary/20 bg-primary/5 flex items-center justify-center text-primary font-bold text-4xl uppercase select-none">
              {client.fullName.charAt(0)}
            </div>
            <div className="space-y-sm">
              <div>
                <label className="text-[10px] uppercase text-on-surface-variant/60 font-bold tracking-widest block">National ID</label>
                <p className="text-on-surface font-mono tracking-wider font-bold">{client.nationalId || 'NID-PENDING'}</p>
              </div>
              <div>
                <label className="text-[10px] uppercase text-on-surface-variant/60 font-bold tracking-widest block">Phone Number</label>
                <p className="text-on-surface font-bold">{client.phoneNumber}</p>
              </div>
              <div>
                <label className="text-[10px] uppercase text-on-surface-variant/60 font-bold tracking-widest block">Registered Date</label>
                <p className="text-on-surface">{new Date(client.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="h-px bg-white/10"></div>
            <div className="space-y-sm">
              <h4 className="text-label-sm font-bold text-primary uppercase tracking-widest">Internal Classification</h4>
              <div className="text-[10px] text-on-surface-variant uppercase font-bold py-2 bg-white/5 px-2 rounded border border-white/5">
                Client-UID: AE-CRM-{client.id}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Area: Tabbed Content */}
        <div className="col-span-12 lg:col-span-9 space-y-gutter">
          {/* Tabs Navigation */}
          <div className="flex border-b border-white/10 gap-lg font-label-md text-label-md uppercase tracking-widest">
            <button 
              onClick={() => setActiveTab('cases')}
              className={`py-3 transition-all ${activeTab === 'cases' ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              Active Cases
            </button>
            <button 
              onClick={() => setActiveTab('payments')}
              className={`py-3 transition-all ${activeTab === 'payments' ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              Payment History
            </button>
            <button 
              onClick={() => setActiveTab('documents')}
              className={`py-3 transition-all ${activeTab === 'documents' ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'}`}
            >
              Documents
            </button>
          </div>

          {/* Tab 1: Active Cases */}
          {activeTab === 'cases' && (
            <div className="space-y-md">
              <div className="glass-panel overflow-hidden rounded">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white/5 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">
                    <tr>
                      <th className="px-md py-4">Matter Ref</th>
                      <th className="px-md py-4">Assigned Counsel</th>
                      <th className="px-md py-4 text-center">Status</th>
                      <th className="px-md py-4 text-right">Fee contracted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-xs">
                    {clientCases.map(c => (
                      <tr key={c.id} className="hover:bg-white/5 transition-all group">
                        <td className="px-md py-md border-l-2 border-l-primary">
                          <Link to={`/cases/${c.id}`} className="text-on-surface hover:text-primary font-bold block">{c.title}</Link>
                          <p className="text-[9px] text-on-surface-variant uppercase">{c.caseNumber} • {c.caseType}</p>
                        </td>
                        <td className="px-md py-md">
                          <span className="text-on-surface font-medium">{c.assignedLawyer?.name || 'Unassigned'}</span>
                        </td>
                        <td className="px-md py-md text-center">
                          <span className="bg-primary/10 text-primary border border-primary/20 text-[9px] px-2 py-0.5 uppercase font-bold rounded-sm">{c.status}</span>
                        </td>
                        <td className="px-md py-md text-right text-primary font-mono font-bold">
                          ${parseFloat(c.financialRecord?.totalFees || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                    {clientCases.length === 0 && (
                      <tr>
                        <td colSpan="4" className="px-md py-8 text-center text-outline uppercase text-xs">No case files registered under profile.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 2: Payment History */}
          {activeTab === 'payments' && (
            <div className="space-y-md">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
                <div className="glass-panel p-md rounded">
                  <label className="text-[10px] uppercase text-on-surface-variant font-bold tracking-widest block">Total Contracted</label>
                  <p className="text-2xl font-bold text-primary">${totalBilled.toLocaleString()}</p>
                </div>
                <div className="glass-panel p-md rounded">
                  <label className="text-[10px] uppercase text-on-surface-variant font-bold tracking-widest block">Outstanding Balance</label>
                  <p className="text-2xl font-bold text-on-surface">${outstanding.toLocaleString()}</p>
                </div>
                <div className="glass-panel p-md rounded">
                  <label className="text-[10px] uppercase text-on-surface-variant font-bold tracking-widest block">Cash Collected</label>
                  <p className="text-2xl font-bold text-emerald-400">${totalPaid.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="glass-panel overflow-hidden p-md rounded">
                <h4 className="text-label-md font-bold text-on-surface mb-md uppercase">Billing Ledger Overview</h4>
                <div className="space-y-sm text-xs">
                  {clientCases.map(c => (
                    c.financialRecord && (
                      <div key={c.id} className="flex justify-between items-center py-sm border-b border-white/5">
                        <div className="flex gap-md items-center">
                          <span className="material-symbols-outlined text-primary">payments</span>
                          <div>
                            <p className="font-bold">{c.title} Account</p>
                            <p className="text-[9px] text-on-surface-variant uppercase">Paid: ${parseFloat(c.financialRecord.paidAmount).toLocaleString()}</p>
                          </div>
                        </div>
                        <span className="text-primary font-mono font-bold">+${parseFloat(c.financialRecord.paidAmount).toLocaleString()}</span>
                      </div>
                    )
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Documents */}
          {activeTab === 'documents' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {clientDocs.map(doc => (
                <div key={doc.id} className="glass-panel p-md group cursor-pointer hover:bg-white/10 transition-all border-l-2 border-l-primary rounded">
                  <div className="flex justify-between items-start mb-md">
                    <span className="material-symbols-outlined text-primary text-2xl">description</span>
                  </div>
                  <h4 className="text-body-md font-bold text-on-surface line-clamp-1">{doc.fileName}</h4>
                  <p className="text-[9px] text-on-surface-variant mb-base uppercase">Type: {doc.fileType}</p>
                  <div className="bg-surface-variant/50 h-24 rounded border border-white/10 flex items-center justify-center text-xs">
                    <p className="text-[10px] text-outline uppercase font-bold">Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
              {clientDocs.length === 0 && (
                <div className="col-span-full text-center py-lg text-outline uppercase text-xs">No verified files registered in this CRM profile.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Details Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-background/85 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg p-6 rounded bg-surface-container-low border border-primary/20">
            <h3 className="font-headline-sm text-sm text-primary uppercase font-bold border-b border-white/15 pb-2 mb-4">Edit Client Registry Profile</h3>
            {editMsg && <div className="p-xs mb-md bg-white/5 border border-primary/20 text-primary text-xs rounded">{editMsg}</div>}
            <form onSubmit={handleUpdateProfile} className="space-y-sm text-xs">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Full Corporate Name *</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Phone Number *</label>
                <input 
                  type="text" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">National ID / Corp Registration</label>
                <input 
                  type="text" 
                  value={nationalId}
                  onChange={(e) => setNationalId(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                <button type="button" onClick={() => setShowEditModal(false)} className="bg-white/5 border border-white/10 text-on-surface font-label-md px-4 py-2 rounded">Cancel</button>
                <button type="submit" className="bg-primary text-on-primary-fixed font-label-md px-6 py-2 rounded">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDetails;
