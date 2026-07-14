'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Briefcase, Lock, Plus, X, Award, CheckCircle2, ChevronRight, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function PlacementPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Experience Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [role, setRole] = useState('');
  const [ctc, setCtc] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentBranch, setStudentBranch] = useState('');
  const [studentYear, setStudentYear] = useState('');
  
  // Timelines textareas
  const [timelineOt, setTimelineOt] = useState('');
  const [timelineInterview, setTimelineInterview] = useState('');
  const [timelineHr, setTimelineHr] = useState('');
  const [timelineJoining, setTimelineJoining] = useState('');

  // UI state
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync user details for form autofill
  useEffect(() => {
    if (user) {
      setStudentName(user.name || '');
      setStudentBranch(user.branch || '');
      // Estimate graduation year: current year 2026. If Year 3, grad year is 2027.
      const currentYear = new Date().getFullYear();
      const gradYear = user.year ? (currentYear + (4 - user.year)) : currentYear;
      setStudentYear(gradYear.toString());
    }
  }, [user]);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/placement');
      const data = await res.json();
      if (res.ok) {
        setCompanies(data.companies || []);
      }
    } catch (e) {
      console.error('Fetch companies failed:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [user]); // Re-fetch when user logs in/out to reveal CTC

  const handleShareSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (!selectedCompanyId) throw new Error('Please select a company.');
      if (!role) throw new Error('Please enter the job role.');
      if (!ctc) throw new Error('Please enter CTC.');
      if (!studentName) throw new Error('Please enter student name.');
      if (!studentBranch) throw new Error('Please select branch.');
      if (!studentYear || !/^\d{4}$/.test(studentYear)) throw new Error('Please enter a valid 4-digit graduation year.');
      if (!timelineOt || timelineOt.trim().length < 15) throw new Error('Please describe the Online Test round (min 15 chars).');
      if (!timelineInterview || timelineInterview.trim().length < 15) throw new Error('Please describe the Technical Interview round (min 15 chars).');
      if (!timelineHr || timelineHr.trim().length < 15) throw new Error('Please describe the HR round (min 15 chars).');

      const res = await fetch('/api/placement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: parseInt(selectedCompanyId),
          studentName,
          studentBranch,
          studentYear,
          role,
          ctc,
          timelineOt,
          timelineInterview,
          timelineHr,
          timelineJoining
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit experience.');

      setSuccess('Your placement journey shared successfully! Thank you.');
      fetchCompanies(); // Refresh counters

      setTimeout(() => {
        setShowModal(false);
        resetForm();
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedCompanyId('');
    setRole('');
    setCtc('');
    setTimelineOt('');
    setTimelineInterview('');
    setTimelineHr('');
    setTimelineJoining('');
    setError('');
    setSuccess('');
  };

  return (
    <div>
      {/* Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '36px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '36px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>
            Placement Preparation
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Explore company-wise placement journeys and interview timelines submitted by your seniors.
          </p>
        </div>

        <button 
          onClick={() => {
            if (!user) {
              router.push('/login?redirect=/placement');
            } else {
              setShowModal(true);
            }
          }}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
        >
          <Plus size={18} />
          <span>Share Experience</span>
        </button>
      </div>

      {/* Main Grid List */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          <div className="skeleton skeleton-card" style={{ height: '200px' }}></div>
          <div className="skeleton skeleton-card" style={{ height: '200px' }}></div>
          <div className="skeleton skeleton-card" style={{ height: '200px' }}></div>
        </div>
      ) : companies.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={40} style={{ color: 'var(--text-muted)' }} />
          <h4 className="empty-state-title">No companies listed</h4>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
          {companies.map((company) => (
            <div key={company.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div>
                {/* Logo and Name */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '12px', 
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    boxShadow: '0 4px 10px rgba(99,102,241,0.2)'
                  }}>
                    {company.logo || company.name.substring(0, 1)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#fff' }}>{company.name}</h3>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Peer Interview Guides</span>
                  </div>
                </div>

                {/* Package CTC Info */}
                <div style={{ 
                  background: 'var(--bg-primary)', 
                  padding: '12px 16px', 
                  borderRadius: '10px', 
                  border: '1px solid var(--border-color)', 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '20px' 
                }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>CTC Package</span>
                  <span style={{ 
                    fontSize: '14px', 
                    fontWeight: 700, 
                    color: company.ctc.includes('🔒') ? 'var(--text-muted)' : 'var(--teal)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    {company.ctc}
                  </span>
                </div>
              </div>

              {/* View Journey CTA */}
              <Link 
                href={`/placement/${company.id}`} 
                className="btn btn-secondary"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '6px', 
                  width: '100%', 
                  fontSize: '13px',
                  padding: '10px'
                }}
              >
                <span>Explore Timeline</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* SHARE EXPERIENCE MODAL */}
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '32px', position: 'relative', overflowY: 'auto', maxHeight: '90vh', border: '1px solid var(--border-color)' }}>
            
            <button 
              onClick={() => { if (!submitting) setShowModal(false); }}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              disabled={submitting}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '24px', marginBottom: '6px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Share Your Placement Journey
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Help fellow VJITians prepare by reviewing the round-by-round selection process.
            </p>

            {error && (
              <div className="form-error" style={{ marginBottom: '20px', padding: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px' }}>
                {error}
              </div>
            )}

            {success && (
              <div style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 600, marginBottom: '20px', padding: '12px', background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleShareSubmit}>
              {/* Grid 1: Company + Role */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <select 
                    className="form-select" 
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    disabled={submitting}
                    required
                  >
                    <option value="">Select Company</option>
                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Role / Job Title</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Software Engineer" 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              {/* Grid 2: Name + Branch + Graduation Year */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Student Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Branch</label>
                  <select 
                    className="form-select" 
                    value={studentBranch}
                    onChange={(e) => setStudentBranch(e.target.value)}
                    disabled={submitting}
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
                <div className="form-group">
                  <label className="form-label">Grad Year</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    maxLength={4}
                    placeholder="e.g. 2026" 
                    value={studentYear}
                    onChange={(e) => setStudentYear(e.target.value.replace(/\D/g,''))}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              {/* CTC Package */}
              <div className="form-group">
                <label className="form-label">CTC Package Offered (Only logged-in users see this)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. 14.5 LPA or 40,000/month" 
                  value={ctc}
                  onChange={(e) => setCtc(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              {/* Timelines step 1: OT */}
              <div className="form-group">
                <label className="form-label">Step 1: Online Test (OT) Rounds (Min 15 chars)</label>
                <textarea 
                  className="form-textarea" 
                  rows={2}
                  placeholder="Coding questions, MCQ subjects, platform used, and selection criteria..."
                  value={timelineOt}
                  onChange={(e) => setTimelineOt(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              {/* Timelines step 2: Interviews */}
              <div className="form-group">
                <label className="form-label">Step 2: Technical Interview Rounds (Min 15 chars)</label>
                <textarea 
                  className="form-textarea" 
                  rows={2}
                  placeholder="DSA topics tested, project discussions, systems design, and difficulty levels..."
                  value={timelineInterview}
                  onChange={(e) => setTimelineInterview(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              {/* Timelines step 3: HR */}
              <div className="form-group">
                <label className="form-label">Step 3: Behavioral & HR Rounds (Min 15 chars)</label>
                <textarea 
                  className="form-textarea" 
                  rows={2}
                  placeholder="Behavioral scenarios, relocate queries, salary talks, and culture discussions..."
                  value={timelineHr}
                  onChange={(e) => setTimelineHr(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              {/* Timelines step 4: Joining */}
              <div className="form-group">
                <label className="form-label">Step 4: Offer & Joining Details (Optional)</label>
                <textarea 
                  className="form-textarea" 
                  rows={2}
                  placeholder="Onboarding timelines, internship training phase, and feedback on standard documents..."
                  value={timelineJoining}
                  onChange={(e) => setTimelineJoining(e.target.value)}
                  disabled={submitting}
                />
              </div>

              {/* Submit */}
              <div style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => { setShowModal(false); resetForm(); }}
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2 }}
                  disabled={submitting}
                >
                  {submitting ? 'Sharing Experience...' : 'Share Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
