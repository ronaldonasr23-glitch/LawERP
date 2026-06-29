import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const CaseForm = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const navigate = useNavigate();

  // Form inputs
  const [title, setTitle] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [courtName, setCourtName] = useState('Supreme Court of Judicature');
  const [caseType, setCaseType] = useState('Corporate Merger Dispute');
  const [clientId, setClientId] = useState('');
  const [assignedLawyerId, setAssignedLawyerId] = useState('');
  const [totalFees, setTotalFees] = useState('');

  // Dropdown list states
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [formMsg, setFormMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [clientRes, staffRes] = await Promise.all([
          apiFetch('/clients?limit=100'),
          apiFetch('/staff')
        ]);
        
        if (clientRes.ok) {
          const clientData = await clientRes.json();
          setClients(clientData.clients);
        }
        if (staffRes.ok) {
          const staffData = await staffRes.json();
          setLawyers(staffData.staff.filter(s => s.role === 'lawyer'));
        }
      } catch (err) {
        console.error('Failed to load dropdown directories:', err);
      }
    };
    loadDropdowns();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg('');
    setLoading(true);

    if (!clientId) {
      setFormMsg('Please select an associated client.');
      setLoading(false);
      return;
    }

    const feeVal = parseFloat(totalFees);
    if (isNaN(feeVal) || feeVal < 0) {
      setFormMsg('Please enter a valid initial contract fee.');
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch('/cases', {
        method: 'POST',
        body: JSON.stringify({
          title,
          caseNumber,
          courtName,
          caseType,
          clientId: parseInt(clientId),
          assignedLawyerId: assignedLawyerId ? parseInt(assignedLawyerId) : null,
          totalFees: feeVal
        })
      });
      const data = await response.json();
      if (response.ok) {
        alert('Case file successfully registered in Aethelgard Secure Registry.');
        navigate('/cases');
      } else {
        setFormMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setFormMsg('Failed to register case file.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="p-sm max-w-5xl mx-auto text-xs sm:text-sm space-y-lg">
      
      {/* Stepper Progress */}
      <div className="flex items-center justify-between mb-xl px-base text-on-surface-variant font-label-md text-label-md">
        <div className="flex items-center gap-sm group cursor-pointer">
          <div className="w-8 h-8 rounded-full border-2 border-primary bg-primary text-on-primary flex items-center justify-center font-bold">1</div>
          <span className="text-primary uppercase font-bold">MATTER DETAILS</span>
        </div>
        <div className="h-[2px] flex-1 bg-primary/20 mx-md"></div>
        <div className="flex items-center gap-sm group cursor-pointer opacity-50">
          <div className="w-8 h-8 rounded-full border-2 border-outline flex items-center justify-center font-bold">2</div>
          <span className="uppercase">ASSIGNMENT & FEES</span>
        </div>
      </div>

      {formMsg && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {formMsg}
        </div>
      )}

      {/* Form Card Container */}
      <form onSubmit={handleSubmit} className="space-y-lg">
        {/* Core Litigation Details */}
        <div className="glass-panel p-lg rounded-xl flex flex-col gap-md">
          <div className="flex items-center gap-sm mb-4 border-b border-white/10 pb-2">
            <span className="material-symbols-outlined text-primary">gavel</span>
            <h3 className="font-headline-md text-headline-md font-bold text-on-surface">Core Litigation Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter text-xs">
            {/* Title */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Litigation Matter Title *</label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Blackwood vs. Matrix"
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
                required
              />
            </div>

            {/* Case Number */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Case Reference Number *</label>
              <input 
                type="text"
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                placeholder="e.g. SC/2024/0892"
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
                required
              />
            </div>

            {/* Court Jurisdiction */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Court Jurisdiction</label>
              <select 
                value={courtName}
                onChange={(e) => setCourtName(e.target.value)}
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="Supreme Court of Judicature">Supreme Court of Judicature</option>
                <option value="High Court (Civil Division)">High Court (Civil Division)</option>
                <option value="District Court">District Court</option>
                <option value="Court of Appeal">Court of Appeal</option>
                <option value="International Arbitration Centre">International Arbitration Centre</option>
              </select>
            </div>

            {/* Case Type */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Practice Area Type</label>
              <select 
                value={caseType}
                onChange={(e) => setCaseType(e.target.value)}
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="Corporate Merger Dispute">Corporate Merger Dispute</option>
                <option value="Intellectual Property Litigation">Intellectual Property Litigation</option>
                <option value="Environmental Regulatory Compliance">Environmental Regulatory Compliance</option>
                <option value="White Collar Defense">White Collar Defense</option>
                <option value="Real Estate Arbitration">Real Estate Arbitration</option>
              </select>
            </div>

            {/* Client Search Association */}
            <div className="space-y-xs col-span-full">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Client Association *</label>
              <select 
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
                required
              >
                <option value="">Select Associated Client Entity</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.fullName} (NID: {c.nationalId || 'None'})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Council Assignment & Fees */}
        <div className="glass-panel p-lg rounded-xl flex flex-col gap-md">
          <div className="flex items-center gap-sm mb-4 border-b border-white/10 pb-2">
            <span className="material-symbols-outlined text-primary">person_search</span>
            <h3 className="font-headline-md text-headline-md font-bold text-on-surface">Council Assignment &amp; Budget</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter text-xs">
            {/* Lead Counsel */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Assigned Lead Attorney</label>
              <select 
                value={assignedLawyerId}
                onChange={(e) => setAssignedLawyerId(e.target.value)}
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="">Unassigned</option>
                {lawyers.map(l => (
                  <option key={l.id} value={l.id}>{l.name} (QC Counsel)</option>
                ))}
              </select>
            </div>

            {/* Total Contracted Fees */}
            <div className="space-y-xs">
              <label className="font-label-md text-on-surface-variant uppercase tracking-wider block">Contracted Matter Budget Fees ($) *</label>
              <input 
                type="number"
                step="0.01"
                min="0"
                value={totalFees}
                onChange={(e) => setTotalFees(e.target.value)}
                placeholder="e.g. 50000.00"
                className="w-full bg-surface-container border border-white/10 rounded p-sm text-on-surface focus:outline-none focus:border-primary"
                required
              />
            </div>
          </div>
        </div>

        {/* Action Footer */}
        <div className="flex items-center justify-between pt-lg border-t border-white/5 text-xs font-bold uppercase tracking-wider">
          <Link 
            to="/cases" 
            className="px-6 py-2.5 rounded border border-white/20 text-on-surface hover:bg-white/5 transition-all"
          >
            Cancel Draft
          </Link>
          <button 
            type="submit"
            disabled={loading}
            className="px-10 py-3 bg-primary text-on-primary-fixed font-bold rounded shadow-[0_0_20px_rgba(242,202,80,0.3)] hover:scale-[1.02] active:scale-95 transition-all"
          >
            {loading ? 'Processing...' : 'Register Matter'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default CaseForm;
