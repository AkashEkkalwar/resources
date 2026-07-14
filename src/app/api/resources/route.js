import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import path from 'path';
import fs from 'fs';

// GET: Fetch study resources with optional filters
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get('branch');
    const semester = searchParams.get('semester');
    const subject = searchParams.get('subject');
    const type = searchParams.get('type');

    // Get current logged-in user ID to check upvote states
    const sessionCookie = request.cookies.get('vjit_session');
    let userId = null;
    if (sessionCookie) {
      const decoded = verifyToken(sessionCookie.value);
      if (decoded) userId = decoded.userId;
    }

    let query = `
      SELECT r.*, 
             (SELECT COUNT(*) FROM upvotes u WHERE u.resource_id = r.id) as upvotes_count,
             (SELECT COUNT(*) FROM upvotes u WHERE u.resource_id = r.id AND u.user_id = ?) as upvoted
      FROM resources r
      WHERE 1=1
    `;
    const params = [userId];

    if (branch && branch !== 'all') {
      query += ` AND r.branch = ?`;
      params.push(branch);
    }
    if (semester && semester !== 'all') {
      query += ` AND r.semester = ?`;
      params.push(parseInt(semester));
    }
    if (subject && subject !== 'all') {
      query += ` AND r.subject = ?`;
      params.push(subject);
    }
    if (type && type !== 'all') {
      query += ` AND r.type = ?`;
      params.push(type);
    }

    query += ` ORDER BY r.created_at DESC`;

    const resources = db.prepare(query).all(...params);

    // Convert upvoted boolean representation
    const formattedResources = resources.map(res => ({
      ...res,
      upvoted: res.upvoted > 0,
      upvotes: res.upvotes_count
    }));

    return NextResponse.json({ resources: formattedResources });
  } catch (error) {
    console.error('Fetch resources error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Upload a new study resource (Logged-in only)
export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized. Please login to upload resources.' }, { status: 401 });
    }

    const payload = verifyToken(sessionCookie.value);
    if (!payload || !payload.userId) {
      return NextResponse.json({ error: 'Session expired. Please login again.' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const title = formData.get('title');
    const branch = formData.get('branch');
    const semesterStr = formData.get('semester');
    const subject = formData.get('subject');
    const type = formData.get('type');

    // Validations
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please upload a valid file.' }, { status: 400 });
    }
    if (!title || title.trim().length < 5) {
      return NextResponse.json({ error: 'Title must be at least 5 characters long.' }, { status: 400 });
    }
    if (!branch) {
      return NextResponse.json({ error: 'Please select a branch.' }, { status: 400 });
    }
    if (!semesterStr) {
      return NextResponse.json({ error: 'Please select a semester.' }, { status: 400 });
    }
    if (!subject) {
      return NextResponse.json({ error: 'Please select or enter a subject.' }, { status: 400 });
    }
    if (!type) {
      return NextResponse.json({ error: 'Please select a resource type.' }, { status: 400 });
    }

    const semester = parseInt(semesterStr);

    // Save file on disk
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Ensure filename is safe and unique
    const timestamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${safeName}`;
    
    const uploadDir = path.resolve(process.cwd(), 'public/uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const relativePath = `/uploads/${fileName}`;

    // Get fresh user name to ensure it matches
    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(payload.userId);
    const uploaderName = user ? user.name : payload.name;

    // Insert record in DB
    const insertResult = db.prepare(`
      INSERT INTO resources (title, branch, semester, subject, type, file_path, file_size, uploaded_by, uploaded_by_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, branch, semester, subject, type, relativePath, file.size, payload.userId, uploaderName);

    const insertedId = insertResult.lastInsertRowid;

    return NextResponse.json({
      success: true,
      resource: {
        id: insertedId,
        title,
        branch,
        semester,
        subject,
        type,
        file_path: relativePath,
        file_size: file.size,
        uploaded_by_name: uploaderName
      }
    });
  } catch (error) {
    console.error('Upload resource error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
