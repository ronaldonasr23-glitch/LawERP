import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const ExpenseTracker = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalExpenses: '0.00', count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New Expense form states
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('court fees'); // default
  const [formLoading, setFormLoading] = useState(false);
  const [formMsg, setFormMsg] = useState('');

  const fetchExpenses = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/expenses');
      if (response.ok) {
        const data = await response.json();
        setExpenses(data.expenses);
        setSummary(data.summary);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve firm expense sheets.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg('');
    const amt = parseFloat(amount);
    if (!title || isNaN(amt) || amt <= 0 || !category) {
      setFormMsg('Please provide a valid title, category and positive amount.');
      return;
    }

    setFormLoading(true);
    try {
      const response = await apiFetch('/expenses', {
        method: 'POST',
        body: JSON.stringify({
          title,
          amount: amt,
          category
        })
      });
      const data = await response.json();
      if (response.ok) {
        setFormMsg('Expense logged and attributed.');
        setTitle('');
        setAmount('');
        fetchExpenses();
      } else {
        setFormMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setFormMsg('Failed to log expense.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="space-y-md">
      {/* Title */}
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">Administrative Expense Tracker</h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">Log office utilities rent, filing costs, and high court transportation receipts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        
        {/* Logger form */}
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base h-fit">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Log Firm Expense</h3>
          
          {formMsg && (
            <div className="p-xs bg-white/5 border border-primary/30 text-primary text-[11px] uppercase rounded">
              {formMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-sm">
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Expense Item / Title *</label>
              <input 
                type="text"
                placeholder="E.g., High Court Transit (London)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={formLoading}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-sm">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Amount ($) *</label>
                <input 
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="85.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                  disabled={formLoading}
                  required
                />
              </div>

              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="bg-surface-container border border-white/10 p-[9px] text-xs text-on-surface rounded focus:outline-none"
                  disabled={formLoading}
                  required
                >
                  <option value="court fees">Court Filing</option>
                  <option value="rent">Office Rent</option>
                  <option value="travel">Transportation</option>
                  <option value="utilities">Office Supplies</option>
                </select>
              </div>
            </div>

            <button 
              type="submit"
              disabled={formLoading}
              className="w-full bg-primary text-on-primary py-2.5 font-label-md text-[10px] uppercase tracking-wider font-bold btn-hover mt-md"
            >
              {formLoading ? 'Logging...' : 'Commit Outflow'}
            </button>
          </form>
        </div>

        {/* Expenses List */}
        <div className="lg:col-span-2 glass-panel p-md border border-primary/10 rounded flex flex-col gap-base min-h-[300px]">
          <div className="flex justify-between items-center border-b border-white/10 pb-2">
            <h3 className="font-label-md text-xs uppercase tracking-wider text-primary">Expense Accounts Ledger</h3>
            <span className="text-xs text-on-surface-variant uppercase font-bold">Total: <span className="text-error font-black">${parseFloat(summary.totalExpenses).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 font-label-md text-outline uppercase py-2">
                  <th className="py-2 text-[10px]">Expense Particulars</th>
                  <th className="py-2 text-[10px]">Category</th>
                  <th className="py-2 text-[10px]">Logged By</th>
                  <th className="py-2 text-[10px]">Date</th>
                  <th className="py-2 text-right text-[10px]">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-body-sm text-on-surface-variant">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-md text-center text-outline uppercase">Retrieving outflows...</td>
                  </tr>
                ) : expenses.length > 0 ? (
                  expenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2 font-bold text-on-surface">{exp.title}</td>
                      <td className="py-2 capitalize">{exp.category}</td>
                      <td className="py-2">{exp.logger?.name || '—'}</td>
                      <td className="py-2">{new Date(exp.createdAt).toLocaleDateString()}</td>
                      <td className="py-2 text-right text-error font-semibold">-${parseFloat(exp.amount).toFixed(2)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-lg text-center text-outline uppercase">No firm outflows recorded.</td>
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

export default ExpenseTracker;
