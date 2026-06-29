import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const DocumentVault = () => {
  const { user, apiFetch, token, API_URL } = useContext(AuthContext);
  const [documents, setDocuments] = useState([]);
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Upload state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadMsg, setUploadMsg] = useState('');

  const fetchDocuments = async () => {
    try {
      const response = await apiFetch(`/documents?search=${search}`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to retrieve vault catalog.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to Vault service failed.');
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
    const timer = setTimeout(() => {
      fetchDocuments();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchCases();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadMsg('');
    if (!uploadFile) {
      setUploadMsg('Please choose a file.');
      return;
    }
    if (!selectedCaseId) {
      setUploadMsg('Please select an associated case.');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadFile);

    try {
      const response = await fetch(`${API_URL}/cases/${selectedCaseId}/documents`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (response.ok) {
        setUploadMsg('Document uploaded.');
        setUploadFile(null);
        setSelectedCaseId('');
        setShowUploadModal(false);
        fetchDocuments();
      } else {
        setUploadMsg(`Error: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      setUploadMsg('Upload failed.');
    }
  };

  const handleDownloadFile = async (docId, fileName) => {
    try {
      const response = await apiFetch(`/documents/${docId}/download`);
      if (!response.ok) {
        alert('Download failed.');
        return;
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Secure download connection failed.');
    }
  };

  // Calculations
  const pdfDocs = documents.filter(d => d.fileType?.toLowerCase() === 'application/pdf');
  const imgDocs = documents.filter(d => d.fileType?.toLowerCase().startsWith('image/'));

  return (
    <div className="flex flex-col lg:flex-row gap-gutter max-w-[1400px] mx-auto text-xs sm:text-sm">
      
      {/* Left Filtering Sidebar */}
      <aside className="w-full lg:w-72 flex flex-col gap-md">
        <div className="glass-panel p-md rounded flex flex-col gap-md">
          <div>
            <h3 className="font-label-md text-label-md text-primary uppercase tracking-widest mb-md">Quick Access</h3>
            <ul className="flex flex-col gap-xs">
              <li>
                <button className="w-full flex items-center gap-sm px-sm py-2 rounded bg-primary/10 text-primary font-medium text-body-sm transition-colors text-left">
                  <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>history</span>
                  Recently Accessed
                </button>
              </li>
            </ul>
          </div>
          <div className="h-px bg-white/5"></div>
          <div>
            <h3 className="font-label-md text-label-md text-primary uppercase tracking-widest mb-md">Security Clearance</h3>
            <ul className="flex flex-col gap-xs text-xs text-on-surface-variant">
              <li className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-2 h-2 rounded-full bg-error"></span>
                  <span>Top Secret</span>
                </div>
                <span className="opacity-50">L5</span>
              </li>
              <li className="flex items-center justify-between">
                <div className="flex items-center gap-sm">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span>Confidential</span>
                </div>
                <span className="opacity-50">L3</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Storage Bar */}
        <div className="glass-panel p-md rounded flex flex-col gap-sm">
          <div className="flex justify-between items-center text-xs">
            <span className="text-label-sm font-label-sm uppercase tracking-widest text-on-surface-variant">Vault Usage</span>
            <span className="font-bold text-primary">82%</span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full" style={{ width: '82%', boxShadow: '0 0 10px #f2ca50' }}></div>
          </div>
          <p className="text-[10px] text-on-surface-variant opacity-60">41.2 GB of 50.0 GB remaining</p>
        </div>
      </aside>

      {/* Main Repository Area */}
      <section className="flex-1 flex flex-col gap-md">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-md">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface font-bold uppercase">The Vault</h2>
            <p className="text-body-sm text-on-surface-variant">Manage and secure your critical legal documentation.</p>
          </div>
          <div className="flex items-center gap-sm flex-wrap w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60 group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded pl-12 pr-4 py-2 text-xs focus:outline-none text-on-surface placeholder-on-surface-variant/40" 
                placeholder="Search file names..." 
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="bg-primary text-on-primary-fixed px-6 py-2.5 rounded font-bold transition-all text-xs uppercase tracking-wider"
            >
              Upload Brief
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
            {error}
          </div>
        )}

        {/* Folders Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
          <div className="glass-panel p-md rounded group relative overflow-hidden">
            <div className="flex items-start justify-between mb-lg">
              <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>folder</span>
            </div>
            <h4 className="font-bold text-body-md text-on-surface mb-xs">Legal Briefs</h4>
            <p className="text-label-sm text-on-surface-variant opacity-70">{pdfDocs.length} PDF Files</p>
          </div>
          <div className="glass-panel p-md rounded group relative overflow-hidden">
            <div className="flex items-start justify-between mb-lg">
              <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>folder</span>
            </div>
            <h4 className="font-bold text-body-md text-on-surface mb-xs">Exhibit Media</h4>
            <p className="text-label-sm text-on-surface-variant opacity-70">{imgDocs.length} Image Files</p>
          </div>
          <div className="glass-panel p-md rounded group relative overflow-hidden">
            <div className="flex items-start justify-between mb-lg">
              <span className="material-symbols-outlined text-[48px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>folder</span>
            </div>
            <h4 className="font-bold text-body-md text-on-surface mb-xs">All Attachments</h4>
            <p className="text-label-sm text-on-surface-variant opacity-70">{documents.length} Files Total</p>
          </div>
        </div>

        {/* Files Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-md pb-md">
          {loading ? (
            <div className="col-span-full text-center py-lg text-outline uppercase">Scanning vault archives...</div>
          ) : documents.length > 0 ? (
            documents.map(doc => (
              <div 
                key={doc.id} 
                onClick={() => handleDownloadFile(doc.id, doc.fileName)}
                className="glass-panel p-md group border-l-2 border-l-primary/60 rounded flex flex-col justify-between cursor-pointer hover:border-primary/50 hover:bg-white/5 transition-all min-h-[160px]"
              >
                <div>
                  <div className="flex items-start justify-between mb-md">
                    <div className="w-10 h-12 bg-white/5 border border-white/10 rounded flex items-center justify-center relative overflow-hidden">
                      <span className="material-symbols-outlined text-primary text-xl">description</span>
                    </div>
                    <span className="px-1.5 py-0.5 bg-primary/10 text-primary text-[8px] font-black rounded uppercase">Brief</span>
                  </div>
                  <h4 className="font-bold text-body-sm text-on-surface truncate" title={doc.fileName}>{doc.fileName}</h4>
                  {doc.case && <p className="text-[9px] text-primary uppercase mt-1 line-clamp-1">Case: {doc.case.title}</p>}
                </div>
                <p className="text-[10px] text-on-surface-variant opacity-70 mt-4">
                  {new Date(doc.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-lg text-outline uppercase">Vault folder is empty.</div>
          )}
        </div>

        {/* Bottom Status bar */}
        <div className="glass-panel h-20 rounded flex items-center px-md gap-lg overflow-x-auto scrollbar-hide text-xs text-on-surface-variant">
          <div className="flex items-center gap-sm shrink-0">
            <span className="material-symbols-outlined text-primary">verified_user</span>
            <p>Virus scan completed. Files secure.</p>
          </div>
          <div className="h-10 w-px bg-white/5"></div>
          <div className="flex items-center gap-sm shrink-0">
            <span className="material-symbols-outlined">gpp_good</span>
            <p>AES-256 military-grade encryption locks active.</p>
          </div>
        </div>
      </section>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-background/85 z-50 flex items-center justify-center p-6 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg p-6 rounded bg-surface-container-low border border-primary/20">
            <h3 className="font-headline-sm text-sm text-primary uppercase font-bold border-b border-white/15 pb-2 mb-4">Secure Brief Upload</h3>
            {uploadMsg && <div className="p-xs mb-md bg-white/5 border border-primary/20 text-primary text-xs rounded">{uploadMsg}</div>}
            <form onSubmit={handleUpload} className="space-y-sm text-xs">
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Choose File *</label>
                <input 
                  type="file" 
                  onChange={(e) => setUploadFile(e.target.files[0])}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded w-full"
                  required
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Associate Case File *</label>
                <select 
                  value={selectedCaseId} 
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  className="bg-surface-container border border-white/10 p-2 text-on-surface rounded focus:outline-none w-full"
                  required
                >
                  <option value="">Select Case</option>
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-sm pt-md border-t border-white/10">
                <button type="button" onClick={() => setShowUploadModal(false)} className="bg-white/5 border border-white/10 text-on-surface font-label-md px-4 py-2 rounded">Cancel</button>
                <button type="submit" className="bg-primary text-on-primary-fixed font-label-md px-6 py-2 rounded">Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DocumentVault;
