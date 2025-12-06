import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const conn = await pool.getConnection();
    const [violations]: any = await conn.query(
      'SELECT id, code, description, base_fine, category FROM violations ORDER BY category'
    );
    conn.release();

    return NextResponse.json(
      {
        success: true,
        violations,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
