import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import {
  buildSessionCookieHeader,
  signSessionToken,
  verifyPassword,
} from '@/lib/server/authCrypto';
import type { Role } from '@/types/domain';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      {
        error: 'Currently backend server is down — please use Continue as guest.',
        code: 'BACKEND_UNAVAILABLE',
      },
      { status: 503 }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Enter a valid email and password.' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  try {
    const rows = await db.select().from(users).where(eq(users.email, email));
    const user = rows[0];
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role as Role,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
        },
      },
      {
        status: 200,
        headers: { 'Set-Cookie': buildSessionCookieHeader(token) },
      }
    );
  } catch {
    return NextResponse.json(
      {
        error: 'Currently backend server is down — please use Continue as guest.',
        code: 'BACKEND_ERROR',
      },
      { status: 503 }
    );
  }
}
