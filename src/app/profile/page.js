'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, Phone, BookOpen, Calendar, Save, LogOut } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, updateProfile, logout } = useAuth();

  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // Initialize fields once user is loaded
  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login?redirect=/profile');
      } else {
        setName(user.name || '');
        setBranch(user.branch || '');
        setYear(user.year?.toString() || '');
      }
    }
  }, [user, loading, router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      if (!name || name.trim().length < 3) {
        throw new Error('Name must be at least 3 characters long.');
      }
      if (!branch) {
        throw new Error('Please select your branch.');
      }
      if (!year) {
        throw new Error('Please select your year.');
      }

      await updateProfile({
        name,
        branch,
        year: parseInt(year)
      });
      setSuccess('Profile updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px' }}>
        <div className="skeleton skeleton-title" style={{ height: '36px', marginBottom: '24px' }}></div>
        <div className="glass-card">
          <div className="skeleton skeleton-text" style={{ height: '80px', marginBottom: '16px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '40px', marginBottom: '16px' }}></div>
          <div className="skeleton skeleton-text" style={{ height: '40px', marginBottom: '16px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '40px auto', padding: '20px' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '8px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Your Student Profile
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '15px' }}>
        Keep your branch and year updated so we can show you the right study and placement notes.
      </p>

      {error && (
        <div className="form-error" style={{ marginBottom: '20px', padding: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 500, marginBottom: '20px', padding: '12px', background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', borderRadius: '8px' }}>
          {success}
        </div>
      )}

      <div className="glass-card" style={{ padding: '32px' }}>
        <form onSubmit={handleUpdate}>
          {/* Read-Only Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid var(--border-color)' }}>
            <div>
              <span className="form-label" style={{ fontSize: '11px' }}>Email Address</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                <Mail size={16} />
                <span>{user.email}</span>
              </div>
            </div>
            <div>
              <span className="form-label" style={{ fontSize: '11px' }}>Mobile Number</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                <Phone size={16} />
                <span>+91 {user.mobile || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Editable Fields */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '44px' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Engineering Branch</label>
            <div style={{ position: 'relative' }}>
              <BookOpen size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 1 }} />
              <select 
                className="form-select" 
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                style={{ paddingLeft: '44px', cursor: 'pointer' }}
                required
              >
                <option value="">Select Branch</option>
                <option value="CSE">CSE</option>
                <option value="CSE (Data Science)">CSE (Data Science)</option>
                <option value="CSE (AI)">CSE (AI)</option>
                <option value="CSE (AI & ML)">CSE (AI & ML)</option>
                <option value="CSE (AI & DS)">CSE (AI & DS)</option>
                <option value="ECE">ECE</option>
                <option value="EEE">EEE</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Academic Year</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 1 }} />
              <select 
                className="form-select" 
                value={year}
                onChange={(e) => setYear(e.target.value)}
                style={{ paddingLeft: '44px', cursor: 'pointer' }}
                required
              >
                <option value="">Select Year</option>
                <option value="1">1st Year (Sem 1 & 2)</option>
                <option value="2">2nd Year (Sem 3 & 4)</option>
                <option value="3">3rd Year (Sem 5 & 6)</option>
                <option value="4">4th Year (Sem 7 & 8)</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '28px' }}>
            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ flex: 2 }}
              disabled={saving}
            >
              <Save size={16} />
              <span>{saving ? 'Saving changes...' : 'Save Profile'}</span>
            </button>
            <button 
              type="button" 
              className="btn btn-danger" 
              onClick={logout} 
              style={{ flex: 1 }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
