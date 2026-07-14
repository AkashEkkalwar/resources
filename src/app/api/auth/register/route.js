import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { signToken } from '@/lib/auth';
import crypto from 'crypto';

export async function POST(request) {
  try {
    const { name, email, mobile, password, branch, year } = await request.json();

    // Validations
    if (!name || name.trim().length < 3) {
      return NextResponse.json({ error: 'Name must be at least 3 characters long.' }, { status: 400 });
    }
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }
    if (!branch) {
      return NextResponse.json({ error: 'Please select your B.Tech branch.' }, { status: 400 });
    }
    if (!year || year < 1 || year > 4) {
      return NextResponse.json({ error: 'Please select a valid academic year (1-4).' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ? OR mobile = ?').get(email, mobile);
    if (existingUser) {
      return NextResponse.json({ error: 'A user with this email or mobile number already exists.' }, { status: 400 });
    }

    // Hash password
    const hashedPassword = crypto.createHash('sha256').update(password).digest('hex');

    // Insert user
    const info = db.prepare(`
      INSERT INTO users (name, email, mobile, password, branch, year)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, email, mobile, hashedPassword, branch, year);

    const userId = info.lastInsertRowid;

    // Create session
    const payload = { userId, email, name, branch, year };
    const token = signToken(payload);

    // Set cookie
    const response = NextResponse.json({ success: true, user: { id: userId, name, email, mobile, branch, year } });
    response.cookies.set('vjit_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
