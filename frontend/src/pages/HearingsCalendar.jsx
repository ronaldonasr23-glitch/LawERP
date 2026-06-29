import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const HearingsCalendar = () => {
  const { apiFetch } = useContext(AuthContext);
  const [hearings, setHearings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Month navigation (Defaults to Current Date)
  const [currentDate, setCurrentDate] = useState(new Date());

  const fetchHearings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch('/hearings');
      if (response.ok) {
        const data = await response.json();
        setHearings(data.hearings);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve calendar schedule.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to backend calendar service failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHearings();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined text-[36px] text-primary animate-spin">sync</span>
        <p className="mt-2 text-outline text-xs uppercase tracking-widest">Opening schedule calendar...</p>
      </div>
    );
  }

  // Calendar logic helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // First day of current month (day of week: 0 = Sun, 1 = Mon ... 6 = Sat)
  // We want Monday as the first column, so shift: (day + 6) % 7
  const firstDayOfMonthRaw = new Date(year, month, 1).getDay();
  const firstDayIndex = firstDayOfMonthRaw === 0 ? 6 : firstDayOfMonthRaw - 1;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Calendar cells builder
  const cells = [];

  // 1. Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    cells.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      dateString: new Date(year, month - 1, daysInPrevMonth - i).toISOString().split('T')[0]
    });
  }

  // 2. Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    cells.push({
      day: i,
      isCurrentMonth: true,
      dateString: new Date(year, month, i).toISOString().split('T')[0]
    });
  }

  // 3. Next month leading days to complete grid (multiples of 7)
  const remaining = 42 - cells.length;
  for (let i = 1; i <= remaining; i++) {
    cells.push({
      day: i,
      isCurrentMonth: false,
      dateString: new Date(year, month + 1, i).toISOString().split('T')[0]
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Find hearings for a specific date cell
  const getHearingsForDate = (dateStr) => {
    return hearings.filter(h => h.hearingDate.startsWith(dateStr));
  };

  // Upcoming priorities sorting
  const upcomingHearings = [...hearings]
    .filter(h => new Date(h.hearingDate) >= new Date())
    .sort((a, b) => new Date(a.hearingDate) - new Date(b.hearingDate));

  return (
    <div className="flex flex-col lg:flex-row gap-gutter max-w-[1400px] mx-auto text-xs sm:text-sm">
      
      {/* Calendar Grid Container */}
      <div className="flex-grow glass-panel rounded overflow-hidden flex flex-col">
        {/* Calendar Header */}
        <div className="p-md flex justify-between items-center border-b border-white/10 bg-primary/5">
          <div>
            <h2 className="font-headline-lg text-headline-lg text-primary font-black uppercase">
              {monthNames[month]} {year}
            </h2>
            <p className="font-label-md text-label-md text-on-surface-variant uppercase font-bold tracking-wider">
              {hearings.length} Scheduled Matters
            </p>
          </div>
          <div className="flex gap-sm">
            <button onClick={handlePrevMonth} className="p-2 rounded hover:bg-white/5 text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">chevron_left</span>
            </button>
            <button onClick={handleToday} className="px-4 py-2 rounded bg-white/5 text-on-surface border border-white/10 font-label-md text-label-md font-bold uppercase tracking-wider text-xs">
              Today
            </button>
            <button onClick={handleNextMonth} className="p-2 rounded hover:bg-white/5 text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 border-b border-white/10 bg-white/5 font-label-md text-label-md text-on-surface-variant uppercase tracking-widest text-center text-[10px] py-3">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
          <div>Sun</div>
        </div>

        {/* Grid Cells */}
        <div className="grid grid-cols-7 flex-grow divide-x divide-y divide-white/5">
          {cells.map((cell, idx) => {
            const dateHearings = getHearingsForDate(cell.dateString);
            const isToday = cell.dateString === new Date().toISOString().split('T')[0];

            return (
              <div 
                key={idx} 
                className={`p-2 min-h-[100px] transition-all hover:bg-white/5 select-none ${
                  cell.isCurrentMonth ? 'text-on-surface' : 'text-on-surface-variant opacity-30'
                } ${isToday ? 'bg-primary/5 ring-1 ring-inset ring-primary/30' : ''}`}
              >
                <div className="flex justify-between items-center">
                  <span className={`text-[10px] font-bold ${isToday ? 'bg-primary text-on-primary w-5 h-5 rounded-full flex items-center justify-center' : ''}`}>
                    {cell.day}
                  </span>
                </div>
                
                {/* Matters on this day */}
                <div className="mt-2 space-y-1">
                  {dateHearings.map(h => (
                    <Link 
                      key={h.id} 
                      to={`/cases/${h.caseId}`}
                      className="block p-1 bg-primary/20 rounded border-l-2 border-primary text-[9px] leading-tight hover:bg-primary/35 transition-all text-on-surface truncate"
                      title={`${h.case?.title || 'Court'}: ${h.notes || 'No notes'}`}
                    >
                      <p className="font-bold truncate">{h.case?.title || 'Court Session'}</p>
                      <p className="opacity-75 font-mono truncate">{new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Sidebar */}
      <aside className="w-full lg:w-80 flex flex-col gap-gutter">
        {/* Upcoming Priorities */}
        <section className="glass-panel rounded p-md flex flex-col gap-md">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary">priority_high</span>
            <h3 className="font-label-md text-label-md uppercase tracking-wider text-primary">Upcoming Priorities</h3>
          </div>
          <div className="space-y-sm custom-scrollbar max-h-96 overflow-y-auto pr-xs text-xs">
            {upcomingHearings.slice(0, 5).map(h => (
              <div key={h.id} className="p-3 bg-white/5 rounded border border-primary/20 hover:border-primary/50 transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <span className="bg-primary/20 text-primary text-[9px] px-2 py-0.5 font-bold rounded">HIGH</span>
                  <span className="text-on-surface-variant text-[9px] font-bold">
                    {new Date(h.hearingDate).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="font-semibold text-on-surface">{h.case?.title}</h4>
                <p className="text-[10px] text-on-surface-variant uppercase mt-1">Court: {h.case?.courtName}</p>
                <p className="text-[10px] text-primary mt-2 font-bold uppercase">Time: {new Date(h.hearingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            ))}
            {upcomingHearings.length === 0 && (
              <p className="text-center py-4 text-outline uppercase text-[10px]">No upcoming hearings.</p>
            )}
          </div>
        </section>

        {/* Primary Venue map representation */}
        <div className="glass-panel rounded overflow-hidden h-44 relative">
          <div className="absolute inset-0 z-0 bg-primary/5 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-6xl opacity-20">gavel</span>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-surface-dim to-transparent z-10"></div>
          <div className="absolute bottom-md left-md right-md z-20 text-xs">
            <div className="flex items-center gap-xs text-primary mb-1">
              <span className="material-symbols-outlined text-sm">location_on</span>
              <span className="font-label-sm text-label-sm uppercase font-bold tracking-wider text-[9px]">Location venue</span>
            </div>
            <h4 className="font-bold text-on-surface">Federal District Court</h4>
            <p className="text-on-surface-variant text-[10px]">100 Centre St, New York, NY</p>
          </div>
        </div>
      </aside>

    </div>
  );
};

export default HearingsCalendar;
