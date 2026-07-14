'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, Filter, UploadCloud, Download, ThumbsUp, X, FileText, CheckCircle2, 
  HelpCircle, ChevronRight, CornerDownRight, RefreshCw 
} from 'lucide-react';
import confetti from 'canvas-confetti';

const BRANCHES = [
  'CSE', 
  'CSE (Data Science)', 
  'CSE (AI)', 
  'CSE (AI & ML)', 
  'CSE (AI & DS)', 
  'ECE', 
  'EEE'
];

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const TYPES = ['Class Notes', 'Subject Notes', 'Programming Notes', 'Placement Tips'];

// Standard subject mapping for dynamic subject list
const SUBJECTS_MAP = {
  'CSE': {
    1: ['Programming for Problem Solving', 'Mathematics I', 'Physics', 'Basic Electrical Engineering'],
    2: ['Mathematics II', 'Chemistry', 'Engineering Mechanics', 'English'],
    3: ['Data Structures', 'Discrete Mathematics', 'Digital Logic Design', 'Python Programming'],
    4: ['Database Management Systems', 'Operating Systems', 'Java Programming', 'Computer Organization'],
    5: ['Computer Networks', 'Software Engineering', 'Formal Languages & Automata Theory', 'Web Technologies'],
    6: ['Artificial Intelligence', 'Compiler Design', 'Cryptography & Network Security', 'Mobile Application Development'],
    7: ['Cloud Computing', 'Machine Learning', 'Data Analytics', 'Internet of Things'],
    8: ['Distributed Systems', 'Major Project']
  },
  'ECE': {
    1: ['Mathematics I', 'Physics', 'Basic Electrical Engineering'],
    2: ['Mathematics II', 'Chemistry', 'English'],
    3: ['Electronic Devices & Circuits', 'Network Analysis', 'Signals & Systems'],
    4: ['Analog Communications', 'Electromagnetic Fields & Waves', 'Linear IC Applications'],
    5: ['Microprocessors & Microcontrollers', 'Digital Signal Processing', 'Antennas & Wave Propagation'],
    6: ['VLSI Design', 'Digital Communications', 'Computer Networks'],
    7: ['Embedded Systems', 'Microwave Engineering'],
    8: ['Satellite Communications', 'Project Work']
  },
  'EEE': {
    1: ['Mathematics I', 'Physics', 'Basic Electrical Engineering'],
    2: ['Mathematics II', 'Chemistry', 'English'],
    3: ['Electric Circuits', 'Electrical Machines-I', 'Electromagnetic Fields'],
    4: ['Electrical Machines-II', 'Control Systems', 'Power Systems-I'],
    5: ['Power Electronics', 'Power Systems-II', 'Electrical Measurements'],
    6: ['Power System Protection', 'Microprocessors & Microcontrollers', 'Signals & Systems'],
    7: ['Power System Operation & Control', 'High Voltage Engineering'],
    8: ['Utilization of Electrical Energy', 'Project Work']
  }
};

// Helper to get subjects
const getSubjects = (branch, semester) => {
  if (!branch || !semester) return [];
  // For specialized CSE branches, fallback to CSE subjects
  let key = branch;
  if (branch.startsWith('CSE')) {
    key = 'CSE';
  }
  return SUBJECTS_MAP[key]?.[semester] || [];
};

