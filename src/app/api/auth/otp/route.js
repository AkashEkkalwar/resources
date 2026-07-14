import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { signToken } from '@/lib/auth';
import crypto from 'crypto';

// In-memory store for active OTPs (for simulation)
// Key: mobile, Value: { otp, expiresAt }
global.otpStore = global.otpStore || new Map();

export async function POST(request) {
  try {
    const { action, mobile, otp, name, email, branch, year } = await request.json();

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    // ACTION 1: SEND OTP
    if (action === 'send') {
      // Generate random 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

      global.otpStore.set(mobile, { otp: generatedOtp, expiresAt });

      console.log(`[OTP SIMULATION] Mobile: ${mobile} | OTP: ${generatedOtp}`);

      // Check if user exists
      const user = db.prepare('SELECT id FROM users WHERE mobile = ?').get(mobile);
      const isRegistered = !!user;

      return NextResponse.json({
        success: true,
        message: 'OTP sent successfully (simulated).',
        isRegistered,
        debugOtp: generatedOtp // Return for testing ease
      });
    }

    // ACTION 2: VERIFY OTP
    if (action === 'verify') {
      if (!otp) {
        return NextResponse.json({ error: 'Please enter the 6-digit OTP.' }, { status: 400 });
      }

      const record = global.otpStore.get(mobile);
      if (!record) {
        return NextResponse.json({ error: 'OTP expired or not requested. Please request a new one.' }, { status: 400 });
      }

      if (Date.now() > record.expiresAt) {
        global.otpStore.delete(mobile);
        return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
      }

      if (record.otp !== otp) {
        return NextResponse.json({ error: 'Invalid OTP. Please try again.' }, { status: 400 });
      }

      // OTP is valid! Clear it
      global.otpStore.delete(mobile);

      // Check if user is registered
      const user = db.prepare('SELECT * FROM users WHERE mobile = ?').get(mobile);

      if (user) {
        // User exists, log them in
        const payload = { userId: user.id, email: user.email, name: user.name, branch: user.branch, year: user.year };
        const token = signToken(payload);

        const response = NextResponse.json({
          success: true,
          registered: true,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            branch: user.branch,
            year: user.year
          }
        });

        response.cookies.set('vjit_session', token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 7 // 7 days
        });

        return response;
      } else {
        // User is not registered. Return token to verify mobile on profile completion
        const tempTokenPayload = { mobile, verified: true };
        const tempToken = signToken(tempTokenPayload);

        return NextResponse.json({
          success: true,
          registered: false,
          tempToken,
          message: 'Mobile verified. Please complete your profile.'
        });
      }
    }

    // ACTION 3: COMPLETE REGISTRATION (For new users after verifying OTP)
    if (action === 'complete_registration') {
      const { tempToken } = await request.json();
      if (!tempToken) {
        return NextResponse.json({ error: 'Session verification expired. Please start over.' }, { status: 400 });
      }

      // Verify temp token
      let decrypted = null;
      try {
        decrypted = verifyToken(tempToken); // We can import verifyToken if needed
      } catch (e) {
        // fallback signature verify
      }
      
      // Let's use the verify helper
      const { verifyToken: vToken } = require('@/lib/auth');
      const verifiedPayload = vToken(tempToken);
      
      if (!verifiedPayload || verifiedPayload.mobile !== mobile || !verifiedPayload.verified) {
        return NextResponse.json({ error: 'Session verification failed. Please start over.' }, { status: 400 });
      }

      // Validations
      if (!name || name.trim().length < 3) {
        return NextResponse.json({ error: 'Name must be at least 3 characters long.' }, { status: 400 });
      }
      if (!email || !/\S+@\S+\.\S+/.test(email)) {
        return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
      }
      if (!branch) {
        return NextResponse.json({ error: 'Please select your B.Tech branch.' }, { status: 400 });
      }
      if (!year || year < 1 || year > 4) {
        return NextResponse.json({ error: 'Please select a valid academic year (1-4).' }, { status: 400 });
      }

      // Double check duplicates
      const duplicateUser = db.prepare('SELECT id FROM users WHERE email = ? OR mobile = ?').get(email, mobile);
      if (duplicateUser) {
        return NextResponse.json({ error: 'A user with this email or mobile number already exists.' }, { status: 400 });
      }

      // Insert user
      const info = db.prepare(`
        INSERT INTO users (name, email, mobile, password, branch, year)
        VALUES (?, ?, ?, null, ?, ?)
      `).run(name, email, mobile, branch, year);

      const userId = info.lastInsertRowid;

      // Issue actual session
      const payload = { userId, email, name, branch, year };
      const token = signToken(payload);

      const response = NextResponse.json({
        success: true,
        user: { id: userId, name, email, mobile, branch, year }
      });

      response.cookies.set('vjit_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7
      });

      return response;
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    console.error('OTP API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
