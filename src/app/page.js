'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, BookOpen, Briefcase, Award, ArrowRight, FileText, ChevronRight, Check } from 'lucide-react';
import Link from 'next/link';

const BRANCH_CARDS = [
  { name: 'CSE', desc: 'Computer Science', color: 'var(--primary)', count: '40+ notes' },
  { name: 'CSE (AI & ML)', desc: 'Artificial Intelligence & ML', color: 'var(--secondary)', count: '25+ notes' },
  { name: 'CSE (Data Science)', desc: 'Data Science & Big Data', color: 'var(--teal)', count: '18+ notes' },
  { name: 'ECE', desc: 'Electronics & Comm.', color: '#f59e0b', count: '30+ notes' },
  { name: 'EEE', desc: 'Electrical & Electronics', color: '#ef4444', count: '15+ notes' },
];

export default function HomePage() {
  const router = useRouter();

  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState({ resources: [], companies: [] });
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchContainerRef = useRef(null);

  // Debounced search query fetching
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchQuery.trim().length >= 2) {
        setSearching(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setResults(data);
            setShowDropdown(true);
          }
        } catch (e) {
          console.error('Search failed:', e);
        } finally {
          setSearching(false);
        }
      } else {
        setResults({ resources: [], companies: [] });
        setShowDropdown(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Click outside search listener to close drop-down
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim().length > 0) {
      router.push(`/resources?branch=all&semester=all&subject=all&type=all&q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div style={{ paddingBottom: '60px' }}>
      
      {/* HERO SECTION */}
      <section style={{ textAlign: 'center', padding: '60px 20px 40px 20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '8px', 
          background: 'var(--primary-glow)', 
          padding: '6px 16px', 
          borderRadius: 'var(--radius-full)', 
          border: '1px solid rgba(99, 102, 241, 0.2)',
          color: '#818cf8',
          fontSize: '13px',
          fontWeight: 600,
          marginBottom: '24px'
        }}>
          <Award size={14} />
          <span>VJIT Student Academic Network</span>
        </div>
        
        <h1 style={{ 
          fontSize: '52px', 
          lineHeight: 1.15,
          fontWeight: 800,
          marginBottom: '20px',
          background: 'linear-gradient(135deg, #fff 30%, var(--text-secondary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.03em'
        }}>
          One Platform for VJIT Study Resources & Placement Prep
        </h1>
        
        <p style={{ 
          fontSize: '18px', 
          color: 'var(--text-secondary)', 
          maxWidth: '640px', 
          margin: '0 auto 40px auto',
          lineHeight: 1.6
        }}>
          Access handwriting class notes, subject papers, code cheatsheets, and company-wise selection timelines shared by peer VJIT students.
        </p>

        {/* UNIFIED SEARCH BAR */}
        <div ref={searchContainerRef} style={{ position: 'relative', maxWidth: '600px', margin: '0 auto', zIndex: 50 }}>
          <form onSubmit={handleSearchSubmit}>
            <div style={{ position: 'relative' }}>
              <Search size={20} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text"
                placeholder="Search resources, subject codes, or placement companies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  color: '#fff',
                  fontSize: '16px',
                  padding: '16px 24px 16px 56px',
                  boxShadow: 'var(--shadow-md), 0 10px 40px rgba(0, 0, 0, 0.4)',
                  transition: 'var(--transition-normal)',
                  outline: 'none'
                }}
                onFocus={() => searchQuery.trim().length >= 2 && setShowDropdown(true)}
              />
              {searching && (
                <div style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)' }}>
                  <div className="skeleton" style={{ width: '18px', height: '18px', borderRadius: '50%' }}></div>
                </div>
              )}
            </div>
          </form>

          {/* SEARCH SUGGESTIONS FLOATING DROPDOWN */}
          {showDropdown && (results.resources.length > 0 || results.companies.length > 0) && (
            <div className="glass-card" style={{ 
              position: 'absolute', 
              top: 'calc(100% + 12px)', 
              left: 0, 
              right: 0, 
              padding: '16px', 
              textAlign: 'left',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 100,
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              
              {/* SECTION: COMPANIES */}
              {results.companies.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', paddingBottom: '4px', borderBottom: '1px solid var(--border-color)' }}>
                    Companies & Placement Prep
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {results.companies.map(company => (
                      <Link 
                        key={company.id}
                        href={`/placement/${company.id}`}
                        onClick={() => setShowDropdown(false)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', textDecoration: 'none', borderRadius: '8px', transition: 'var(--transition-fast)' }}
                        className="btn-secondary"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#fff', fontSize: '14px', fontWeight: 600 }}>
                          <Briefcase size={14} style={{ color: 'var(--primary)' }} />
                          <span>{company.name}</span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--teal)', fontWeight: 600 }}>
                          CTC: {company.ctc}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION: STUDY RESOURCES */}
              {results.resources.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', paddingBottom: '4px', borderBottom: '1px solid var(--border-color)' }}>
                    Study Notes & Documents
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {results.resources.map(res => (
                      <Link 
                        key={res.id}
                        href={`/resources?branch=${res.branch}&semester=${res.semester}`}
                        onClick={() => setShowDropdown(false)}
                        style={{ display: 'flex', flexDirection: 'column', padding: '8px 12px', textDecoration: 'none', borderRadius: '8px', transition: 'var(--transition-fast)' }}
                        className="btn-secondary"
                      >
                        <span style={{ color: '#fff', fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <FileText size={14} style={{ color: 'var(--teal)' }} />
                          <span>{res.title}</span>
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', paddingLeft: '22px' }}>
                          {res.branch} • Sem {res.semester} • {res.subject}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </section>

      {/* QUICK LINKS GRID */}
      <section style={{ maxWidth: '1000px', margin: '40px auto 0 auto', padding: '0 20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '24px', textAlign: 'center', color: '#fff' }}>
          Browse by Branch
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '60px' }}>
          {BRANCH_CARDS.map((card) => (
            <div 
              key={card.name} 
              onClick={() => router.push(`/resources?branch=${encodeURIComponent(card.name)}`)}
              className="glass-card"
              style={{ 
                padding: '24px', 
                cursor: 'pointer',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '160px',
                border: '1px solid var(--border-color)'
              }}
            >
              <div>
                <h3 style={{ fontSize: '22px', color: card.color, marginBottom: '6px' }}>{card.name}</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.3 }}>{card.desc}</p>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                {card.count}
              </span>
            </div>
          ))}
        </div>

        {/* CORE FEATURES PROMOTIONS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', flexWrap: 'wrap', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          
          {/* Card 1: Resource sharing */}
          <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ width: '40px', height: '40px', background: 'rgba(20,184,166,0.1)', color: 'var(--teal)', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                <BookOpen size={20} />
              </div>
              <h3 style={{ fontSize: '22px', marginBottom: '12px', color: '#fff' }}>Shared Resource Library</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
                Upload hand-written notes or subject-wise practice problems. Upvote files that help you learn, and keep track of popular downloads within CSE, ECE, and EEE.
              </p>
            </div>
            <Link href="/resources" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', alignSelf: 'flex-start' }}>
              <span>Enter Resource Library</span>
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Card 2: Placement Timelines */}
          <div className="glass-card" style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ width: '40px', height: '40px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '20px' }}>
                <Briefcase size={20} />
              </div>
              <h3 style={{ fontSize: '22px', marginBottom: '12px', color: '#fff' }}>Placement Preparation</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, marginBottom: '24px' }}>
                Browse peer reviews of top software and core companies hiring at VJIT. Learn the selection stages from Aptitude tests, group discussions, technical rounds, up to the HR feedback.
              </p>
            </div>
            <Link href="/placement" className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', alignSelf: 'flex-start' }}>
              <span>Enter Placement Prep</span>
              <ChevronRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* QUICK STATS STRIP */}
      <section style={{ maxWidth: '1000px', margin: '60px auto 0 auto', padding: '0 20px' }}>
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '24px', flexWrap: 'wrap', gap: '24px', textAlign: 'center' }}>
          <div>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary)', display: 'block' }}>10+</span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Hiring Companies</span>
          </div>
          <div style={{ height: '40px', width: '1px', background: 'var(--border-color)', display: 'none' }} className="stats-divider"></div>
          <div>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--secondary)', display: 'block' }}>100%</span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>Crowd Sourced</span>
          </div>
          <div style={{ height: '40px', width: '1px', background: 'var(--border-color)', display: 'none' }} className="stats-divider"></div>
          <div>
            <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--teal)', display: 'block' }}>Instant</span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 600 }}>PDF Downloads</span>
          </div>
        </div>
      </section>

    </div>
  );
}
