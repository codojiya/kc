import { NextResponse } from 'next/server';
import { isDatabaseConfigured } from '@/db';

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  return NextResponse.json(
    {
      ok: databaseConfigured,
      databaseConfigured,
      message: databaseConfigured
        ? 'Neon Postgres connection configured.'
        : 'Currently backend server is down — please use Continue as guest.',
    },
    { status: databaseConfigured ? 200 : 503 }
  );
}
