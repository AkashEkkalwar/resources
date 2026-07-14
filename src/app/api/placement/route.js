import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET: Fetch list of companies (with server-side CTC redaction)
export async function GET(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    let isAuthenticated = false;

    if (sessionCookie) {
      const decoded = verifyToken(sessionCookie.value);
      if (decoded && decoded.userId) {
        isAuthenticated = true;
      }
    }

    const companies = db.prepare('SELECT * FROM companies').all();

    // Enforce CTC privacy server-side
    const sanitizedCompanies = companies.map(company => ({
      ...company,
      ctc: isAuthenticated ? company.ctc : '🔒 Login to view'
    }));

    return NextResponse.json({ companies: sanitizedCompanies });
  } catch (error) {
    console.error('Fetch companies error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Add a new placement experience (Logged-in only)
export async function POST(request) {
  try {
    const sessionCookie = request.cookies.get('vjit_session');
    if (!sessionCookie) {
      return NextResponse.json({ error: 'Unauthorized. Please login to share experiences.' }, { status: 401 });
    }

    const payload = verifyToken(sessionCookie.value);
    if (!payload || !payload.userId) {
      return NextResponse.json({ error: 'Session expired. Please login again.' }, { status: 401 });
    }

    const {
      companyId,
      studentName,
      studentBranch,
      studentYear,
      role,
      ctc,
      timelineOt,
      timelineInterview,
      timelineHr,
      timelineJoining
    } = await request.json();

    // Validations
    if (!companyId) {
      return NextResponse.json({ error: 'Please select a company.' }, { status: 400 });
    }
    if (!role || role.trim().length < 3) {
      return NextResponse.json({ error: 'Please specify the role (e.g. Software Engineer Intern).' }, { status: 400 });
    }
    if (!studentName || studentName.trim().length < 3) {
      return NextResponse.json({ error: 'Please enter a valid student name.' }, { status: 400 });
    }
    if (!studentBranch) {
      return NextResponse.json({ error: 'Please select student branch.' }, { status: 400 });
    }
    if (!studentYear || !/^\d{4}$/.test(studentYear)) {
      return NextResponse.json({ error: 'Please enter a valid 4-digit graduation year.' }, { status: 400 });
    }
    if (!ctc || ctc.trim().length < 2) {
      return NextResponse.json({ error: 'Please enter CTC (e.g., 12 LPA).' }, { status: 400 });
    }
    if (!timelineOt || timelineOt.trim().length < 15) {
      return NextResponse.json({ error: 'Online Test timeline detail must be at least 15 characters.' }, { status: 400 });
    }
    if (!timelineInterview || timelineInterview.trim().length < 15) {
      return NextResponse.json({ error: 'Interview round details must be at least 15 characters.' }, { status: 400 });
    }
    if (!timelineHr || timelineHr.trim().length < 15) {
      return NextResponse.json({ error: 'HR round details must be at least 15 characters.' }, { status: 400 });
    }

    // Insert experience
    db.prepare(`
      INSERT INTO placement_experiences (
        company_id, user_id, student_name, student_branch, student_year, role, ctc, 
        timeline_ot, timeline_interview, timeline_hr, timeline_joining
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      companyId,
      payload.userId,
      studentName,
      studentBranch,
      studentYear,
      role,
      ctc,
      timelineOt,
      timelineInterview,
      timelineHr,
      timelineJoining || 'Direct entry after HR clearance.'
    );

    return NextResponse.json({ success: true, message: 'Experience shared successfully!' });
  } catch (error) {
    console.error('Share experience error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
