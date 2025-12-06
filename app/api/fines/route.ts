import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'police') {
      return NextResponse.json(
        { error: 'Only police officers can record fines' },
        { status: 403 }
      );
    }

    const {
      nic,
      phone,
      vehicle_number,
      violation_id,
      fine_amount,
      latitude,
      longitude,
      location_address,
      description,
    } = await req.json();

    if (!nic || !phone || !vehicle_number || !violation_id || !fine_amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const conn = await pool.getConnection();
    try {
      const [result]: any = await conn.query(
        `INSERT INTO fines 
        (officer_id, nic, phone, vehicle_number, violation_id, fine_amount, latitude, longitude, location_address, description) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          decoded.userId,
          nic,
          phone,
          vehicle_number,
          violation_id,
          fine_amount,
          latitude || null,
          longitude || null,
          location_address || null,
          description || null,
        ]
      );

      const fineId = result.insertId;

      return NextResponse.json(
        {
          success: true,
          fine_id: fineId,
          message: 'Fine recorded successfully',
        },
        { status: 201 }
      );
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const conn = await pool.getConnection();
    let query = `
      SELECT f.id, f.nic, f.phone, f.vehicle_number, f.fine_amount, f.status, 
             f.latitude, f.longitude, f.location_address, f.recorded_at, v.description as violation
      FROM fines f
      JOIN violations v ON f.violation_id = v.id
    `;

    if (decoded.role === 'police') {
      query += ` WHERE f.officer_id = ?`;
      const [fines]: any = await conn.query(query, [decoded.userId]);
      conn.release();
      return NextResponse.json({ success: true, fines }, { status: 200 });
    } else if (decoded.role === 'admin') {
      query += ` ORDER BY f.recorded_at DESC`;
      const [fines]: any = await conn.query(query);
      conn.release();
      return NextResponse.json({ success: true, fines }, { status: 200 });
    }

    conn.release();
    return NextResponse.json(
      { error: 'Permission denied' },
      { status: 403 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
