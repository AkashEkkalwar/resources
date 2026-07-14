import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';

    if (query.trim().length < 2) {
      return NextResponse.json({ resources: [], companies: [] });
    }

    const sessionCookie = request.cookies.get('vjit_session');
    let isAuthenticated = false;

    if (sessionCookie) {
      const decoded = verifyToken(sessionCookie.value);
      if (decoded && decoded.userId) {
        isAuthenticated = true;
      }
    }

    const searchQuery = `%${query}%`;

    // 1. Search Resources
    const resources = db.prepare(`
      SELECT r.*,
             (SELECT COUNT(*) FROM upvotes u WHERE u.resource_id = r.id) as upvotes_count
      FROM resources r
      WHERE r.title LIKE ? OR r.subject LIKE ? OR r.branch LIKE ? OR r.type LIKE ?
      LIMIT 10
    `).all(searchQuery, searchQuery, searchQuery, searchQuery);

    // 2. Search Companies
    const companies = db.prepare(`
      SELECT * FROM companies
      WHERE name LIKE ?
      LIMIT 5
    `).all(searchQuery);

    // Sanitize CTC packages server-side
    const sanitizedCompanies = companies.map(company => ({
      ...company,
      ctc: isAuthenticated ? company.ctc : '🔒 Login to view'
    }));

    const formattedResources = resources.map(res => ({
      ...res,
      upvotes: res.upvotes_count
    }));

    return NextResponse.json({
      resources: formattedResources,
      companies: sanitizedCompanies
    });
  } catch (error) {
    console.error('Unified search error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