export default function ResourcesPage() {
  const { user } = useAuth();
  const router = useRouter();

  // Filters State
  const [filterBranch, setFilterBranch] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterType, setFilterType] = useState('all');

  // Available subjects for the filter dropdown
  const [filterSubjectsList, setFilterSubjectsList] = useState([]);

  // Resources List & Loading
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadBranch, setUploadBranch] = useState('');
  const [uploadSemester, setUploadSemester] = useState('');
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadCustomSubject, setUploadCustomSubject] = useState('');
  const [uploadType, setUploadType] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  
  // Upload Progress & Errors
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const fileInputRef = useRef(null);

  // Sync user profile branch on first load if available
  useEffect(() => {
    if (user && user.branch) {
      setFilterBranch(user.branch);
      if (user.year) {
        // approximate semester based on year: Year 1 = Sem 1, Year 2 = Sem 3, etc.
        const defaultSem = (user.year * 2) - 1;
        setFilterSemester(defaultSem.toString());
      }
    }
  }, [user]);

  // Update dynamic subjects for filter dropdown when branch or semester changes
  useEffect(() => {
    if (filterBranch !== 'all' && filterBranch !== '' && filterSemester !== 'all' && filterSemester !== '') {
      const list = getSubjects(filterBranch, parseInt(filterSemester));
      setFilterSubjectsList(list);
      setFilterSubject('all'); // Reset subject filter when context changes
    } else {
      setFilterSubjectsList([]);
      setFilterSubject('all');
    }
  }, [filterBranch, filterSemester]);

  // Load Resources
  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterBranch !== 'all') params.append('branch', filterBranch);
      if (filterSemester !== 'all') params.append('semester', filterSemester);
      if (filterSubject !== 'all') params.append('subject', filterSubject);
      if (filterType !== 'all') params.append('type', filterType);

      const res = await fetch(`/api/resources?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setResources(data.resources || []);
      }
    } catch (e) {
      console.error('Error fetching resources:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [filterBranch, filterSemester, filterSubject, filterType]);

  // Handle Upvote Toggle
  const handleUpvote = async (resourceId) => {
    if (!user) {
      router.push(`/login?redirect=/resources`);
      return;
    }

    try {
      const res = await fetch('/api/resources/upvote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resourceId })
      });
      const data = await res.json();
      if (res.ok) {
        setResources(prev => prev.map(item => {
          if (item.id === resourceId) {
            return {
              ...item,
              upvoted: data.upvoted,
              upvotes: data.upvotes
            };
          }
          return item;
        }));
      }
    } catch (e) {
      console.error('Upvote failed:', e);
    }
  };

  // Handle Download Stream
  const handleDownload = (resourceId, title) => {
    // Start standard browser download window
    window.location.href = `/api/resources/download/${resourceId}`;
    
    // Optimistically increment download count in UI immediately
    setResources(prev => prev.map(item => {
      if (item.id === resourceId) {
        return { ...item, downloads: item.downloads + 1 };
      }
      return item;
    }));
  };

  // Handle File Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024 * 15) { // 15MB limit
        setUploadError('File is too large. Maximum size is 15MB.');
        setUploadFile(null);
      } else {
        setUploadFile(file);
        setUploadError('');
      }
    }
  };

  // Handle Notes Upload with Progress Bar
  const handleUploadSubmit = (e) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess(false);

    if (!uploadFile) {
      setUploadError('Please select a file to upload.');
      return;
    }

    const finalSubject = uploadSubject === 'custom' ? uploadCustomSubject : uploadSubject;
    if (!finalSubject) {
      setUploadError('Please specify the subject.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('title', uploadTitle);
    formData.append('branch', uploadBranch);
    formData.append('semester', uploadSemester);
    formData.append('subject', finalSubject);
    formData.append('type', uploadType);

    // Using XHR for progress bar tracking
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/resources', true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      const responseData = JSON.parse(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300) {
        setUploadSuccess(true);
        setUploading(false);
        setUploadProgress(100);
        
        // Trigger Canvas Confetti for user delight
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 }
        });

        // Refresh List
        fetchResources();

        // Close Modal after delay
        setTimeout(() => {
          setShowUploadModal(false);
          resetUploadForm();
        }, 1500);
      } else {
        setUploadError(responseData.error || 'Upload failed. Please try again.');
        setUploading(false);
      }
    };

    xhr.onerror = () => {
      setUploadError('Network error occurred during upload.');
      setUploading(false);
    };

    xhr.send(formData);
  };

  const resetUploadForm = () => {
    setUploadTitle('');
    setUploadBranch('');
    setUploadSemester('');
    setUploadSubject('');
    setUploadCustomSubject('');
    setUploadType('');
    setUploadFile(null);
    setUploadProgress(0);
    setUploading(false);
    setUploadError('');
    setUploadSuccess(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatBytes = (bytes, decimals = 1) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <div>
      {/* Top Banner section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '36px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>
            Study Resources
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            Handwritten class notes, subject guides, code cheat sheets, and placement tips.
          </p>
        </div>

        <button 
          onClick={() => {
            if (!user) {
              router.push(`/login?redirect=/resources`);
            } else {
              setShowUploadModal(true);
            }
          }}
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
        >
          <UploadCloud size={18} />
          <span>Upload Notes</span>
        </button>
      </div>

      {/* Main Grid: Sidebar + Resources */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px', alignItems: 'start' }}>
        
        {/* SIDEBAR FILTERS */}
        <aside className="glass-card" style={{ padding: '24px', position: 'sticky', top: '100px' }}>
          <h3 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <Filter size={18} />
            <span>Filters</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Filter Branch */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '11px' }}>Branch</label>
              <select 
                className="form-select" 
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                style={{ fontSize: '14px' }}
              >
                <option value="all">All Branches</option>
                {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            {/* Filter Semester */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '11px' }}>Semester</label>
              <select 
                className="form-select" 
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                style={{ fontSize: '14px' }}
              >
                <option value="all">All Semesters</option>
                {SEMESTERS.map(s => <option key={s} value={s.toString()}>Semester {s}</option>)}
              </select>
            </div>

            {/* Filter Subject (Dynamically populated based on branch + sem) */}
            {filterBranch !== 'all' && filterSemester !== 'all' && filterSubjectsList.length > 0 && (
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '11px' }}>Subject</label>
                <select 
                  className="form-select" 
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  style={{ fontSize: '14px' }}
                >
                  <option value="all">All Subjects</option>
                  {filterSubjectsList.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                </select>
              </div>
            )}

            {/* Filter Type */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '11px' }}>Resource Type</label>
              <select 
                className="form-select" 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                style={{ fontSize: '14px' }}
              >
                <option value="all">All Types</option>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Reset Button */}
            {(filterBranch !== 'all' || filterSemester !== 'all' || filterSubject !== 'all' || filterType !== 'all') && (
              <button 
                onClick={() => {
                  setFilterBranch('all');
                  setFilterSemester('all');
                  setFilterSubject('all');
                  setFilterType('all');
                }}
                className="btn btn-secondary"
                style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '8px', fontSize: '12px' }}
              >
                <RefreshCw size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </aside>

        {/* RESOURCES LIST */}
        <section>
          {loading ? (
            /* Loading skeletons */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="skeleton skeleton-card" style={{ height: '140px' }}></div>
              <div className="skeleton skeleton-card" style={{ height: '140px' }}></div>
              <div className="skeleton skeleton-card" style={{ height: '140px' }}></div>
            </div>
          ) : resources.length === 0 ? (
            /* Empty state */
            <div className="empty-state">
              <div className="empty-state-icon">
                <BookOpen />
              </div>
              <h4 className="empty-state-title">No resources found yet</h4>
              <p className="empty-state-desc">
                We don't have any study materials matching this filter combo. Be the first to share notes and help your classmates!
              </p>
              <button 
                onClick={() => {
                  if (!user) {
                    router.push(`/login?redirect=/resources`);
                  } else {
                    setUploadBranch(filterBranch !== 'all' ? filterBranch : '');
                    setUploadSemester(filterSemester !== 'all' ? filterSemester : '');
                    setShowUploadModal(true);
                  }
                }}
                className="btn btn-primary"
              >
                Share First Document
              </button>
            </div>
          ) : (
            /* List content */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {resources.map((res) => (
                <div key={res.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px', padding: '20px 24px', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flex: 1, minWidth: '250px' }}>
                    <div style={{ background: 'var(--primary-glow)', padding: '12px', borderRadius: '12px', color: 'var(--primary)', flexShrink: 0 }}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '18px', fontWeight: 600, color: '#fff', marginBottom: '8px', lineHeight: 1.3 }}>{res.title}</h4>
                      
                      {/* Sub-header labels */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                        <span className="badge badge-primary">{res.branch} (Sem {res.semester})</span>
                        <span className="badge badge-teal">{res.type}</span>
                        <span className="badge badge-secondary">{res.subject}</span>
                      </div>

                      {/* Uploader Meta details */}
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 18px', fontSize: '12px', color: 'var(--text-muted)' }}>
                        <span>By: <strong>{res.uploaded_by_name || 'System Admin'}</strong></span>
                        <span>Size: <strong>{formatBytes(res.file_size)}</strong></span>
                        <span>Date: <strong>{new Date(res.created_at).toLocaleDateString()}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                    {/* Upvote */}
                    <button 
                      onClick={() => handleUpvote(res.id)}
                      className="btn btn-secondary"
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        padding: '10px 14px', 
                        color: res.upvoted ? 'var(--secondary)' : 'var(--text-secondary)',
                        borderColor: res.upvoted ? 'rgba(168,85,247,0.4)' : 'var(--border-color)',
                        background: res.upvoted ? 'var(--secondary-glow)' : 'var(--bg-tertiary)'
                      }}
                    >
                      <ThumbsUp size={14} style={{ fill: res.upvoted ? 'var(--secondary)' : 'none' }} />
                      <span>{res.upvotes}</span>
                    </button>

                    {/* Download */}
                    <button 
                      onClick={() => handleDownload(res.id, res.title)}
                      className="btn btn-primary"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px' }}
                    >
                      <Download size={14} />
                      <span>Download ({res.downloads})</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '520px', padding: '32px', position: 'relative', overflowY: 'auto', maxHeight: '90vh', border: '1px solid var(--border-color)' }}>
            
            {/* Close Button */}
            <button 
              onClick={() => { if (!uploading) setShowUploadModal(false); }}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              disabled={uploading}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '24px', marginBottom: '6px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Upload Study Resource
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px' }}>
              Add files up to 15MB. All formats welcome (PDF, Docx, etc.)
            </p>

            {uploadError && (
              <div className="form-error" style={{ marginBottom: '20px', padding: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px' }}>
                {uploadError}
              </div>
            )}

            {uploadSuccess && (
              <div style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 600, marginBottom: '20px', padding: '12px', background: 'rgba(20,184,166,0.1)', border: '1px solid rgba(20,184,166,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>Upload successful! Preparing document...</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit}>
              {/* Title */}
              <div className="form-group">
                <label className="form-label">Resource Title (Min 5 chars)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Unit 1 Operating Systems notes by Professor Sridhar" 
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  disabled={uploading}
                  required
                />
              </div>

              {/* Branch */}
              <div className="form-group">
                <label className="form-label">Branch</label>
                <select 
                  className="form-select" 
                  value={uploadBranch}
                  onChange={(e) => {
                    setUploadBranch(e.target.value);
                    setUploadSubject('');
                  }}
                  disabled={uploading}
                  required
                >
                  <option value="">Select Branch</option>
                  {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              {/* Semester */}
              <div className="form-group">
                <label className="form-label">Semester</label>
                <select 
                  className="form-select" 
                  value={uploadSemester}
                  onChange={(e) => {
                    setUploadSemester(e.target.value);
                    setUploadSubject('');
                  }}
                  disabled={uploading}
                  required
                >
                  <option value="">Select Semester</option>
                  {SEMESTERS.map(s => <option key={s} value={s.toString()}>{s}</option>)}
                </select>
              </div>

              {/* Subject */}
              {uploadBranch && uploadSemester && (
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select 
                    className="form-select" 
                    value={uploadSubject}
                    onChange={(e) => setUploadSubject(e.target.value)}
                    disabled={uploading}
                    required
                  >
                    <option value="">Select Subject</option>
                    {getSubjects(uploadBranch, parseInt(uploadSemester)).map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                    <option value="custom">-- Enter Custom Subject --</option>
                  </select>
                </div>
              )}

              {/* Custom Subject Text input */}
              {uploadSubject === 'custom' && (
                <div className="form-group" style={{ marginTop: '-12px', paddingLeft: '12px', borderLeft: '2px solid var(--primary)' }}>
                  <label className="form-label" style={{ fontSize: '11px' }}>Custom Subject Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Enter subject name manually" 
                    value={uploadCustomSubject}
                    onChange={(e) => setUploadCustomSubject(e.target.value)}
                    disabled={uploading}
                    required
                  />
                </div>
              )}

              {/* Resource Type */}
              <div className="form-group">
                <label className="form-label">Resource Type</label>
                <select 
                  className="form-select" 
                  value={uploadType}
                  onChange={(e) => setUploadType(e.target.value)}
                  disabled={uploading}
                  required
                >
                  <option value="">Select Type</option>
                  {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* File Select */}
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Upload Document</label>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  disabled={uploading}
                />
                <div 
                  onClick={() => !uploading && fileInputRef.current.click()}
                  style={{ 
                    border: '2px dashed var(--border-color)', 
                    borderRadius: '8px', 
                    padding: '20px', 
                    textAlign: 'center', 
                    cursor: uploading ? 'not-allowed' : 'pointer',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-secondary)',
                    transition: 'var(--transition-fast)'
                  }}
                  onMouseOver={(e) => !uploading && (e.currentTarget.style.borderColor = 'var(--primary)')}
                  onMouseOut={(e) => !uploading && (e.currentTarget.style.borderColor = 'var(--border-color)')}
                >
                  <UploadCloud size={28} style={{ margin: '0 auto 8px auto', color: 'var(--text-muted)' }} />
                  <p style={{ fontSize: '13px', fontWeight: 500 }}>
                    {uploadFile ? uploadFile.name : 'Click to select or drag file here'}
                  </p>
                  {uploadFile && (
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      ({formatBytes(uploadFile.size)})
                    </p>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              {uploading && (
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div style={{ background: 'var(--bg-primary)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ background: 'linear-gradient(90deg, var(--primary), var(--secondary))', height: '100%', width: `${uploadProgress}%`, transition: 'width 0.1s ease' }}></div>
                  </div>
                </div>
              )}

              {/* Submit Buttons */}
              <div style={{ display: 'flex', gap: '16px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => { setShowUploadModal(false); resetUploadForm(); }} 
                  style={{ flex: 1 }}
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 2 }}
                  disabled={uploading || !uploadFile}
                >
                  {uploading ? 'Uploading...' : 'Upload Notes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
