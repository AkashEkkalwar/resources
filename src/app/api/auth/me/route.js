import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken, signToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    if (!sessionCookie) {
      return NextResponse.json({ user: null });
    }

    const payload = verifyToken(sessionCookie.value);
    if (!payload || !payload.userId) {
      return NextResponse.json({ user: null });
    }

    // Fetch fresh user data from database
    const user = db.prepare('SELECT id, name, email, mobile, branch, year FROM users WHERE id = ?').get(payload.userId);
    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Fetch profile error:', error);
    return NextResponse.json({ user: null });
  }
}

export async function PUT(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized. Please log in.' }, { status: 401 });
    }

    const payload = verifyToken(sessionCookie.value);
    if (!payload || !payload.userId) {
      return NextResponse.json({ error: 'Session expired. Please log in again.' }, { status: 401 });
    }

    const { name, branch, year } = await request.json();

    if (!name || name.trim().length < 3) {
      return NextResponse.json({ error: 'Name must be at least 3 characters long.' }, { status: 400 });
    }
    if (!branch) {
      return NextResponse.json({ error: 'Please select your branch.' }, { status: 400 });
    }
    if (!year || year < 1 || year > 4) {
      return NextResponse.json({ error: 'Please select a valid academic year (1-4).' }, { status: 400 });
    }

    // Update in database
    db.prepare('UPDATE users SET name = ?, branch = ?, year = ? WHERE id = ?').run(name, branch, year, payload.userId);

    // Get updated user data
    const updatedUser = db.prepare('SELECT id, name, email, mobile, branch, year FROM users WHERE id = ?').get(payload.userId);

    // Sign new token to reflect changes in cookie
    const newPayload = { userId: updatedUser.id, email: updatedUser.email, name: updatedUser.name, branch: updatedUser.branch, year: updatedUser.year };
    const newToken = signToken(newPayload);

    const response = NextResponse.json({ success: true, user: updatedUser });
    response.cookies.set('vjit_session', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return response;
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
