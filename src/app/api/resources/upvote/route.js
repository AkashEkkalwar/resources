import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Please login to upvote resources.' }, { status: 401 });
    }

    const payload = verifyToken(sessionCookie.value);
    if (!payload || !payload.userId) {
      return NextResponse.json({ error: 'Session expired. Please login again.' }, { status: 401 });
    }

    const { resourceId } = await request.json();
    if (!resourceId) {
      return NextResponse.json({ error: 'Invalid resource ID.' }, { status: 400 });
    }

    // Check if resource exists
    const resource = db.prepare('SELECT id FROM resources WHERE id = ?').get(resourceId);
    if (!resource) {
      return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
    }

    // Toggle upvote
    const existingUpvote = db.prepare('SELECT id FROM upvotes WHERE user_id = ? AND resource_id = ?').get(payload.userId, resourceId);

    let upvoted = false;
    if (existingUpvote) {
      db.prepare('DELETE FROM upvotes WHERE user_id = ? AND resource_id = ?').run(payload.userId, resourceId);
      upvoted = false;
    } else {
      db.prepare('INSERT INTO upvotes (user_id, resource_id) VALUES (?, ?)').run(payload.userId, resourceId);
      upvoted = true;
    }

    // Get fresh count
    const { count } = db.prepare('SELECT COUNT(*) as count FROM upvotes WHERE resource_id = ?').get(resourceId);

    return NextResponse.json({
      success: true,
      upvoted,
      upvotes: count
    });
  } catch (error) {
    console.error('Toggle upvote error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
