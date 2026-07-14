import { NextResponse } from 'next/server';
import db from '@/lib/db';
import path from 'path';
import fs from 'fs';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Missing resource ID.' }, { status: 400 });
    }

    // Query resource
    const resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
    if (!resource) {
      return NextResponse.json({ error: 'Resource not found.' }, { status: 404 });
    }

    const absolutePath = path.resolve(process.cwd(), 'public', resource.file_path.replace(/^\//, ''));

    if (!fs.existsSync(absolutePath)) {
      return NextResponse.json({ error: 'File does not exist on server.' }, { status: 404 });
    }

    // Increment downloads count in database
    db.prepare('UPDATE resources SET downloads = downloads + 1 WHERE id = ?').run(id);

    // Read and return the file buffer
    const fileBuffer = fs.readFileSync(absolutePath);
    const mimeType = getMimeType(resource.file_path);

    const response = new Response(fileBuffer, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="${path.basename(resource.file_path).substring(14)}"` // Strip the 14-char timestamp
      }
    });

    return response;
  } catch (error) {
    console.error('Download resource error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Simple MIME helper
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.pdf': return 'application/pdf';
    case '.docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case '.doc': return 'application/msword';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.txt': return 'text/plain';
    case '.zip': return 'application/zip';
    default: return 'application/octet-stream';
  }
}
