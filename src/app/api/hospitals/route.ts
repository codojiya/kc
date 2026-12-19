import { NextResponse } from 'next/server';
import { asc } from 'drizzle-orm';
import { getDb } from '@/db';
import { hospitals } from '@/db/schema';

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
  try {
    const rows = await db.select().from(hospitals).orderBy(asc(hospitals.id));
    return NextResponse.json({ hospitals: rows });
  } catch {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
}
