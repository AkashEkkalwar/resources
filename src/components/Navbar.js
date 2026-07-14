'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { BookOpen, Briefcase, User, LogOut, LogIn, Award } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (path) => pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="nav-brand">
          <Award size={26} style={{ stroke: 'url(#brand-grad)' }} />
          <span>vjit</span>
          {/* Define a linear gradient SVG template to color the icon */}
          <svg width="0" height="0" style={{ position: 'absolute' }}>
            <linearGradient id="brand-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </svg>
        </Link>

        <ul className="nav-links">
          <li>
            <Link 
              href="/resources" 
              className={`nav-link ${isActive('/resources') ? 'active' : ''}`}
            >
              <BookOpen size={18} />
              <span>Resources</span>
            </Link>
          </li>
          <li>
            <Link 
              href="/placement" 
              className={`nav-link ${isActive('/placement') ? 'active' : ''}`}
            >
              <Briefcase size={18} />
              <span>Placement Prep</span>
            </Link>
          </li>
          {user ? (
            <>
              <li>
                <Link 
                  href="/profile" 
                  className={`nav-link ${isActive('/profile') ? 'active' : ''}`}
                >
                  <User size={18} />
                  <span>{user.name.split(' ')[0]}</span>
                </Link>
              </li>
              <li>
                <button 
                  onClick={logout} 
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </li>
            </>
          ) : (
            <li>
              <Link href="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                <LogIn size={14} />
                <span>Join Platform</span>
              </Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}
