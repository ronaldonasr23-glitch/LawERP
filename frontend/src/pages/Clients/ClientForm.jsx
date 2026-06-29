import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';

const ClientForm = () => {
  const { id } = useParams(); // present if editing
  const isEdit = !!id;
  const navigate = useNavigate();
  const { apiFetch } = useContext(AuthContext);

  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEdit) {
      const loadClient = async () => {
        setLoading(true);
        try {
          const response = await apiFetch(`/clients/${id}`);
          if (response.ok) {
            const data = await response.json();
            setFullName(data.client.fullName);
            setNationalId(data.client.nationalId || '');
            setPhoneNumber(data.client.phoneNumber);
            setEmail(data.client.email || '');
            setAddress(data.client.address || '');
          } else {
            const data = await response.json();
            setError(data.error || 'Failed to retrieve client data.');
          }
        } catch (err) {
          console.error(err);
          setError('Failed to fetch client details.');
        } finally {
          setLoading(false);
        }
      };
      loadClient();
    }
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName || !phoneNumber) {
      setError('Full name and phone number are required.');
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      fullName,
      nationalId: nationalId || null,
      phoneNumber,
      email: email || null,
      address: address || null
    };

    try {
      const url = isEdit ? `/clients/${id}` : '/clients';
      const method = isEdit ? 'PUT' : 'POST';
      const response = await apiFetch(url, {
        method,
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok) {
        navigate('/clients');
      } else {
        setError(data.error || 'Failed to save client details.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to server failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-md max-w-3xl">
      <div>
        <h2 className="font-headline-md text-xl text-primary uppercase font-black">
          {isEdit ? 'Modify CRM Profile' : 'Register CRM Profile'}
        </h2>
        <p className="text-xs text-on-surface-variant uppercase tracking-wider">
          {isEdit ? 'Update client metadata and contact particulars' : 'Input demographic parameters to index a new client'}
        </p>
      </div>

      {error && (
        <div className="bg-error-container/20 border border-error text-error p-sm text-xs rounded">
          {error}
        </div>
      )}

      <div className="glass-panel p-md border border-primary/10 rounded">
        <form onSubmit={handleSubmit} className="space-y-md">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
            {/* Full Name */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Full Name *</label>
              <input 
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sir Reginald Thorne"
                className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                disabled={loading}
                required
              />
            </div>

            {/* National ID */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">National ID / Passport ID</label>
              <input 
                type="text"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="NID-998822"
                className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                disabled={loading}
              />
            </div>

            {/* Phone */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Phone Number *</label>
              <input 
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1-555-1234"
                className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                disabled={loading}
                required
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-xs">
              <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Professional Email</label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reginald@thorne.co"
                className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
                disabled={loading}
              />
            </div>
          </div>

          {/* Address */}
          <div className="flex flex-col gap-xs">
            <label className="font-label-sm text-[10px] text-outline uppercase tracking-wider">Mailing / Physical Address</label>
            <textarea 
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="12 Thorne Manor, Kensington, London"
              rows="3"
              className="bg-surface-container border border-white/10 p-sm text-sm text-on-surface rounded focus:outline-none"
              disabled={loading}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-md pt-md border-t border-white/10">
            <Link 
              to="/clients" 
              className="bg-white/5 border border-white/10 text-on-surface font-label-md text-xs uppercase tracking-widest px-lg py-3 hover:bg-white/15 transition-colors font-bold rounded-sm"
            >
              Cancel
            </Link>
            <button 
              type="submit"
              disabled={loading}
              className="bg-primary text-on-primary font-label-md text-xs uppercase tracking-widest px-lg py-3 btn-hover font-bold rounded-sm"
            >
              {loading ? 'Processing...' : isEdit ? 'Update Profile' : 'Register Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientForm;
