import React, { useState } from 'react';

const SystemSettings = () => {
  const [courtTypes, setCourtTypes] = useState(['General Court', 'High Court', 'Federal Appeals Court', 'Commercial Tribunal']);
  const [caseCategories, setCaseCategories] = useState(['Civil', 'Corporate', 'Criminal', 'Labor']);
  
  const [newCourt, setNewCourt] = useState('');
  const [newCat, setNewCat] = useState('');

  const [cronTime, setCronTime] = useState('08:00');
  const [cronEnabled, setCronEnabled] = useState(true);

  const addCourt = (e) => {
    e.preventDefault();
    if (newCourt && !courtTypes.includes(newCourt)) {
      setCourtTypes([...courtTypes, newCourt]);
      setNewCourt('');
    }
  };

  const addCat = (e) => {
    e.preventDefault();
    if (newCat && !caseCategories.includes(newCat)) {
      setCaseCategories([...caseCategories, newCat]);
      setNewCat('');
    }
  };

  return (
    <div className="space-y-md">
      {/* Title */}
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">Firm System Settings</h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">Configure operational metadata registers, court categories and scheduled alert protocols</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
        
        {/* Court Types Configuration */}
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Jurisdiction Court Catalog</h3>
          <ul className="space-y-xs text-xs text-on-surface-variant uppercase tracking-wide">
            {courtTypes.map((type, idx) => (
              <li key={idx} className="p-xs bg-white/5 border border-white/5 rounded flex justify-between items-center">
                <span>{type}</span>
                <button 
                  onClick={() => setCourtTypes(courtTypes.filter(t => t !== type))}
                  className="text-error hover:text-red-400 font-bold"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={addCourt} className="flex gap-sm mt-md">
            <input 
              type="text" 
              placeholder="E.g., Supreme Court"
              value={newCourt}
              onChange={(e) => setNewCourt(e.target.value)}
              className="flex-1 bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
            />
            <button type="submit" className="bg-primary text-on-primary text-xs uppercase font-bold px-md rounded-sm btn-hover">Add</button>
          </form>
        </div>

        {/* Case Categories Configuration */}
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Litigation Case Categories</h3>
          <ul className="space-y-xs text-xs text-on-surface-variant uppercase tracking-wide">
            {caseCategories.map((cat, idx) => (
              <li key={idx} className="p-xs bg-white/5 border border-white/5 rounded flex justify-between items-center">
                <span>{cat}</span>
                <button 
                  onClick={() => setCaseCategories(caseCategories.filter(c => c !== cat))}
                  className="text-error hover:text-red-400 font-bold"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={addCat} className="flex gap-sm mt-md">
            <input 
              type="text" 
              placeholder="E.g., IP Protection"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="flex-1 bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
            />
            <button type="submit" className="bg-primary text-on-primary text-xs uppercase font-bold px-md rounded-sm btn-hover">Add</button>
          </form>
        </div>

        {/* Automated alerts triggers */}
        <div className="glass-panel p-md border border-primary/10 rounded flex flex-col gap-base">
          <h3 className="font-label-md text-xs uppercase tracking-wider text-primary border-b border-white/10 pb-2">Notifications Scheduler</h3>
          <div className="space-y-sm text-xs mt-xs">
            <div className="flex justify-between items-center p-sm bg-white/5 border border-white/5 rounded">
              <span className="text-outline uppercase text-[10px]">Cron Scanner State</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={cronEnabled} 
                  onChange={() => setCronEnabled(!cronEnabled)}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-surface after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
            
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider pl-xs">Execution Time (Daily)</label>
              <input 
                type="time" 
                value={cronTime}
                onChange={(e) => setCronTime(e.target.value)}
                className="bg-surface-container border border-white/10 p-2 text-xs text-on-surface rounded focus:outline-none"
                disabled={!cronEnabled}
              />
            </div>

            <div className="p-xs bg-primary/5 border border-primary/20 text-primary uppercase text-[9px] font-bold rounded">
              * Scanner scans and flags notified hearings for next-day court schedules daily.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SystemSettings;
