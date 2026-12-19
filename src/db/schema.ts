import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull(), // 'dispatcher' | 'hospital' | 'ambulance' | 'family'
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const hospitals = pgTable('hospitals', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  shortName: text('short_name').notNull(),
  zone: text('zone').notNull(),
  baseEtaMinutes: integer('base_eta_minutes').notNull(),
  distanceKm: doublePrecision('distance_km').notNull(),
  capabilitiesJson: text('capabilities_json').notNull(), // JSON array of pathway tags
  receivingBayReady: boolean('receiving_bay_ready').notNull().default(true),
  traumaTeamReady: boolean('trauma_team_ready').notNull().default(true),
  imagingReady: boolean('imaging_ready').notNull().default(true),
  summaryCondition: text('summary_condition').notNull(),
  isStale: boolean('is_stale').notNull().default(false),
  observedAt: timestamp('observed_at', { withTimezone: true }).defaultNow().notNull(),
  mapX: integer('map_x').notNull(),
  mapY: integer('map_y').notNull(),
  contactLabel: text('contact_label').notNull(),
});

export const cases = pgTable('cases', {
  id: text('id').primaryKey(),
  patientLabel: text('patient_label').notNull(),
  age: integer('age'),
  complaint: text('complaint').notNull(),
  pathway: text('pathway').notNull(),
  requestedResourcesJson: text('requested_resources_json').notNull(),
  ambulanceId: text('ambulance_id').notNull(),
  assignedHospitalId: text('assigned_hospital_id')
    .notNull()
    .references(() => hospitals.id),
  pendingHospitalId: text('pending_hospital_id').references(() => hospitals.id),
  status: text('status').notNull(),
  etaMinutes: integer('eta_minutes').notNull(),
  routeVariant: text('route_variant').notNull().default('primary'),
  preparationStarted: boolean('preparation_started').notNull().default(false),
  crewNote: text('crew_note').notNull().default(''),
  isCompleted: boolean('is_completed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const caseEvents = pgTable('case_events', {
  id: text('id').primaryKey(),
  caseId: text('case_id')
    .notNull()
    .references(() => cases.id, { onDelete: 'cascade' }),
  actorRole: text('actor_role').notNull(),
  actorLabel: text('actor_label').notNull(),
  title: text('title').notNull(),
  detail: text('detail').notNull(),
  kind: text('kind').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
