import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const FinancialOverview = () => {
  const { apiFetch } = useContext(AuthContext);
  const [financials, setFinancials] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadFinancials = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiFetch('/financials');
        if (response.ok) {
          const data = await response.json();
          setFinancials(data);
        } else {
          const data = await response.json();
          setError(data.error || 'Failed to retrieve financial metrics.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to connect to backend service.');
      } finally {
        setLoading(false);
      }
    };
    loadFinancials();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Compiling financials...</p>
      </div>
    );
  }

  if (error || !financials) {
    return (
      <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
        {error || 'Financial metrics are not available.'}
      </div>
    );
  }

  const { summary, records } = financials;
  const totalFees = parseFloat(summary.totalInvoiced || 0);
  const totalCollected = parseFloat(summary.totalCollected || 0);
  const totalReceivables = parseFloat(summary.totalReceivables || 0);
  const realizationRate = parseFloat(summary.collectionRate || 0);

  return (
    <div className="space-y-gutter max-w-[1400px] mx-auto text-xs sm:text-sm">
      
      {/* Page Title Area */}
      <div className="flex justify-between items-end">
        <div>
          <h3 className="font-headline-lg text-headline-lg text-on-surface">Financial Ledger</h3>
          <p className="text-on-surface-variant font-body-md mt-1">Real-time overview of practice-wide billing and collections.</p>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {/* Total Fees */}
        <div className="glass-panel p-8 gold-border gold-glow relative overflow-hidden group rounded">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl text-primary font-bold">payments</span>
          </div>
          <p className="text-label-md font-label-md uppercase tracking-[0.2em] text-on-surface-variant">Practice Total Fees</p>
          <h4 className="font-headline-xl text-headline-xl text-primary mt-4 tracking-tight tabular-nums">
            ${totalFees.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <div className="flex items-center gap-2 mt-4 text-emerald-400 font-label-md text-label-md">
            <span className="material-symbols-outlined text-[16px]">trending_up</span>
            <span>Accrued Contracts</span>
          </div>
        </div>

        {/* Amount Paid */}
        <div className="glass-panel p-8 relative overflow-hidden group rounded">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant">verified_user</span>
          </div>
          <p className="text-label-md font-label-md uppercase tracking-[0.2em] text-on-surface-variant">Amount Received</p>
          <h4 className="font-headline-xl text-headline-xl text-on-surface mt-4 tracking-tight tabular-nums">
            ${totalCollected.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <div className="w-full bg-white/5 h-1.5 mt-6 rounded-full overflow-hidden">
            <div className="bg-primary h-full" style={{ width: `${realizationRate}%`, boxShadow: '0 0 10px rgba(242, 202, 80, 0.5)' }}></div>
          </div>
          <p className="text-[10px] text-on-surface-variant mt-2 font-bold uppercase tracking-widest text-right">
            {realizationRate}% Realization Rate
          </p>
        </div>

        {/* Remaining Balance */}
        <div className="glass-panel p-8 relative overflow-hidden group rounded">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant">hourglass_empty</span>
          </div>
          <p className="text-label-md font-label-md uppercase tracking-[0.2em] text-on-surface-variant">Accounts Receivable</p>
          <h4 className="font-headline-xl text-headline-xl text-on-surface mt-4 tracking-tight tabular-nums">
            ${totalReceivables.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <div className="flex items-center gap-2 mt-4 text-primary font-label-md text-label-md">
            <span className="material-symbols-outlined text-[16px]">schedule</span>
            <span>Outstanding Mandates</span>
          </div>
        </div>
      </div>

      {/* Transaction Table Section */}
      <div className="glass-panel overflow-hidden rounded">
        <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
          <h5 className="font-label-md text-label-md uppercase tracking-widest font-bold text-primary">Invoicing &amp; Installments Registry</h5>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-[10px] uppercase font-bold tracking-widest text-on-surface-variant">
                <th className="px-8 py-4">Installment UID</th>
                <th className="px-8 py-4">Client Case Entity</th>
                <th className="px-8 py-4">Date Logged</th>
                <th className="px-8 py-4 text-right">Paid Amount</th>
                <th className="px-8 py-4 text-center">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-on-surface-variant">
              {records.map(rec => (
                <tr key={rec.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-8 py-6 font-bold text-primary font-label-md text-label-md">AE-PAY-#{rec.id}</td>
                  <td className="px-8 py-6">
                    <div className="font-body-md font-semibold text-on-surface hover:underline">
                      <Link to={`/cases/${rec.caseId}`}>{rec.case?.title}</Link>
                    </div>
                    <div className="text-[10px] text-on-surface-variant uppercase">Client: {rec.case?.client?.fullName}</div>
                  </td>
                  <td className="px-8 py-6 text-body-sm">{new Date(rec.createdAt).toLocaleDateString()}</td>
                  <td className="px-8 py-6 text-right font-headline-md text-headline-md font-bold text-primary">
                    ${parseFloat(rec.paidAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className="inline-block px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded text-[9px] font-bold uppercase tracking-widest">
                      {rec.paymentStatus || 'Paid'}
                    </span>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-8 text-center text-outline uppercase text-xs">No transactions currently registered in ledger.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Revenue Forecast and Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter">
        <div className="lg:col-span-2 glass-panel p-8 rounded">
          <div className="flex justify-between items-center mb-8">
            <h5 className="font-label-md text-label-md uppercase tracking-widest font-bold text-on-surface">Revenue Forecast</h5>
          </div>
          <div className="h-64 flex items-end justify-between gap-4">
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-full bg-primary/20 h-32 rounded-t transition-all hover:bg-primary/40 relative group"></div>
              <span className="text-[10px] text-on-surface-variant uppercase font-bold">Jun</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-full bg-primary/20 h-40 rounded-t transition-all hover:bg-primary/40 relative group"></div>
              <span className="text-[10px] text-on-surface-variant uppercase font-bold">Jul</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-full bg-primary/20 h-24 rounded-t transition-all hover:bg-primary/40 relative group"></div>
              <span className="text-[10px] text-on-surface-variant uppercase font-bold">Aug</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-full bg-primary h-48 rounded-t transition-all hover:brightness-110 relative group"></div>
              <span className="text-[10px] text-primary uppercase font-bold">Sep</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-full bg-primary/20 h-52 rounded-t transition-all hover:bg-primary/40 relative group"></div>
              <span className="text-[10px] text-on-surface-variant uppercase font-bold">Oct</span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-8 rounded">
          <h5 className="font-label-md text-label-md uppercase tracking-widest font-bold text-on-surface mb-8">Recent Collections</h5>
          <div className="space-y-6 text-xs">
            {records.slice(0, 3).map(rec => (
              <div key={rec.id} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-on-surface">Payment logged</p>
                  <p className="text-[10px] text-on-surface-variant">Installment #{rec.id}</p>
                </div>
                <span className="text-primary font-bold tabular-nums">+${parseFloat(rec.paidAmount).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default FinancialOverview;
