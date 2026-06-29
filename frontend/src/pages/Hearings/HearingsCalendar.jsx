import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const HearingsCalendar = () => {
  const { apiFetch } = useContext(AuthContext);
  const [hearings, setHearings] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Calculate start and end of the current calendar month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const startOfMonth = new Date(year, month, 1);
  const endOfMonth = new Date(year, month + 1, 0);

  const formatISODate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const loadCalendarHearings = async () => {
    setLoading(true);
    setError(null);
    try {
      const startDate = formatISODate(startOfMonth);
      // Pad end date to capture next-month overflow in weekly views
      const padEnd = new Date(endOfMonth);
      padEnd.setDate(padEnd.getDate() + 7);
      const endDate = formatISODate(padEnd);

      const response = await apiFetch(`/hearings?startDate=${startDate}&endDate=${endDate}`);
      if (response.ok) {
        const data = await response.json();
        setHearings(data.hearings);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to sync calendar schedules.');
      }
    } catch (err) {
      console.error(err);
      setError('Database connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCalendarHearings();
  }, [currentDate]);

  // Generate calendar days
  const daysInMonth = endOfMonth.getDate();
  const startDayIndex = startOfMonth.getDay(); // 0 = Sun, 1 = Mon ...

  const calendarCells = [];
  
  // Previous month padding cells
  const prevMonthEnd = new Date(year, month, 0).getDate();
  for (let i = startDayIndex - 1; i >= 0; i--) {
    calendarCells.push({
      day: prevMonthEnd - i,
      isCurrentMonth: false,
      date: new Date(year, month - 1, prevMonthEnd - i)
    });
  }

  // Current month cells
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: true,
      date: new Date(year, month, i)
    });
  }

  // Next month padding cells
  const totalCells = 42; // 6 rows of 7 days
  const nextMonthPadding = totalCells - calendarCells.length;
  for (let i = 1; i <= nextMonthPadding; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: false,
      date: new Date(year, month + 1, i)
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="space-y-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-sm">
        <div>
          <h2 className="font-headline-md text-xl text-primary uppercase font-black">Firm Master Agenda</h2>
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Scheduled court commitments, trial calendars and hearings schedule board</p>
        </div>
        <div className="flex gap-sm">
          <button 
            onClick={handlePrevMonth}
            className="bg-white/5 border border-white/10 hover:border-primary/30 p-2 text-on-surface rounded-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] block">arrow_back_ios</span>
          </button>
          <span className="bg-surface-container-high/40 border border-white/5 px-lg py-2 text-xs font-label-md text-primary uppercase tracking-widest font-black rounded-sm flex items-center justify-center min-w-[160px]">
            {monthNames[month]} {year}
          </span>
          <button 
            onClick={handleNextMonth}
            className="bg-white/5 border border-white/10 hover:border-primary/30 p-2 text-on-surface rounded-sm transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] block">arrow_forward_ios</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {error}
        </div>
      )}

      {/* Calendar Grid */}
      <div className="glass-panel border border-primary/10 rounded flex flex-col min-h-[500px]">
        {/* Day Headers */}
        <div className="grid grid-cols-7 border-b border-white/10 bg-white/5 text-center font-label-md text-[10px] text-outline uppercase py-sm">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days Cells */}
        <div className="grid grid-cols-7 flex-1 divide-x divide-y divide-white/5 border-l border-t border-transparent bg-background/25">
          {loading ? (
            <div className="col-span-7 text-center py-xl text-xs text-outline uppercase">Syncing agenda dates...</div>
          ) : (
            calendarCells.map((cell, idx) => {
              // Find hearings matching this cell date
              const cellDateStr = formatISODate(cell.date);
              const cellHearings = hearings.filter(h => formatISODate(new Date(h.hearingDate)) === cellDateStr);

              return (
                <div 
                  key={idx} 
                  className={`min-h-[90px] p-2 flex flex-col gap-xs transition-colors hover:bg-white/5 ${
                    cell.isCurrentMonth ? 'text-on-surface' : 'text-surface-variant'
                  }`}
                >
                  {/* Date number */}
                  <span className="font-label-md text-xs font-bold self-end">{cell.day}</span>
                  
                  {/* Hearings list mapping */}
                  <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar max-h-[70px]">
                    {cellHearings.map(h => (
                      <Link 
                        key={h.id} 
                        to={`/cases/${h.caseId}`}
                        className="block text-[8px] bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary font-bold px-1.5 py-0.5 rounded truncate uppercase"
                        title={`${h.case?.title || 'Hearing'} - ${new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                      >
                        {new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {h.case?.title || 'Hearing'}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default HearingsCalendar;
