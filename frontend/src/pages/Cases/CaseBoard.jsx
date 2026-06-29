import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const CaseBoard = () => {
  const { user, apiFetch } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // States
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all'); // all, open, postponed, closed
  const [courtFilter, setCourtFilter] = useState('all'); // all, supreme, high, district
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchCases = async () => {
    setLoading(true);
    setError(null);
    try {
      const statusParam = statusFilter !== 'all' ? `&status=${statusFilter}` : '';
      const courtParam = courtFilter !== 'all' ? `&court=${courtFilter}` : '';
      const response = await apiFetch(`/cases?search=${search}&page=${page}&limit=${limit}${statusParam}${courtParam}`);
      if (response.ok) {
        const data = await response.json();
        setCases(data.cases);
        setTotalPages(data.totalPages || 1);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve cases.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to database failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCases();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, courtFilter, page]);

  return (
    <section className="space-y-md">
      {/* Page Title & Stats */}
      <div className="flex flex-col gap-lg mb-xl">
        <div className="flex items-baseline gap-base">
          <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight uppercase font-black">Case Management</h2>
          <span className="text-on-surface-variant/50 font-label-md text-label-md uppercase font-bold">{cases.length} ACTIVE FILES</span>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-md">
          <div className="flex items-center gap-md flex-wrap">
            <div className="flex p-xs bg-surface-container rounded border border-primary/10 text-xs">
              <button 
                onClick={() => setStatusFilter('all')} 
                className={`px-md py-2 rounded-sm text-label-md font-bold transition-all uppercase ${statusFilter === 'all' ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                All Cases
              </button>
              <button 
                onClick={() => setStatusFilter('open')} 
                className={`px-md py-2 rounded-sm text-label-md font-bold transition-all uppercase ${statusFilter === 'open' ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Open
              </button>
              <button 
                onClick={() => setStatusFilter('postponed')} 
                className={`px-md py-2 rounded-sm text-label-md font-bold transition-all uppercase ${statusFilter === 'postponed' ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Postponed
              </button>
              <button 
                onClick={() => setStatusFilter('closed')} 
                className={`px-md py-2 rounded-sm text-label-md font-bold transition-all uppercase ${statusFilter === 'closed' ? 'bg-primary/10 text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                Closed
              </button>
            </div>

            <div className="h-8 w-[1px] bg-primary/20 hidden sm:block"></div>

            <div className="flex items-center gap-sm text-xs">
              <span className="text-label-md text-on-surface-variant font-bold uppercase">Court:</span>
              <select 
                value={courtFilter}
                onChange={(e) => setCourtFilter(e.target.value)}
                className="bg-transparent border-none text-primary text-label-md font-bold focus:ring-0 cursor-pointer focus:outline-none"
              >
                <option value="all">All Jurisdictions</option>
                <option value="supreme">Supreme Court</option>
                <option value="high">High Court</option>
                <option value="district">District Court</option>
              </select>
            </div>
          </div>

          <div className="relative w-72 group">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
            <input 
              className="bg-surface-container/50 border-none rounded-full pl-12 pr-6 py-2 w-full text-xs focus:ring-1 focus:ring-primary/50 transition-all outline-none text-on-surface placeholder-on-surface-variant/40" 
              placeholder="Search cases..." 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {error}
        </div>
      )}

      {/* Case Table Panel */}
      <div className="glass-panel rounded overflow-hidden shadow-2xl relative text-xs">
        {/* Header */}
        <div className="grid grid-cols-6 px-lg py-md border-b border-primary/20 bg-primary/5 font-label-md text-on-surface font-bold uppercase tracking-widest text-[10px]">
          <div>Case Number</div>
          <div>Client / Title</div>
          <div>Court / Category</div>
          <div>Status</div>
          <div>Assigned Counsel</div>
          <div className="text-right">Actions</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-white/10">
          {loading ? (
            <div className="text-center py-lg text-outline uppercase">Retrieving cases catalog...</div>
          ) : cases.length > 0 ? (
            cases.map(item => (
              <div 
                key={item.id} 
                onClick={() => navigate(`/cases/${item.id}`)}
                className="grid grid-cols-6 px-lg py-lg items-center glass-row hover:bg-white/5 border-l-2 border-l-transparent hover:border-l-primary transition-all duration-300 cursor-pointer text-xs"
              >
                <div className="font-mono text-primary font-bold">{item.caseNumber}</div>
                <div>
                  <p className="font-bold text-on-surface line-clamp-1">{item.title}</p>
                  <p className="text-[10px] text-on-surface-variant uppercase">{item.client?.fullName}</p>
                </div>
                <div className="text-on-surface-variant">{item.courtName} • {item.caseType}</div>
                <div>
                  <span className={`px-sm py-1 border text-[9px] font-bold rounded-full uppercase ${
                    item.status === 'open' 
                      ? 'bg-primary/10 border-primary text-primary' 
                      : item.status === 'postponed' 
                      ? 'bg-white/5 border-white/20 text-on-surface-variant' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}>
                    {item.status}
                  </span>
                </div>
                <div className="flex items-center gap-xs">
                  <span className="material-symbols-outlined text-[14px] text-primary opacity-70">gavel</span>
                  <span className="text-on-surface-variant truncate">{item.assignedLawyer?.name || 'Unassigned'}</span>
                </div>
                <div className="text-right">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/cases/${item.id}`);
                    }}
                    className="text-primary font-bold uppercase text-[10px] hover:underline"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-lg text-outline uppercase">No litigation case files found.</div>
          )}
        </div>

        {/* Footer pagination */}
        <div className="flex items-center justify-between px-lg py-md bg-white/5 border-t border-primary/10 text-[10px] uppercase font-bold text-on-surface-variant">
          <span>Page {page} of {totalPages}</span>
          <div className="flex items-center gap-base">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              className="w-8 h-8 flex items-center justify-center rounded border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button 
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              className="w-8 h-8 flex items-center justify-center rounded border border-white/10 hover:bg-white/5 disabled:opacity-30 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CaseBoard;
