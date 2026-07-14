'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { 
  Briefcase, Lock, CheckCircle2, ChevronLeft, Calendar, User, 
  BookOpen, Layers, Terminal, Users, UserCheck, CheckSquare 
} from 'lucide-react';
import Link from 'next/link';

export default function CompanyTimelinePage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { companyId } = params;

  const [company, setCompany] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      if (!companyId) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/placement/${companyId}`);
        const data = await res.json();
        if (res.ok) {
          setCompany(data.company);
          setExperiences(data.experiences || []);
        } else {
          setError(data.error || 'Failed to load company details.');
        }
      } catch (e) {
        console.error('Fetch company details failed:', e);
        setError('Network error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [companyId, user]); // Re-run when user changes to update CTC locking

  if (loading) {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px' }}>
        <div className="skeleton skeleton-title" style={{ height: '30px', width: '200px', marginBottom: '24px' }}></div>
        <div className="skeleton skeleton-card" style={{ height: '240px', marginBottom: '24px' }}></div>
        <div className="skeleton skeleton-card" style={{ height: '180px' }}></div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto', padding: '20px', textAlign: 'center' }}>
        <div className="form-error" style={{ marginBottom: '20px', padding: '12px' }}>
          {error || 'Company not found.'}
        </div>
        <Link href="/placement" className="btn btn-secondary">
          <ChevronLeft size={16} />
          <span>Back to Placements</span>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto', padding: '20px' }}>
      
      {/* Back Button */}
      <Link 
        href="/placement" 
        style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '6px', 
          color: 'var(--text-secondary)', 
          textDecoration: 'none', 
          fontSize: '14px', 
          fontWeight: 600,
          marginBottom: '28px',
          transition: 'var(--transition-fast)'
        }}
        onMouseOver={(e) => e.currentTarget.style.color = '#fff'}
        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <ChevronLeft size={16} />
        <span>Back to Companies</span>
      </Link>

      {/* Company Header Card */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '40px', background: 'linear-gradient(135deg, rgba(18,18,30,0.8), rgba(25,25,44,0.4))' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '16px', 
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '24px',
              boxShadow: 'var(--shadow-glow)'
            }}>
              {company.logo || company.name.substring(0, 1)}
            </div>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#fff', marginBottom: '6px' }}>{company.name}</h1>
              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Layers size={14} /> {experiences.length} Interview Journeys
                </span>
              </div>
            </div>
          </div>

          {/* Average CTC Package display */}
          <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px 20px', minWidth: '180px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Average Package</span>
            <div style={{ fontSize: '20px', fontWeight: 800, color: company.ctc.includes('🔒') ? 'var(--text-muted)' : 'var(--teal)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              {company.ctc}
            </div>
          </div>
        </div>
      </div>

      {/* Experience list section */}
      <h2 style={{ fontSize: '24px', marginBottom: '24px', color: '#fff' }}>Student Experience Journals</h2>

      {experiences.length === 0 ? (
        <div className="empty-state" style={{ padding: '48px 24px' }}>
          <MessageSquare size={36} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
          <h4 className="empty-state-title">No experiences shared yet</h4>
          <p className="empty-state-desc">
            Be the first to share your selection journey with {company.name} and guide your peers!
          </p>
          <Link href="/placement" className="btn btn-primary">
            Share Experience
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {experiences.map((exp) => (
            <div key={exp.id} className="glass-card" style={{ padding: '28px', borderLeft: '3px solid var(--primary)' }}>
              
              {/* Student Meta Details */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={16} style={{ color: 'var(--primary)' }} />
                    <span>{exp.student_name}</span>
                  </h3>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><BookOpen size={12} /> {exp.student_branch}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={12} /> Class of {exp.student_year}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Briefcase size={12} /> {exp.role}</span>
                  </div>
                </div>

                {/* Offer package info */}
                <div style={{ background: 'rgba(20,184,166,0.1)', padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(20,184,166,0.2)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block' }}>Package Offered</span>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: exp.ctc.includes('🔒') ? 'var(--text-muted)' : 'var(--teal)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    {exp.ctc}
                  </span>
                </div>
              </div>

              {/* TIMELINE TRACK */}
              <div style={{ position: 'relative', paddingLeft: '36px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                
                {/* Visual line */}
                <div style={{ 
                  position: 'absolute', 
                  left: '11px', 
                  top: '12px', 
                  bottom: '12px', 
                  width: '2px', 
                  background: 'linear-gradient(180deg, var(--primary), var(--secondary), var(--teal))',
                  opacity: 0.3
                }}></div>

                {/* STEP 1: Online Test */}
                <div style={{ position: 'relative' }}>
                  {/* Circle Pin */}
                  <div style={{ 
                    position: 'absolute', 
                    left: '-36px', 
                    top: '2px', 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    background: 'var(--bg-tertiary)', 
                    border: '2px solid var(--primary)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'var(--primary)',
                    zIndex: 2
                  }}>
                    <Terminal size={10} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    Round 1: Online Test (OT)
                  </h4>
                  <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.6 }}>{exp.timeline_ot}</p>
                </div>

                {/* STEP 2: Interviews */}
                <div style={{ position: 'relative' }}>
                  <div style={{ 
                    position: 'absolute', 
                    left: '-36px', 
                    top: '2px', 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    background: 'var(--bg-tertiary)', 
                    border: '2px solid var(--secondary)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'var(--secondary)',
                    zIndex: 2
                  }}>
                    <Users size={10} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    Round 2: Technical Interviews
                  </h4>
                  <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.6 }}>{exp.timeline_interview}</p>
                </div>

                {/* STEP 3: HR */}
                <div style={{ position: 'relative' }}>
                  <div style={{ 
                    position: 'absolute', 
                    left: '-36px', 
                    top: '2px', 
                    width: '24px', 
                    height: '24px', 
                    borderRadius: '50%', 
                    background: 'var(--bg-tertiary)', 
                    border: '2px solid var(--teal)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    color: 'var(--teal)',
                    zIndex: 2
                  }}>
                    <UserCheck size={10} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                    Round 3: Behavioral & HR
                  </h4>
                  <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.6 }}>{exp.timeline_hr}</p>
                </div>

                {/* STEP 4: Joining Details */}
                {exp.timeline_joining && exp.timeline_joining !== 'Direct entry after HR clearance.' && (
                  <div style={{ position: 'relative' }}>
                    <div style={{ 
                      position: 'absolute', 
                      left: '-36px', 
                      top: '2px', 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      background: 'var(--bg-tertiary)', 
                      border: '2px solid #22c55e',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      color: '#22c55e',
                      zIndex: 2
                    }}>
                      <CheckSquare size={10} />
                    </div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
                      Step 4: Offer & Onboarding
                    </h4>
                    <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.6 }}>{exp.timeline_joining}</p>
                  </div>
                )}

              </div>
            </div>
          ))}
        </div>
      )}

      {/* Redirect Prompts for logged out users */}
      {!user && (
        <div className="glass-card" style={{ marginTop: '40px', padding: '24px', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
          <Lock size={24} style={{ color: 'var(--text-muted)', marginBottom: '8px' }} />
          <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>Want to see CTC packages and job offer values?</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
            Package figures are protected server-side and visible only to registered VJIT students.
          </p>
          <Link href="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
            Login to Reveal CTCs
          </Link>
        </div>
      )}
    </div>
  );
}
