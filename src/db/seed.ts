import { createSeedDataset } from '../data/seed';
import { getDb, isDatabaseConfigured } from './index';
import { caseEvents, cases, hospitals } from './schema';

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('DATABASE_URL is not set. Add it to .env before seeding Neon Postgres.');
    process.exit(1);
  }

  const db = getDb();
  if (!db) throw new Error('Unable to initialize Neon client');

  const seed = createSeedDataset();

  for (const h of seed.hospitals) {
    await db
      .insert(hospitals)
      .values({
        id: h.id,
        name: h.name,
        shortName: h.shortName,
        zone: h.zone,
        baseEtaMinutes: h.baseEtaMinutes,
        distanceKm: h.distanceKm,
        capabilitiesJson: JSON.stringify(h.capabilities),
        receivingBayReady: h.resources.receivingBay,
        traumaTeamReady: h.resources.traumaTeam,
        imagingReady: h.resources.imaging,
        summaryCondition: h.summaryCondition,
        isStale: h.isStale,
        observedAt: new Date(h.observedAt),
        mapX: h.mapX,
        mapY: h.mapY,
        contactLabel: h.contactLabel,
      })
      .onConflictDoNothing();
  }

  for (const c of seed.cases) {
    await db
      .insert(cases)
      .values({
        id: c.id,
        patientLabel: c.patientLabel,
        age: c.age,
        complaint: c.complaint,
        pathway: c.pathway,
        requestedResourcesJson: JSON.stringify(c.requestedResources),
        ambulanceId: c.ambulanceId,
        assignedHospitalId: c.assignedHospitalId,
        pendingHospitalId: c.pendingHospitalId,
        status: c.status,
        etaMinutes: c.etaMinutes,
        routeVariant: c.routeVariant,
        preparationStarted: c.preparationStarted,
        crewNote: c.crewNote,
        isCompleted: c.isCompleted,
        createdAt: new Date(c.createdAt),
        updatedAt: new Date(c.updatedAt),
      })
      .onConflictDoNothing();
  }

  for (const e of seed.events) {
    await db
      .insert(caseEvents)
      .values({
        id: e.id,
        caseId: e.caseId,
        actorRole: e.actorRole,
        actorLabel: e.actorLabel,
        title: e.title,
        detail: e.detail,
        kind: e.kind,
        createdAt: new Date(e.createdAt),
      })
      .onConflictDoNothing();
  }

  console.log('Seeded Neon Postgres with GoldenHour Mumbai demo dataset.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
