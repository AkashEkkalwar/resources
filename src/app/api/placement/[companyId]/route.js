import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const { companyId } = await params;
    if (!companyId) {
      return NextResponse.json({ error: 'Missing company ID.' }, { status: 400 });
    }

    const sessionCookie = request.cookies.get('vjit_session');
    let isAuthenticated = false;

    if (sessionCookie) {
      const decoded = verifyToken(sessionCookie.value);
      if (decoded && decoded.userId) {
        isAuthenticated = true;
      }
    }

    // Query Company details
    const company = db.prepare('SELECT * FROM companies WHERE id = ?').get(companyId);
    if (!company) {
      return NextResponse.json({ error: 'Company not found.' }, { status: 404 });
    }

    // Query placement experiences
    const experiences = db.prepare(`
      SELECT * FROM placement_experiences 
      WHERE company_id = ? 
      ORDER BY created_at DESC
    `).all(companyId);

    // Sanitize CTC packages server-side
    const sanitizedCompany = {
      ...company,
      ctc: isAuthenticated ? company.ctc : '🔒 Login to view'
    };

    const sanitizedExperiences = experiences.map(exp => ({
      ...exp,
      ctc: isAuthenticated ? exp.ctc : '🔒 Login to view'
    }));

    return NextResponse.json({
      company: sanitizedCompany,
      experiences: sanitizedExperiences
    });
  } catch (error) {
    console.error('Fetch company details error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
