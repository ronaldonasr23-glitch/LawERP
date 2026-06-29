import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const FinancialOverview = () => {
  const { apiFetch } = useContext(AuthContext);
  const [financials, setFinancials] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const fetchFinancials = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/financials');
      if (response.ok) {
        const data = await response.json();
        setFinancials(data);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve firm financial accounts.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinancials();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Compiling firm ledgers...</p>
      </div>
    );
  }

  if (error || !financials) {
    return (
      <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
        {error}
      </div>
    );
  }

  const { summary, records = [] } = financials;

  // Filter records based on case title or case number search
  const filteredRecords = records.filter(rec => {
    const term = search.toLowerCase();
    return (
      rec.case?.title.toLowerCase().includes(term) ||
      rec.case?.caseNumber.toLowerCase().includes(term) ||
      rec.case?.client?.fullName.toLowerCase().includes(term)
    );
  });

  const chartData = [
    { name: 'Total Invoiced', amount: parseFloat(summary.totalInvoiced) },
    { name: 'Cash Collected', amount: parseFloat(summary.totalCollected) },
    { name: 'Outstanding Receivables', amount: parseFloat(summary.totalReceivables) }
  ];

  return (
    <div className="space-y-md">
      {/* Title */}
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">Firm Accounts Ledger</h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">Supervise contract billing invoices, cash flow indicators and receivables balances</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col justify-between h-28 relative overflow-hidden">
          <span className="material-symbols-outlined text-[36px] absolute right-4 top-4 text-white/5">receipt</span>
          <div>
            <p className="font-label-sm text-[10px] text-outline uppercase tracking-widest">Total Invoiced</p>
            <h3 className="text-xl font-bold text-on-surface mt-2">
              ${parseFloat(summary.totalInvoiced).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col justify-between h-28 relative overflow-hidden">
          <span className="material-symbols-outlined text-[36px] absolute right-4 top-4 text-white/5">savings</span>
          <div>
            <p className="font-label-sm text-[10px] text-outline uppercase tracking-widest">Cash Collected</p>
            <h3 className="text-xl font-bold text-primary mt-2">
              ${parseFloat(summary.totalCollected).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col justify-between h-28 relative overflow-hidden">
          <span className="material-symbols-outlined text-[36px] absolute right-4 top-4 text-white/5">pending_actions</span>
          <div>
            <p className="font-label-sm text-[10px] text-outline uppercase tracking-widest">Receivables Outstanding</p>
            <h3 className="text-xl font-bold text-error mt-2">
              ${parseFloat(summary.totalReceivables).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col justify-between h-28 relative overflow-hidden">
          <span className="material-symbols-outlined text-[36px] absolute right-4 top-4 text-white/5">query_stats</span>
          <div>
            <p className="font-label-sm text-[10px] text-outline uppercase tracking-widest">Collection Rate</p>
            <h3 className="text-xl font-bold text-emerald-400 mt-2">
              {summary.collectionRate}%
            </h3>
          </div>
        </div>
      </div>

      {/* Visual Analytics Chart */}
      <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base">
        <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Firm Ledger Chart</h3>
        <div className="h-48 mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="name" stroke="#99907c" fontSize={10} tickLine={false} />
              <YAxis stroke="#99907c" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e1f23', border: '1px solid #99907c' }}
                labelStyle={{ color: '#f2ca50', fontWeight: 'bold' }}
              />
              <Bar dataKey="amount" fill="#d4af37">
                <Cell fill="#f2ca50" />
                <Cell fill="#d4af37" />
                <Cell fill="#93000a" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Search Filter bar */}
      <div className="glass-panel p-sm border border-primary/10 rounded flex items-center bg-surface-container-low/40">
        <span className="material-symbols-outlined text-outline pr-xs text-[20px]">search</span>
        <input 
          type="text"
          placeholder="Search ledger records by case title, case number, or client name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent border-none text-sm text-on-surface placeholder:text-surface-variant w-full focus:ring-0 focus:outline-none"
        />
      </div>

      {/* General Ledger Table */}
      <div className="glass-panel border border-primary/10 rounded overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/15 bg-white/5 font-label-md text-outline uppercase tracking-wider">
              <th className="p-md text-[10px]">Case File Brief</th>
              <th className="p-md text-[10px]">Client</th>
              <th className="p-md text-[10px]">Total Fees</th>
              <th className="p-md text-[10px]">Paid Amount</th>
              <th className="p-md text-[10px]">Remaining Balance</th>
              <th className="p-md text-[10px]">Payment Status</th>
              <th className="p-md text-right text-[10px]">Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-body-sm text-on-surface-variant">
            {filteredRecords.length > 0 ? (
              filteredRecords.map(rec => (
                <tr key={rec.id} className="hover:bg-white/5 transition-colors vertical-gold-indicator">
                  <td className="p-md pl-6 font-bold text-on-surface">
                    <p>{rec.case?.title}</p>
                    <span className="text-[9px] text-outline uppercase">Ref: {rec.case?.caseNumber}</span>
                  </td>
                  <td className="p-md">{rec.case?.client?.fullName}</td>
                  <td className="p-md">${parseFloat(rec.totalFees).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className="p-md text-primary font-medium">${parseFloat(rec.paidAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className={`p-md font-medium ${parseFloat(rec.remainingAmount) > 0 ? 'text-error' : 'text-emerald-400'}`}>
                    ${parseFloat(rec.remainingAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="p-md">
                    <span className={`px-2 py-0.5 text-[8px] uppercase font-bold rounded ${
                      rec.paymentStatus === 'paid' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : rec.paymentStatus === 'partial' 
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-error-container/20 text-error border border-error/20'
                    }`}>
                      {rec.paymentStatus}
                    </span>
                  </td>
                  <td className="p-md text-right">
                    <Link 
                      to={`/cases/${rec.caseId}`}
                      className="bg-primary/10 border border-primary/30 text-primary text-[10px] px-3.5 py-1.5 uppercase font-bold rounded-sm hover:bg-primary hover:text-on-primary transition-all"
                    >
                      Case Engine
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="p-lg text-center text-outline uppercase">No ledger accounts registered.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FinancialOverview;
