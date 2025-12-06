import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, phone, role } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name required' },
        { status: 400 }
      );
    }

    const validRoles = ['user', 'police', 'admin'];
    const userRole = validRoles.includes(role) ? role : 'user';

    const hashedPassword = await hashPassword(password);

    const conn = await pool.getConnection();
    try {
      const [result]: any = await conn.query(
        'INSERT INTO users (email, password, name, phone, role) VALUES (?, ?, ?, ?, ?)',
        [email, hashedPassword, name, phone || null, userRole]
      );

      const userId = result.insertId;
      const token = generateToken(userId, userRole);

      return NextResponse.json(
        {
          success: true,
          token,
          user: {
            id: userId,
            email,
            name,
            role: userRole,
          },
        },
        { status: 201 }
      );
    } finally {
      conn.release();
    }
  } catch (error: any) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
