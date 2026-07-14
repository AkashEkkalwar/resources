'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Mail, Phone, Lock, User, BookOpen, Calendar, Key, ArrowRight } from 'lucide-react';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const { user, login, register, sendOtp, verifyOtp, completeOtpRegistration } = useAuth();

  // Auth Modes: 'login' | 'register'
  const [mode, setMode] = useState('login');
  // Login Tabs: 'password' | 'otp'
  const [loginTab, setLoginTab] = useState('password');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('');

  // OTP flow states
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [debugOtp, setDebugOtp] = useState('');
  const [otpRegistered, setOtpRegistered] = useState(true);
  const [tempToken, setTempToken] = useState('');

  // UI States
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push(redirect);
    }
  }, [user, router, redirect]);

  const resetForm = () => {
    setName('');
    setEmail('');
    setMobile('');
    setPassword('');
    setBranch('');
    setYear('');
    setOtpSent(false);
    setOtpCode('');
    setDebugOtp('');
    setTempToken('');
    setError('');
    setSuccess('');
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!email || !/\S+@\S+\.\S+/.test(email)) {
        throw new Error('Please enter a valid email address.');
      }
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      await login(email, password);
      setSuccess('Logged in successfully! Redirecting...');
      setTimeout(() => {
        router.push(redirect);
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!name || name.trim().length < 3) {
        throw new Error('Name must be at least 3 characters long.');
      }
      if (!email || !/\S+@\S+\.\S+/.test(email)) {
        throw new Error('Please enter a valid email address.');
      }
      if (!mobile || !/^\d{10}$/.test(mobile)) {
        throw new Error('Please enter a valid 10-digit mobile number.');
      }
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters long.');
      }
      if (!branch) {
        throw new Error('Please select your branch.');
      }
      if (!year) {
        throw new Error('Please select your academic year.');
      }

      await register({ name, email, mobile, password, branch, year: parseInt(year) });
      setSuccess('Account created successfully! Redirecting...');
      setTimeout(() => {
        router.push(redirect);
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    setSuccess('');
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);

    try {
      const data = await sendOtp(mobile);
      setOtpSent(true);
      setSuccess('OTP sent successfully (Simulated).');
      if (data.debugOtp) {
        setDebugOtp(data.debugOtp);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!otpCode || otpCode.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    setLoading(true);

    try {
      const data = await verifyOtp(mobile, otpCode);
      if (data.registered) {
        setSuccess('Logged in successfully! Redirecting...');
        setTimeout(() => {
          router.push(redirect);
        }, 1000);
      } else {
        setOtpRegistered(false);
        setTempToken(data.tempToken);
        setSuccess('Mobile verified! Please complete registration.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteOtpRegistration = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (!name || name.trim().length < 3) {
        throw new Error('Name must be at least 3 characters long.');
      }
      if (!email || !/\S+@\S+\.\S+/.test(email)) {
        throw new Error('Please enter a valid email address.');
      }
      if (!branch) {
        throw new Error('Please select your branch.');
      }
      if (!year) {
        throw new Error('Please select your academic year.');
      }

      await completeOtpRegistration({
        mobile,
        tempToken,
        name,
        email,
        branch,
        year: parseInt(year)
      });

      setSuccess('Account setup completed! Redirecting...');
      setTimeout(() => {
        router.push(redirect);
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 160px)', padding: '20px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '480px', padding: '36px', border: '1px solid var(--border-color)' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '8px', background: 'linear-gradient(135deg, #fff, var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {mode === 'login' ? 'Access study resources and placement advice' : 'Join VJIT student community network'}
          </p>
        </div>

        {/* Global Notifications */}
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

        {/* Mode Toggle Tabs */}
        {otpRegistered && (
          <div style={{ display: 'flex', background: 'var(--bg-primary)', padding: '4px', borderRadius: '8px', marginBottom: '24px', border: '1px solid var(--border-color)' }}>
            <button 
              onClick={() => { setMode('login'); resetForm(); }}
              style={{ flex: 1, padding: '8px', border: 'none', background: mode === 'login' ? 'var(--bg-tertiary)' : 'transparent', color: mode === 'login' ? 'var(--text-primary)' : 'var(--text-secondary)', borderRadius: '6px', fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'var(--transition-fast)' }}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setMode('register'); resetForm(); }}
              style={{ flex: 1, padding: '8px', border: 'none', background: mode === 'register' ? 'var(--bg-tertiary)' : 'transparent', color: mode === 'register' ? 'var(--text-primary)' : 'var(--text-secondary)', borderRadius: '6px', fontWeight: 600, fontSize: '13px', cursor: 'pointer', transition: 'var(--transition-fast)' }}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* --- MODE: LOGIN --- */}
        {mode === 'login' && (
          <>
            {/* Login Method Sub-Tabs */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', fontSize: '13px', fontWeight: 600 }}>
              <button 
                onClick={() => { setLoginTab('password'); setError(''); setSuccess(''); }}
                style={{ background: 'none', border: 'none', color: loginTab === 'password' ? 'var(--primary)' : 'var(--text-secondary)', borderBottom: loginTab === 'password' ? '2px solid var(--primary)' : '2px solid transparent', paddingBottom: '6px', cursor: 'pointer' }}
              >
                Password Login
              </button>
              <button 
                onClick={() => { setLoginTab('otp'); setError(''); setSuccess(''); }}
                style={{ background: 'none', border: 'none', color: loginTab === 'otp' ? 'var(--primary)' : 'var(--text-secondary)', borderBottom: loginTab === 'otp' ? '2px solid var(--primary)' : '2px solid transparent', paddingBottom: '6px', cursor: 'pointer' }}
              >
                Mobile + OTP
              </button>
            </div>

            {/* TAB: PASSWORD LOGIN */}
            {loginTab === 'password' && (
              <form onSubmit={handlePasswordLogin}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="e.g. name@vjit.ac.in" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: '44px' }}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingLeft: '44px' }}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                  <ArrowRight size={16} />
                </button>
              </form>
            )}

            {/* TAB: OTP LOGIN / REGISTER */}
            {loginTab === 'otp' && (
              <>
                {/* Step 1: Send OTP */}
                {!otpSent && (
                  <div>
                    <div className="form-group">
                      <label className="form-label">Mobile Number</label>
                      <div style={{ position: 'relative' }}>
                        <Phone size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input 
                          type="tel" 
                          className="form-input" 
                          placeholder="e.g. 9876543210" 
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          style={{ paddingLeft: '44px' }}
                        />
                      </div>
                    </div>
                    <button 
                      onClick={handleSendOtp}
                      className="btn btn-primary" 
                      style={{ width: '100%', marginTop: '8px' }}
                      disabled={loading}
                    >
                      {loading ? 'Sending...' : 'Send OTP'}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}

                {/* Step 2: Verify OTP */}
                {otpSent && otpRegistered && (
                  <form onSubmit={handleVerifyOtp}>
                    <div style={{ background: 'var(--bg-primary)', padding: '12px', border: '1px dashed var(--border-color)', borderRadius: '8px', marginBottom: '20px' }}>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', display: 'flex', gap: '6px' }}>
                        <Phone size={14} /> <span>OTP sent to +91 {mobile}</span>
                      </p>
                      {debugOtp && (
                        <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '12px', marginTop: '6px' }}>
                          TEST CODE: {debugOtp}
                        </p>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Enter 6-Digit OTP</label>
                      <div style={{ position: 'relative' }}>
                        <Key size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input 
                          type="text" 
                          maxLength={6}
                          className="form-input" 
                          placeholder="e.g. 123456" 
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g,''))}
                          style={{ paddingLeft: '44px', letterSpacing: '4px', textAlign: 'center', fontWeight: 'bold' }}
                          required
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setOtpSent(false)} style={{ flex: 1 }}>
                        Back
                      </button>
                      <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                        {loading ? 'Verifying...' : 'Verify & Login'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Step 3: Complete registration if verified but mobile doesn't exist */}
                {!otpRegistered && (
                  <form onSubmit={handleCompleteOtpRegistration}>
                    <div style={{ background: 'var(--bg-primary)', padding: '12px', border: '1px dashed var(--teal)', borderRadius: '8px', marginBottom: '20px' }}>
                      <p style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 600 }}>
                        ✓ Mobile Verified!
                      </p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px' }}>
                        No account found for +91 {mobile}. Please fill the details below to complete registration.
                      </p>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <div style={{ position: 'relative' }}>
                        <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input 
                          type="text" 
                          className="form-input" 
                          placeholder="Enter your name" 
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          style={{ paddingLeft: '44px' }}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <div style={{ position: 'relative' }}>
                        <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input 
                          type="email" 
                          className="form-input" 
                          placeholder="e.g. name@vjit.ac.in" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          style={{ paddingLeft: '44px' }}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Branch</label>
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
                          <option value="1">1st Year</option>
                          <option value="2">2nd Year</option>
                          <option value="3">3rd Year</option>
                          <option value="4">4th Year</option>
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={loading}>
                      {loading ? 'Completing Profile...' : 'Complete Profile & Join'}
                    </button>
                  </form>
                )}
              </>
            )}
          </>
        )}

        {/* --- MODE: REGISTER (STANDARD SIGN UP) --- */}
        {mode === 'register' && (
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Rahul Sharma" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="e.g. rahul@vjit.ac.in" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="tel" 
                  className="form-input" 
                  placeholder="e.g. 9876543210" 
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password (Min 6 characters)</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  className="form-input" 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '44px' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Branch</label>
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
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 160px)', padding: '20px' }}>
        <div className="skeleton skeleton-card" style={{ width: '100%', maxWidth: '480px', height: '450px' }}></div>
      </div>
    }>
      <LoginFormContent />
    </Suspense>
  );
}
