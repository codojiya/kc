import { NextResponse } from 'next/server';
import { desc } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { cases } from '@/db/schema';

const createCaseSchema = z.object({
  id: z.string().min(3).max(24).optional(),
  age: z.number().int().min(1).max(115).nullable().optional(),
  complaint: z.string().min(2).max(180),
  pathway: z.enum(['trauma', 'cardiac', 'obstetric', 'general']),
  requestedResources: z.array(z.string()).default(['Receiving bay']),
  ambulanceId: z.string().min(2).max(40),
  assignedHospitalId: z.string().min(2).max(20),
});

export async function GET() {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
  try {
    const rows = await db.select().from(cases).orderBy(desc(cases.createdAt));
    return NextResponse.json({ cases: rows });
  } catch {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
}

export async function POST(req: Request) {
  const db = getDb();
  if (!db) {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
  const parsed = createCaseSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid case payload.' },
      { status: 400 }
    );
  }

  try {
    const id = parsed.data.id || `GH-${Math.floor(500 + Math.random() * 499)}`;
    const [inserted] = await db
      .insert(cases)
      .values({
        id,
        patientLabel: 'Unnamed synthetic adult',
        age: parsed.data.age ?? null,
        complaint: parsed.data.complaint,
        pathway: parsed.data.pathway,
        requestedResourcesJson: JSON.stringify(parsed.data.requestedResources),
        ambulanceId: parsed.data.ambulanceId,
        assignedHospitalId: parsed.data.assignedHospitalId,
        pendingHospitalId: parsed.data.assignedHospitalId,
        status: 'pending',
        etaMinutes: 16,
        routeVariant: 'primary',
        preparationStarted: false,
        crewNote: 'Created via API route.',
        isCompleted: false,
      })
      .returning();

    return NextResponse.json({ case: inserted }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Currently backend server is down — please use Continue as guest.' },
      { status: 503 }
    );
  }
}
