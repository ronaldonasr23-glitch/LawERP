import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const CaseDetails = () => {
  const { id } = useParams();
  const { user, apiFetch, token, API_URL } = useContext(AuthContext);

  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('summary'); // summary, hearings, financials, documents

  // Tab 1: Edit states
  const [status, setStatus] = useState('open');
  const [assignedLawyerId, setAssignedLawyerId] = useState('');
  const [lawyersList, setLawyersList] = useState([]);
  const [editMsg, setEditMsg] = useState('');

  // Tab 2: New Hearing states
  const [hearingDate, setHearingDate] = useState('');
  const [hearingNotes, setHearingNotes] = useState('');
  const [hearingMsg, setHearingMsg] = useState('');
  const [selectedHearing, setSelectedHearing] = useState(null); // for decision logging
  const [judgeDecision, setJudgeDecision] = useState('');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [nextHearingDate, setNextHearingDate] = useState('');
  const [decisionCaseStatus, setDecisionCaseStatus] = useState('open');

  // Tab 3: New Payment states
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMsg, setPaymentMsg] = useState('');

  // Tab 4: File Upload states
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState('');

  const fetchCaseDetails = async () => {
    try {
      const response = await apiFetch(`/cases/${id}`);
      if (response.ok) {
        const data = await response.json();
        setCaseData(data.case);
        setStatus(data.case.status);
        setAssignedLawyerId(data.case.assignedLawyerId || '');
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve case details.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    }
  };

  const loadLawyers = async () => {
    try {
      const response = await apiFetch('/staff');
      if (response.ok) {
        const data = await response.json();
        setLawyersList(data.staff.filter(s => s.role === 'lawyer'));
      }
    } catch (err) {
      console.error('Failed to load lawyers roster:', err);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchCaseDetails(), loadLawyers()]);
      setLoading(false);
    };
    initData();
  }, [id]);

  // Tab 1: Submit status/lawyer updates
  const handleUpdateCase = async (e) => {
    e.preventDefault();
    setEditMsg('');
    try {
      const response = await apiFetch(`/cases/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status,
          assignedLawyerId: assignedLawyerId ? parseInt(assignedLawyerId) : null
        })
      });
      const data = await response.json();
      if (response.ok) {
        setEditMsg('Case file parameters updated.');
        fetchCaseDetails();
      } else {
        setEditMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setEditMsg('Failed to update case.');
    }
  };

  // Tab 2: Create new hearing
  const handleCreateHearing = async (e) => {
    e.preventDefault();
    setHearingMsg('');
    if (!hearingDate) return;
    try {
      const response = await apiFetch('/hearings', {
        method: 'POST',
        body: JSON.stringify({
          caseId: parseInt(id),
          hearingDate,
          notes: hearingNotes
        })
      });
      const data = await response.json();
      if (response.ok) {
        setHearingMsg('New court session scheduled.');
        setHearingDate('');
        setHearingNotes('');
        fetchCaseDetails();
      } else {
        setHearingMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setHearingMsg('Failed to schedule session.');
    }
  };

  // Tab 2: Log judge decision
  const handleLogDecision = async (e) => {
    e.preventDefault();
    if (!selectedHearing) return;
    try {
      const response = await apiFetch(`/hearings/${selectedHearing.id}/decision`, {
        method: 'PUT',
        body: JSON.stringify({
          judgeDecision,
          notes: decisionNotes,
          nextHearingDate: nextHearingDate || null,
          updateCaseStatus: decisionCaseStatus
        })
      });
      if (response.ok) {
        alert('Judge verdict registered.');
        setSelectedHearing(null);
        setJudgeDecision('');
        setDecisionNotes('');
        setNextHearingDate('');
        fetchCaseDetails();
      } else {
        const data = await response.json();
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to log decision.');
    }
  };

  // Tab 3: Log payment installment
  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setPaymentMsg('');
    const amt = parseFloat(paymentAmount);
    if (isNaN(amt) || amt <= 0) {
      setPaymentMsg('Please enter a valid payment amount.');
      return;
    }

    try {
      const response = await apiFetch(`/cases/${id}/payments`, {
        method: 'POST',
        body: JSON.stringify({ amount: amt })
      });
      const data = await response.json();
      if (response.ok) {
        setPaymentMsg('Installment logged.');
        setPaymentAmount('');
        fetchCaseDetails();
      } else {
        setPaymentMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setPaymentMsg('Failed to log payment.');
    }
  };

  // Tab 4: Upload file
  const handleUploadFile = async (e) => {
    e.preventDefault();
    setUploadMsg('');
    if (!uploadFile) {
      setUploadMsg('Please select a file.');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const response = await fetch(`${API_URL}/cases/${id}/documents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (response.ok) {
        setUploadMsg('Document uploaded.');
        setUploadFile(null);
        document.getElementById('file-input').value = '';
        fetchCaseDetails();
      } else {
        setUploadMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setUploadMsg('Failed to upload document.');
    }
  };

  // Tab 4: Secure download file stream
  const handleDownloadFile = async (docId, fileName) => {
    try {
      const response = await apiFetch(`/documents/${docId}/download`);
      if (!response.ok) {
        alert('Download failed.');
        return;
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Network error downloading file.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Opening case file...</p>
      </div>
    );
  }

  if (error || !caseData) {
    return (
      <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
        {error || 'Case file not found.'}
      </div>
    );
  }

  return (
    <section className="pt-8 max-w-[1400px] mx-auto space-y-8">
      {/* Case Header */}
      <div className="flex justify-between items-end mb-8 flex-wrap gap-md">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-primary/10 border border-primary/30 text-primary text-label-sm font-bold tracking-widest rounded-sm uppercase">{caseData.status}</span>
            <span className="text-on-surface-variant text-label-md font-medium">Case #{caseData.caseNumber}</span>
          </div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface tracking-tight uppercase font-black">{caseData.title}</h2>
        </div>
        <div className="flex gap-4">
          <Link 
            to="/cases" 
            className="px-6 py-2 border border-primary/30 text-primary font-bold rounded-lg hover:bg-primary/10 transition-all flex items-center gap-2 text-xs font-label-md uppercase tracking-wider"
          >
            <span className="material-symbols-outlined text-body-md">arrow_back</span> Cases Board
          </Link>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-12 border-b border-white/10 mb-8 font-label-md text-label-md uppercase tracking-widest">
        <button 
          onClick={() => setActiveTab('summary')}
          className={`pb-4 transition-all ${activeTab === 'summary' ? 'tab-active font-bold' : 'text-on-surface-variant hover:text-on-surface'}`}
        >
          Summary
        </button>
        <button 
          onClick={() => setActiveTab('hearings')}
          className={`pb-4 transition-all ${activeTab === 'hearings' ? 'tab-active font-bold' : 'text-on-surface-variant hover:text-on-surface'}`}
        >
          Hearing Timeline
        </button>
        <button 
          onClick={() => setActiveTab('financials')}
          className={`pb-4 transition-all ${activeTab === 'financials' ? 'tab-active font-bold' : 'text-on-surface-variant hover:text-on-surface'}`}
        >
          Finance
        </button>
        <button 
          onClick={() => setActiveTab('documents')}
          className={`pb-4 transition-all ${activeTab === 'documents' ? 'tab-active font-bold' : 'text-on-surface-variant hover:text-on-surface'}`}
        >
          Documents
        </button>
      </div>

      {/* Content Area */}
      <div className="grid grid-cols-12 gap-gutter pb-xl">
        
        {/* ==========================================
            TAB A: Case Summary & Metadata
            ========================================== */}
        {activeTab === 'summary' && (
          <div className="col-span-12 grid grid-cols-12 gap-gutter items-stretch">
            {/* Left large cards */}
            <div className="col-span-12 lg:col-span-8 space-y-gutter">
              <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <span className="material-symbols-outlined text-[120px]">gavel</span>
                </div>
                <h3 className="font-headline-md text-headline-md text-primary mb-6">Matter Overview</h3>
                <p className="font-body-lg text-body-lg text-on-surface/80 leading-relaxed mb-8 max-w-2xl">
                  Official litigation file indexed under reference number {caseData.caseNumber}. The lawsuit concerns litigation of type {caseData.caseType} represented under court jurisdiction: {caseData.courtName}.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white/5 p-6 rounded border border-white/5">
                    <p className="text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Assigned Counsel</p>
                    <p className="text-body-md font-bold text-on-surface">{caseData.assignedLawyer?.name || 'Unassigned Attorney'}</p>
                    <p className="text-label-sm text-primary/70">{caseData.assignedLawyer?.email || '—'}</p>
                  </div>
                  <div className="bg-white/5 p-6 rounded border border-white/5">
                    <p className="text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">Current Court Venue</p>
                    <p className="text-body-md font-bold text-on-surface">{caseData.courtName}</p>
                    <p className="text-label-sm text-primary/70">Category: {caseData.caseType}</p>
                  </div>
                </div>
              </div>

              {/* Status Update Form Card */}
              <div className="glass-panel p-8 rounded-xl">
                <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2 mb-4">File Parameters Management</h3>
                {editMsg && <div className="p-xs mb-md bg-white/5 border border-primary/20 text-primary text-xs rounded">{editMsg}</div>}
                <form onSubmit={handleUpdateCase} className="grid grid-cols-1 md:grid-cols-2 gap-md items-end">
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Shift File Status</label>
                    <select 
                      value={status} 
                      onChange={(e) => setStatus(e.target.value)}
                      className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                    >
                      <option value="open">Open Litigation</option>
                      <option value="postponed">Postponed Hearings</option>
                      <option value="closed">Closed Case File</option>
                    </select>
                  </div>

                  {user.role !== 'lawyer' ? (
                    <div className="flex flex-col gap-xs">
                      <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Reassign Lead Counsel</label>
                      <select 
                        value={assignedLawyerId} 
                        onChange={(e) => setAssignedLawyerId(e.target.value)}
                        className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                      >
                        <option value="">Unassigned</option>
                        {lawyersList.map(l => (
                          <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="text-xs text-on-surface-variant font-bold uppercase py-2 bg-white/5 px-2 rounded border border-white/5">
                      Assigned: {caseData.assignedLawyer?.name}
                    </div>
                  )}

                  <button type="submit" className="col-span-full bg-primary text-on-primary-fixed py-3 rounded-lg font-bold font-label-md text-label-md hover:brightness-110 active:scale-95 transition-all">
                    Commit Changes
                  </button>
                </form>
              </div>
            </div>

            {/* Right sidebar details */}
            <div className="col-span-12 lg:col-span-4 space-y-gutter">
              <div className="glass-panel p-6 rounded-xl">
                <h4 className="text-label-md font-bold text-on-surface uppercase tracking-widest mb-4">Primary Parties</h4>
                <ul className="space-y-4">
                  <li className="flex items-center justify-between p-3 bg-white/5 rounded border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center text-primary font-bold">P</div>
                      <span className="font-body-sm font-bold text-xs">{caseData.client?.fullName}</span>
                    </div>
                    <span className="text-[10px] text-on-surface-variant italic">Plaintiff (Client)</span>
                  </li>
                  <li className="flex items-center justify-between p-3 bg-white/5 rounded border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-on-surface-variant/20 flex items-center justify-center text-on-surface-variant font-bold">D</div>
                      <span className="font-body-sm font-bold text-xs">Opposing Counsel / Party</span>
                    </div>
                    <span className="text-[10px] text-on-surface-variant italic">Defendant</span>
                  </li>
                </ul>
              </div>

              {/* Verified Security Gauge */}
              <div className="glass-panel p-6 rounded-xl flex flex-col items-center justify-center relative aspect-square">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" fill="transparent" r="48" stroke="rgba(255,255,255,0.05)" strokeWidth="6"></circle>
                    <circle cx="56" cy="56" fill="transparent" r="48" stroke="#f2ca50" strokeDasharray="301" strokeDashoffset="75" strokeWidth="6"></circle>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-primary">AES</span>
                    <span className="text-[8px] font-bold uppercase tracking-widest opacity-60">Encrypted</span>
                  </div>
                </div>
                <p className="text-[10px] text-on-surface-variant text-center mt-6">Compliance security locks checked for file AE-2026.</p>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB B: Hearings Timeline & Decisions Logger
            ========================================== */}
        {activeTab === 'hearings' && (
          <div className="col-span-12 grid grid-cols-12 gap-gutter items-stretch">
            {/* Hearings list */}
            <div className="col-span-12 lg:col-span-8 glass-panel p-8 rounded-xl space-y-md">
              <h3 className="font-headline-md text-headline-md text-primary mb-6">Court Timelines</h3>
              <div className="relative border-l border-white/10 pl-6 ml-4 space-y-6">
                {caseData.hearings && caseData.hearings.length > 0 ? (
                  caseData.hearings.map(h => (
                    <div key={h.id} className="relative space-y-1 text-xs">
                      <span className="absolute -left-[31px] top-1 w-2.5 h-2.5 rounded-full bg-primary border-2 border-background"></span>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-on-surface text-sm uppercase">
                          Court Session: {new Date(h.hearingDate).toLocaleDateString()} @ {new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {user.role !== 'employee' && !h.judgeDecision && (
                          <button 
                            onClick={() => {
                              setSelectedHearing(h);
                              setDecisionCaseStatus(caseData.status);
                            }}
                            className="bg-primary text-on-primary-fixed text-[9px] uppercase px-2.5 py-1 font-bold rounded-sm btn-hover"
                          >
                            Log Decision
                          </button>
                        )}
                      </div>
                      {h.notes && <p className="text-on-surface-variant italic mb-2">Agenda: {h.notes}</p>}
                      {h.judgeDecision ? (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded">
                          <p className="font-bold uppercase text-[9px] tracking-widest">Judge Decision Log</p>
                          <p className="mt-1">{h.judgeDecision}</p>
                          {h.nextHearingDate && (
                            <p className="mt-2 text-[9px] text-outline uppercase font-bold">
                              Adjourned until: {new Date(h.nextHearingDate).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-[9px] text-outline uppercase font-bold bg-white/5 border border-white/10 px-2 py-0.5 rounded-sm inline-block">Awaiting Session</span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-lg text-outline uppercase text-xs">No hearings registered.</div>
                )}
              </div>
            </div>

            {/* Schedule form */}
            <div className="col-span-12 lg:col-span-4 glass-panel p-6 rounded-xl h-fit space-y-4">
              <h4 className="text-label-md font-bold text-on-surface uppercase tracking-widest border-b border-white/10 pb-2">Schedule court session</h4>
              {hearingMsg && <div className="p-xs bg-white/5 border border-primary/20 text-primary text-xs rounded">{hearingMsg}</div>}
              {user.role !== 'employee' ? (
                <form onSubmit={handleCreateHearing} className="space-y-sm text-xs">
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Hearing Date *</label>
                    <input 
                      type="datetime-local" 
                      value={hearingDate}
                      onChange={(e) => setHearingDate(e.target.value)}
                      className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Timeline Notes</label>
                    <textarea 
                      value={hearingNotes}
                      onChange={(e) => setHearingNotes(e.target.value)}
                      placeholder="Enter briefing agenda particulars..."
                      rows="3"
                      className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full bg-primary text-on-primary-fixed py-2.5 font-bold font-label-md text-label-md rounded hover:brightness-110 active:scale-95 transition-all">
                    Register Schedule
                  </button>
                </form>
              ) : (
                <p className="text-xs text-outline uppercase text-center py-4">Employees cannot schedule hearings.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab 2 decision logger Modal */}
        {selectedHearing && (
          <div className="fixed inset-0 bg-background/85 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
            <div className="glass-panel w-full max-w-xl p-6 rounded bg-surface-container-low border border-primary/20">
              <h3 className="font-headline-sm text-sm text-primary uppercase font-black border-b border-white/15 pb-2">Log Judge Verdict ({new Date(selectedHearing.hearingDate).toLocaleDateString()})</h3>
              <form onSubmit={handleLogDecision} className="space-y-md mt-md text-xs">
                <div className="flex flex-col gap-xs">
                  <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Judge's Decision Verdict *</label>
                  <textarea 
                    value={judgeDecision}
                    onChange={(e) => setJudgeDecision(e.target.value)}
                    placeholder="Decision details..."
                    rows="3"
                    className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Session notes</label>
                  <textarea 
                    value={decisionNotes}
                    onChange={(e) => setDecisionNotes(e.target.value)}
                    rows="2"
                    className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Next Hearing Date</label>
                    <input 
                      type="datetime-local"
                      value={nextHearingDate}
                      onChange={(e) => setNextHearingDate(e.target.value)}
                      className="bg-surface-container border border-white/10 p-2 text-on-surface rounded"
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Shift Case Status</label>
                    <select
                      value={decisionCaseStatus}
                      onChange={(e) => setDecisionCaseStatus(e.target.value)}
                      className="bg-surface-container border border-white/10 p-2 text-on-surface rounded"
                    >
                      <option value="open">Keep Open</option>
                      <option value="postponed">Shift to Postponed</option>
                      <option value="closed">Close Case File</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                  <button type="button" onClick={() => setSelectedHearing(null)} className="bg-white/5 border border-white/10 text-on-surface font-label-md px-4 py-2 rounded">Cancel</button>
                  <button type="submit" className="bg-primary text-on-primary-fixed font-label-md px-6 py-2 rounded btn-hover">Log Verdict</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB C: Financial Status Ledger
            ========================================== */}
        {activeTab === 'financials' && (
          <div className="col-span-12 grid grid-cols-12 gap-gutter items-stretch">
            {/* Ledger status */}
            <div className="col-span-12 lg:col-span-8 glass-panel p-8 rounded-xl flex flex-col justify-between min-h-[300px]">
              <div>
                <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2 mb-6">Matter Billing Accounts</h3>
                {caseData.financialRecord ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-md text-xs">
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                      <span className="text-outline uppercase text-[10px] tracking-wider">Contracted Total Fee</span>
                      <span className="text-xl font-bold text-on-surface mt-2 block">
                        ${parseFloat(caseData.financialRecord.totalFees).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                      <span className="text-outline uppercase text-[10px] tracking-wider">Cash Collected</span>
                      <span className="text-xl font-bold text-primary mt-2 block">
                        ${parseFloat(caseData.financialRecord.paidAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="p-4 bg-white/5 border border-white/5 rounded">
                      <span className="text-outline uppercase text-[10px] tracking-wider">Receivables Balance</span>
                      <span className={`text-xl font-bold mt-2 block ${parseFloat(caseData.financialRecord.remainingAmount) > 0 ? 'text-error' : 'text-emerald-400'}`}>
                        ${parseFloat(caseData.financialRecord.remainingAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-outline uppercase text-center py-4">No billing accounts initialized.</p>
                )}
              </div>
              {caseData.financialRecord && (
                <div className="flex items-center gap-base mt-6 border-t border-white/5 pt-4 text-xs font-bold uppercase">
                  <span className="text-on-surface-variant">Ledger Balance State:</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider text-[10px] border ${
                    caseData.financialRecord.paymentStatus === 'paid' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                  }`}>
                    {caseData.financialRecord.paymentStatus}
                  </span>
                </div>
              )}
            </div>

            {/* Record Payment */}
            <div className="col-span-12 lg:col-span-4 glass-panel p-6 rounded-xl h-fit space-y-4">
              <h4 className="text-label-md font-bold text-on-surface uppercase tracking-widest border-b border-white/10 pb-2">Log installment Cash</h4>
              {paymentMsg && <div className="p-xs bg-white/5 border border-primary/20 text-primary text-xs rounded">{paymentMsg}</div>}
              {user.role !== 'lawyer' ? (
                <form onSubmit={handleRecordPayment} className="space-y-sm text-xs">
                  <div className="flex flex-col gap-xs">
                    <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Installment Cash Amount ($) *</label>
                    <input 
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="1500.00"
                      className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full bg-primary text-on-primary-fixed py-2.5 font-bold font-label-md text-label-md rounded hover:brightness-110 active:scale-95 transition-all">
                    Commit Installment
                  </button>
                </form>
              ) : (
                <p className="text-xs text-outline uppercase text-center py-4">Lawyers cannot log collections.</p>
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            TAB D: Digital Document Vault
            ========================================== */}
        {activeTab === 'documents' && (
          <div className="col-span-12 grid grid-cols-12 gap-gutter items-stretch">
            {/* Document list */}
            <div className="col-span-12 lg:col-span-8 glass-panel p-8 rounded-xl space-y-md">
              <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2 mb-4">Secure legal briefs</h3>
              <div className="divide-y divide-white/5">
                {caseData.documents && caseData.documents.length > 0 ? (
                  caseData.documents.map(doc => (
                    <div key={doc.id} className="py-sm flex justify-between items-center text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-xs">
                          <span className="material-symbols-outlined text-primary text-[18px]">description</span>
                          <span className="font-bold text-on-surface">{doc.fileName}</span>
                        </div>
                        <p className="text-[9px] text-outline uppercase">
                          Type: {doc.fileType} • Upload: {doc.uploader?.name} • Date: {new Date(doc.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button 
                        onClick={() => handleDownloadFile(doc.id, doc.fileName)}
                        className="text-primary hover:text-primary-fixed font-bold uppercase text-[10px] tracking-wider"
                      >
                        Secure Download
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-outline uppercase text-center py-4">No briefs uploaded.</p>
                )}
              </div>
            </div>

            {/* Upload Brief form */}
            <div className="col-span-12 lg:col-span-4 glass-panel p-6 rounded-xl h-fit space-y-4">
              <h4 className="text-label-md font-bold text-on-surface uppercase tracking-widest border-b border-white/10 pb-2">Upload Legal attachment</h4>
              {uploadMsg && <div className="p-xs bg-white/5 border border-primary/20 text-primary text-xs rounded">{uploadMsg}</div>}
              <form onSubmit={handleUploadFile} className="space-y-md text-xs">
                <div className="flex flex-col gap-xs">
                  <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Select PDF, JPG or DOCX file *</label>
                  <div className="border border-dashed border-white/15 hover:border-primary/40 bg-surface-container/30 py-6 flex flex-col items-center justify-center gap-xs cursor-pointer transition-all rounded">
                    <span className="material-symbols-outlined text-outline text-[32px]">cloud_upload</span>
                    <input 
                      id="file-input"
                      type="file"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className="hidden"
                    />
                    <label htmlFor="file-input" className="text-xs text-primary font-bold uppercase hover:underline cursor-pointer select-none">
                      {uploadFile ? uploadFile.name : 'Choose File'}
                    </label>
                  </div>
                </div>
                <button type="submit" className="w-full bg-primary text-on-primary-fixed py-2.5 font-bold font-label-md text-label-md rounded hover:brightness-110 active:scale-95 transition-all">
                  Commit upload
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default CaseDetails;
