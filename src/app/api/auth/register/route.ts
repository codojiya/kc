import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import {
  buildSessionCookieHeader,
  hashPassword,
  signSessionToken,
} from '@/lib/server/authCrypto';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  displayName: z.string().min(1).max(80).optional(),
  role: z.enum(['dispatcher', 'hospital', 'ambulance', 'family']),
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

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid registration data.' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  try {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const id = `usr_${crypto.randomUUID()}`;
    const displayName = parsed.data.displayName?.trim() || email.split('@')[0];
    const passwordHash = hashPassword(parsed.data.password);

    await db.insert(users).values({
      id,
      email,
      displayName,
      role: parsed.data.role,
      passwordHash,
    });

    const token = signSessionToken({
      userId: id,
      email,
      displayName,
      role: parsed.data.role,
    });

    return NextResponse.json(
      {
        user: { id, email, displayName, role: parsed.data.role },
      },
      {
        status: 201,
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
