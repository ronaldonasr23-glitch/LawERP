import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States
  const [cases, setCases] = useState([]);
  const [hearings, setHearings] = useState([]);
  const [financials, setFinancials] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [clients, setClients] = useState([]);
  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        if (user.role === 'admin') {
          const [finRes, caseRes, hearRes, expRes, docRes] = await Promise.all([
            apiFetch('/financials'),
            apiFetch('/cases'),
            apiFetch('/hearings'),
            apiFetch('/expenses'),
            apiFetch('/documents')
          ]);

          if (finRes.ok) setFinancials(await finRes.json());
          if (caseRes.ok) setCases((await caseRes.json()).cases);
          if (hearRes.ok) setHearings((await hearRes.json()).hearings);
          if (expRes.ok) setExpenses((await expRes.json()).expenses);
          if (docRes.ok) setDocuments((await docRes.json()).documents);
        } else if (user.role === 'lawyer') {
          const [caseRes, hearRes, docRes] = await Promise.all([
            apiFetch('/cases'),
            apiFetch('/hearings'),
            apiFetch('/documents')
          ]);

          if (caseRes.ok) setCases((await caseRes.json()).cases);
          if (hearRes.ok) setHearings((await hearRes.json()).hearings);
          if (docRes.ok) setDocuments((await docRes.json()).documents);
        } else {
          // Employee
          const [clientRes, caseRes, expRes, docRes] = await Promise.all([
            apiFetch('/clients?limit=10'),
            apiFetch('/cases'),
            apiFetch('/expenses'),
            apiFetch('/documents')
          ]);

          if (clientRes.ok) setClients((await clientRes.json()).clients);
          if (caseRes.ok) setCases((await caseRes.json()).cases);
          if (expRes.ok) setExpenses((await expRes.json()).expenses);
          if (docRes.ok) setDocuments((await docRes.json()).documents);
        }
      } catch (err) {
        console.error(err);
        setError('Failed to fetch dashboard intelligence logs.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Aggregating bento analytics...</p>
      </div>
    );
  }

  // Common Calculations
  const activeCasesCount = cases.filter(c => c.status !== 'closed').length;
  const today = new Date().toISOString().split('T')[0];
  const todaysHearings = hearings.filter(h => h.hearingDate.startsWith(today));

  // -------------------------------------------------------------
  // RENDER: Super Admin Dashboard
  // -------------------------------------------------------------
  if (user.role === 'admin') {
    const finSummary = financials?.summary || { totalInvoiced: '0', totalCollected: '0', totalReceivables: '0' };
    const pendingFeesK = Math.round(parseFloat(finSummary.totalReceivables) / 1000);
    const monthlyRevK = Math.round(parseFloat(finSummary.totalCollected) / 1000);

    return (
      <div className="space-y-md">
        {/* Welcome Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-1">Command Center</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Welcome back, Admin. You have {todaysHearings.length} hearings scheduled for today.
            </p>
          </div>
          <div className="flex gap-4">
            <Link 
              to="/financials" 
              className="px-6 py-2.5 rounded border border-primary/40 text-primary font-bold font-label-md hover:bg-primary/10 transition-all active:scale-95"
            >
              Download Report
            </Link>
            <Link 
              to="/cases/new" 
              className="px-6 py-2.5 rounded bg-primary text-on-primary-fixed font-bold font-label-md hover:brightness-110 shadow-[0_0_20px_rgba(242,202,80,0.2)] transition-all active:scale-95"
            >
              Create Case
            </Link>
          </div>
        </div>

        {/* KPI Row (Glass Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="glass-panel p-6 rounded relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[100px] text-primary">gavel</span>
            </div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">event_available</span>
              </div>
              <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/20 rounded uppercase tracking-tighter">High Priority</span>
            </div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Today's Hearings</p>
            <h3 className="font-headline-xl text-headline-xl text-on-surface font-black">
              {String(todaysHearings.length).padStart(2, '0')}
            </h3>
          </div>

          <div className="glass-panel p-6 rounded relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[100px] text-primary">folder_managed</span>
            </div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">balance</span>
              </div>
              <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/20 rounded uppercase tracking-tighter">Litigation File</span>
            </div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Active Cases</p>
            <h3 className="font-headline-xl text-headline-xl text-on-surface font-black">
              {activeCasesCount}
            </h3>
          </div>

          <div className="glass-panel p-6 rounded relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[100px] text-primary">payments</span>
            </div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">hourglass_empty</span>
              </div>
            </div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Pending Fees</p>
            <h3 className="font-headline-xl text-headline-xl text-on-surface font-black">
              ${pendingFeesK}k
            </h3>
          </div>

          <div className="glass-panel p-6 rounded relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[100px] text-primary">trending_up</span>
            </div>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">monetization_on</span>
              </div>
              <span className="text-xs font-bold text-emerald-400 px-2 py-1 bg-emerald-400/10 rounded uppercase tracking-tighter">Collection: {financials?.summary?.collectionRate}%</span>
            </div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Total Revenue</p>
            <h3 className="font-headline-xl text-headline-xl text-on-surface font-black">
              ${monthlyRevK}k
            </h3>
          </div>
        </div>

        {/* Bento Grid Layout Section */}
        <div className="grid grid-cols-12 gap-gutter items-stretch">
          
          {/* Upcoming Schedule Table */}
          <div className="col-span-12 lg:col-span-8 glass-panel rounded overflow-hidden flex flex-col">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h3 className="font-headline-md text-headline-md text-on-surface uppercase">Upcoming Court Schedule</h3>
              <Link to="/calendar" className="text-xs text-primary font-bold hover:underline">Full Agenda</Link>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar max-h-[300px]">
              <table className="w-full text-left">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Case Ref</th>
                    <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Client / Matter</th>
                    <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Court / Type</th>
                    <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Time</th>
                    <th className="px-6 py-4 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hearings.slice(0, 5).map(h => (
                    <tr key={h.id} className="hover:bg-white/5 transition-colors vertical-gold-indicator group">
                      <td className="px-6 py-4 font-body-sm text-body-sm text-primary font-bold">{h.case?.caseNumber}</td>
                      <td className="px-6 py-4">
                        <p className="font-body-md text-body-md text-on-surface">{h.case?.title}</p>
                        <p className="text-xs text-on-surface-variant">{h.case?.client?.fullName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
                          <span className="font-body-sm text-body-sm text-on-surface">{h.case?.courtName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-body-sm text-body-sm text-on-surface">
                        {new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/cases/${h.caseId}`} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase text-xs">
                          Open Panel
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {hearings.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-outline uppercase">No hearings currently scheduled.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial mini snapshot */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-gutter">
            {/* Revenue Mini Chart */}
            <div className="glass-panel rounded p-6 flex-1 flex flex-col justify-between">
              <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-6">Revenue Inflow</h3>
              <div className="h-24 flex items-end justify-between gap-2 px-2">
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '40%' }}></div>
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '65%' }}></div>
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '35%' }}></div>
                <div className="w-full bg-primary/60 hover:bg-primary/80 transition-all rounded-t-sm relative group" style={{ height: '85%' }}></div>
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '50%' }}></div>
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '70%' }}></div>
                <div className="w-full bg-white/5 hover:bg-primary/20 transition-all rounded-t-sm relative group" style={{ height: '60%' }}></div>
              </div>
              <div className="flex justify-between mt-4 font-label-md text-[10px] text-on-surface-variant px-1">
                <span>MON</span><span>TUE</span><span>WED</span><span className="text-primary font-bold">THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
              </div>
            </div>

            {/* Recent payments */}
            <div className="glass-panel rounded p-6 flex-[1.5]">
              <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-6">Transactions</h3>
              <div className="space-y-4 max-h-[160px] overflow-y-auto custom-scrollbar">
                {financials?.records?.slice(0, 3).map(rec => (
                  <div key={rec.id} className="flex items-center justify-between p-3 rounded bg-white/5 border border-white/5 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-green-500/10 flex items-center justify-center text-green-500">
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">Installment Log</p>
                        <p className="text-[9px] text-on-surface-variant uppercase">{rec.case?.title}</p>
                      </div>
                    </div>
                    <span className="font-bold text-primary">+${parseFloat(rec.paidAmount).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity Feed (Full width) */}
        <div className="glass-panel rounded p-8">
          <h3 className="font-headline-md text-headline-md text-on-surface mb-8 uppercase">Recent Activities Log</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: Docs */}
            <div className="relative pl-8 before:absolute before:left-0 before:top-0 before:h-full before:w-[1px] before:bg-white/10">
              <div className="absolute left-[-5px] top-0 w-[10px] h-[10px] rounded-full bg-primary ring-4 ring-primary/20"></div>
              <p className="text-xs text-primary font-bold mb-1">Legal Attachments</p>
              <h4 className="font-body-md text-body-md text-on-surface font-bold">Files Vault Vault</h4>
              <p className="text-body-sm text-on-surface-variant mt-2">
                Active storage records show {documents.length} legal briefs indexed in private repository files.
              </p>
              <Link to="/vault" className="mt-4 flex items-center gap-2 p-2 bg-white/5 rounded border border-white/10 hover:border-primary/40 transition-all text-xs font-bold uppercase justify-center">
                <span className="material-symbols-outlined text-primary text-[16px]">picture_as_pdf</span>
                Browse Vault
              </Link>
            </div>

            {/* Column 2: Expenses */}
            <div className="relative pl-8 before:absolute before:left-0 before:top-0 before:h-full before:w-[1px] before:bg-white/10">
              <div className="absolute left-[-5px] top-0 w-[10px] h-[10px] rounded-full bg-primary/40 ring-4 ring-primary/10"></div>
              <p className="text-xs text-on-surface-variant font-bold mb-1">Administrative Outflow</p>
              <h4 className="font-body-md text-body-md text-on-surface font-bold">Office Logistics</h4>
              <p className="text-body-sm text-on-surface-variant mt-2">
                Logistics ledgers show office rent, transportations and filing outflows tracked.
              </p>
              <Link to="/expenses" className="mt-4 flex items-center gap-2 p-2 bg-white/5 rounded border border-white/10 hover:border-primary/40 transition-all text-xs font-bold uppercase justify-center">
                <span className="material-symbols-outlined text-primary text-[16px]">receipt_long</span>
                Log Outflow
              </Link>
            </div>

            {/* Column 3: Clients */}
            <div className="relative pl-8 before:absolute before:left-0 before:top-0 before:h-full before:w-[1px] before:bg-white/10">
              <div className="absolute left-[-5px] top-0 w-[10px] h-[10px] rounded-full bg-primary/40 ring-4 ring-primary/10"></div>
              <p className="text-xs text-on-surface-variant font-bold mb-1">CRM Registers</p>
              <h4 className="font-body-md text-body-md text-on-surface font-bold">Onboarded Mandates</h4>
              <p className="text-body-sm text-on-surface-variant mt-2">
                Unified profiles directory tracks client entities and contact details.
              </p>
              <Link to="/clients" className="mt-4 flex items-center gap-2 p-2 bg-white/5 rounded border border-white/10 hover:border-primary/40 transition-all text-xs font-bold uppercase justify-center">
                <span className="material-symbols-outlined text-primary text-[16px]">group</span>
                View CRM Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER: Lawyer / Employee Dashboard (Matches theme panels)
  // -------------------------------------------------------------
  return (
    <div className="space-y-md">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-1">Litigation Command Center</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Signed in as {user.name} ({user.role}).
          </p>
        </div>
        <div className="flex gap-4">
          <Link to="/calendar" className="px-6 py-2.5 rounded border border-primary/40 text-primary font-bold font-label-md hover:bg-primary/10 transition-all">
            My Agenda
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="glass-panel p-6 rounded relative overflow-hidden group">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">My Matters</p>
          <h3 className="font-headline-xl text-headline-xl text-on-surface font-black">
            {cases.length}
          </h3>
        </div>
        <div className="glass-panel p-6 rounded relative overflow-hidden group">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Hearings Calendar</p>
          <h3 className="font-headline-xl text-headline-xl text-primary font-black">
            {hearings.length}
          </h3>
        </div>
        <div className="glass-panel p-6 rounded relative overflow-hidden group">
          <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Archived Folders</p>
          <h3 className="font-headline-xl text-headline-xl text-on-surface-variant font-black">
            {cases.filter(c => c.status === 'closed').length}
          </h3>
        </div>
      </div>

      {/* Tables grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-md">
        <div className="glass-panel rounded p-6">
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-6">Matter Briefs</h3>
          <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
            {cases.map(c => (
              <Link key={c.id} to={`/cases/${c.id}`} className="block p-3 rounded bg-white/5 border border-white/5 hover:border-primary/20 transition-all text-xs">
                <div className="flex justify-between font-bold text-on-surface mb-1">
                  <span>{c.title}</span>
                  <span className="text-primary font-black uppercase">{c.status}</span>
                </div>
                <p className="text-[10px] text-outline uppercase">Ref: {c.caseNumber} • Court: {c.courtName}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded p-6">
          <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-6">Session Calendars</h3>
          <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
            {hearings.map(h => (
              <div key={h.id} className="p-3 rounded bg-white/5 border border-white/5 text-xs">
                <p className="font-bold text-on-surface">{h.case?.title || 'Court date'}</p>
                <p className="text-[10px] text-primary uppercase mt-1">
                  Time: {new Date(h.hearingDate).toLocaleDateString()} @ {new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
