import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const reports = mysqlTable("reports", {
  id: varchar("id", { length: 32 }).primaryKey(),
  type: mysqlEnum("type", ["Overflowing dustbin", "Damaged dustbin", "Missing dustbin", "Garbage scattered", "Cleaning required"]).notNull(),
  location: varchar("location", { length: 160 }).notNull(),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["Submitted", "Under Review", "Cleaning in Progress", "Resolved"]).default("Submitted").notNull(),
  binId: varchar("binId", { length: 32 }),
  assignee: varchar("assignee", { length: 120 }),
  photoUrl: text("photoUrl"),
  reporterName: varchar("reporterName", { length: 120 }),
  points: int("points").default(0).notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const dustbins = mysqlTable("dustbins", {
  id: varchar("id", { length: 32 }).primaryKey(),
  location: varchar("location", { length: 160 }).notNull(),
  status: mysqlEnum("status", ["Available", "Needs attention", "In service"]).default("Available").notNull(),
  wasteType: varchar("wasteType", { length: 120 }).notNull(),
  fillLevel: int("fillLevel").default(0).notNull(),
  lastServiced: varchar("lastServiced", { length: 80 }),
  qrToken: varchar("qrToken", { length: 120 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
export type Dustbin = typeof dustbins.$inferSelect;
export type InsertDustbin = typeof dustbins.$inferInsert;
