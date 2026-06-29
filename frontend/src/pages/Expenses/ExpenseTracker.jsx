import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const ExpenseTracker = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const [expenses, setExpenses] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [showLogModal, setShowLogModal] = useState(false);
  const [caseId, setCaseId] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Court Fees');
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const fetchExpenses = async () => {
    try {
      const response = await apiFetch('/expenses');
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses);
      }
    } catch (err) {
      console.error(err);
      setError('Connection failed.');
    }
  };

  const fetchCases = async () => {
    try {
      const response = await apiFetch('/cases?limit=100');
      if (response.ok) {
        const data = await response.json();
        setCases(data.cases);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchExpenses(), fetchCases()]);
      setLoading(false);
    };
    init();
  }, []);

  const handleLogExpense = async (e) => {
    e.preventDefault();
    setFormMsg('');
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      setFormMsg('Please enter a valid amount.');
      return;
    }

    try {
      const response = await apiFetch('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          caseId: caseId ? parseInt(caseId) : null,
          amount: amt,
          category,
          description,
          expenseDate: expenseDate || new Date().toISOString().split('T')[0]
        })
      });
      const data = await response.json();
      if (response.ok) {
        setFormMsg('Expense logged.');
        setAmount('');
        setDescription('');
        setCaseId('');
        setExpenseDate('');
        setShowLogModal(false);
        fetchExpenses();
      } else {
        setFormMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setFormMsg('Failed to record expense.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Opening expense ledger...</p>
      </div>
    );
  }

  // Calculate Operational Metrics
  const totalBurn = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const monthlyBurn = expenses
    .filter(e => e.expenseDate.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const getCategoryBadge = (cat) => {
    if (cat === 'Court Fees') {
      return (
        <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold text-[10px] uppercase">
          <span className="material-symbols-outlined text-[12px] mr-1">gavel</span> Court Fees
        </div>
      );
    }
    if (cat === 'Office Rent') {
      return (
        <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400 font-bold text-[10px] uppercase">
          <span className="material-symbols-outlined text-[12px] mr-1">domain</span> Office Rent
        </div>
      );
    }
    if (cat === 'Transport') {
      return (
        <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-[10px] uppercase">
          <span className="material-symbols-outlined text-[12px] mr-1">directions_car</span> Transport
        </div>
      );
    }
    return (
      <div className="inline-flex items-center gap-xs px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-[10px] uppercase">
        <span className="material-symbols-outlined text-[12px] mr-1">psychology</span> Tech Suite
      </div>
    );
  };

  return (
    <div className="space-y-lg max-w-[1400px] mx-auto text-xs sm:text-sm">
      
      {/* Top Title */}
      <div className="flex justify-between items-end flex-wrap gap-md">
        <div>
          <h3 className="font-headline-lg text-headline-lg text-on-surface uppercase font-black">Expense Ledger</h3>
          <p className="text-on-surface-variant font-body-md mt-1">Real-time overview of practice-wide operational outlays.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowLogModal(true)}
            className="bg-primary hover:bg-primary/90 text-on-primary-fixed px-6 py-2.5 rounded font-bold transition-all text-xs uppercase tracking-wider shadow-lg"
          >
            Log New Outlay
          </button>
        </div>
      </div>

      {/* Summary Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="glass-panel p-md rounded flex flex-col justify-between group transition-all duration-500">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Monthly Burn Rate</p>
            <h2 className="font-headline-lg text-headline-lg text-primary font-black">${monthlyBurn.toLocaleString()}</h2>
          </div>
          <div className="mt-lg">
            <div className="w-full bg-white/5 h-1 mt-2 rounded-full overflow-hidden">
              <div className="bg-primary h-full" style={{ width: '60%' }}></div>
            </div>
            <p className="text-[10px] uppercase text-outline mt-2">Active Calendar Month Burn</p>
          </div>
        </div>

        <div className="glass-panel p-md rounded flex flex-col justify-between group transition-all duration-500">
          <div>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Total Year-To-Date Cost</p>
            <h2 className="font-headline-lg text-headline-lg text-on-surface font-black">${totalBurn.toLocaleString()}</h2>
          </div>
          <div className="mt-lg">
            <p className="text-[10px] uppercase text-outline mt-2">Practice Operating Expense</p>
          </div>
        </div>

        <div className="glass-panel p-md rounded relative overflow-hidden group">
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-1">Reserve Liquidity</p>
              <h2 className="font-headline-lg text-headline-lg text-primary font-black">4.8x</h2>
            </div>
            <p className="text-[10px] uppercase text-outline mt-2">Threshold maintained</p>
          </div>
        </div>
      </section>

      {/* Table Section */}
      <section className="glass-panel rounded overflow-hidden">
        <div className="p-md border-b border-primary/20 flex justify-between items-center bg-primary/5">
          <h3 className="font-label-md text-label-md text-primary font-bold uppercase tracking-widest">Categorized Expenses</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest text-[10px]">
              <tr>
                <th className="px-md py-4">Transaction Date</th>
                <th className="px-md py-4">Description</th>
                <th className="px-md py-4">Category</th>
                <th className="px-md py-4 text-right">Amount</th>
                <th className="px-md py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-on-surface-variant">
              {expenses.map(e => (
                <tr key={e.id} className="hover:bg-white/10 transition-colors group">
                  <td className="px-md py-5 border-l-4 border-transparent group-hover:border-primary">
                    <span className="font-bold text-on-surface">{new Date(e.expenseDate).toLocaleDateString()}</span>
                  </td>
                  <td className="px-md py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-on-surface">{e.description}</span>
                      {e.case && <span className="text-[10px] text-on-surface-variant uppercase">Case: {e.case.title}</span>}
                    </div>
                  </td>
                  <td className="px-md py-5">{getCategoryBadge(e.category)}</td>
                  <td className="px-md py-5 text-right font-bold text-on-surface">
                    ${parseFloat(e.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-md py-5">
                    <span className="bg-primary/20 text-primary border border-primary/50 text-[10px] font-black uppercase px-2 py-0.5 rounded tracking-tighter">Approved</span>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-md py-8 text-center text-outline uppercase text-xs">No expenses currently logged.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-background/85 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg p-6 rounded bg-surface-container-low border border-primary/20">
            <h3 className="font-headline-sm text-sm text-primary uppercase font-bold border-b border-white/15 pb-2 mb-4">Log Administrative Outflow</h3>
            {formMsg && <div className="p-xs mb-md bg-white/5 border border-primary/20 text-primary text-xs rounded">{formMsg}</div>}
            <form onSubmit={handleLogExpense} className="space-y-sm text-xs">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Expense Amount ($) *</label>
                <input 
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="250.00"
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Outlay Category *</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                >
                  <option value="Court Fees">Court Fees</option>
                  <option value="Office Rent">Office Rent</option>
                  <option value="Transport">Transport</option>
                  <option value="Tech Suite">Tech Suite</option>
                </select>
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Description Brief *</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="AI Discovery SaaS, Travel transfer..."
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                  required
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Associated Matter File (Optional)</label>
                <select 
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                >
                  <option value="">No associated case</option>
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Transaction Date</label>
                <input 
                  type="date" 
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                <button type="button" onClick={() => setShowLogModal(false)} className="bg-white/5 border border-white/10 text-on-surface font-label-md px-4 py-2 rounded">Cancel</button>
                <button type="submit" className="bg-primary text-on-primary-fixed font-label-md px-6 py-2 rounded">Commit Outlay</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ExpenseTracker;
