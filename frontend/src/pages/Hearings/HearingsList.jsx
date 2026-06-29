import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const HearingsList = () => {
  const { apiFetch } = useContext(AuthContext);
  const [hearings, setHearings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHearingsList = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch hearings for a wide range (prev 7 days to next 30 days) to show current lists
      const start = new Date();
      start.setDate(start.getDate() - 7);
      const end = new Date();
      end.setDate(end.getDate() + 30);

      const startDate = start.toISOString().split('T')[0];
      const endDate = end.toISOString().split('T')[0];

      const response = await apiFetch(`/hearings?startDate=${startDate}&endDate=${endDate}`);
      if (response.ok) {
        const data = await response.json();
        setHearings(data.hearings);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve court schedule list.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to server failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHearingsList();
  }, []);

  return (
    <div className="space-y-md">
      {/* Title */}
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">Court Session Checklist</h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">Daily task checklist, pending judge verdicts and attorney calendars</p>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {error}
        </div>
      )}

      {/* Main Checklist Card */}
      <div className="glass-panel p-md border border-primary/10 rounded">
        <div className="divide-y divide-white/10 space-y-sm">
          {loading ? (
            <div className="text-center py-lg text-xs text-outline uppercase">Loading hearings list...</div>
          ) : hearings.length > 0 ? (
            hearings.map(item => {
              const isPast = new Date(item.hearingDate) < new Date();
              const hasVerdict = !!item.judgeDecision;

              return (
                <div key={item.id} className="py-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-md first:pt-0">
                  <div className="flex items-start gap-md">
                    {/* Status Checkbox Indicator */}
                    <div className="pt-0.5">
                      {hasVerdict ? (
                        <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                          <span className="material-symbols-outlined text-[14px] font-bold">done</span>
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded bg-white/5 border border-white/15 flex items-center justify-center text-outline">
                          <span className="material-symbols-outlined text-[14px]">schedule</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-sm">
                        <Link 
                          to={`/cases/${item.caseId}`}
                          className="font-bold text-on-surface hover:text-primary transition-colors text-sm hover:underline"
                        >
                          {item.case?.title || 'Court hearing'}
                        </Link>
                        <span className={`text-[8px] px-1 border rounded uppercase font-bold ${
                          isPast ? 'border-white/5 text-outline' : 'border-primary/20 text-primary bg-primary/5'
                        }`}>
                          {isPast ? 'Previous' : 'Upcoming'}
                        </span>
                      </div>
                      <p className="text-[10px] text-outline uppercase">
                        Ref: {item.case?.caseNumber} • Court: {item.case?.courtName}
                      </p>
                      {item.notes && <p className="text-xs text-on-surface-variant font-medium mt-1">Agenda: {item.notes}</p>}
                      {hasVerdict && (
                        <p className="text-[11px] text-emerald-400 font-medium bg-emerald-500/5 p-2 border-l border-emerald-500/20 mt-2">
                          Verdict: {item.judgeDecision}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Date & Time badges */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-sm text-right self-end sm:self-center">
                    <div>
                      <p className="font-bold text-primary text-xs uppercase">
                        {new Date(item.hearingDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-outline uppercase mt-0.5">
                        {new Date(item.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <Link 
                      to={`/cases/${item.caseId}`}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] uppercase px-2 py-1 font-bold rounded-sm tracking-wider"
                    >
                      Case Engine
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-lg text-outline text-xs uppercase">No hearings registered.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HearingsList;
