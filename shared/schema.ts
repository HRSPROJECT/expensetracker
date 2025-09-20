import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  isDefault: boolean("is_default").default(false),
});

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: text("description").notNull(),
  categoryId: varchar("category_id").references(() => categories.id).notNull(),
  date: timestamp("date").notNull(),
  type: text("type").$type<"income" | "expense">().notNull(),
  receiptUrl: text("receipt_url"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const budgets = pgTable("budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => categories.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  period: text("period").$type<"monthly" | "weekly" | "yearly">().default("monthly"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  alertThreshold: integer("alert_threshold").default(80), // percentage
});

export const incomeStreams = pgTable("income_streams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  frequency: text("frequency").$type<"monthly" | "weekly" | "bi-weekly" | "yearly">().notNull(),
  isActive: boolean("is_active").default(true),
  nextDate: timestamp("next_date"),
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
}).extend({
  amount: z.string().transform((val) => parseFloat(val)),
  date: z.string().transform((val) => new Date(val)),
});

export const insertBudgetSchema = createInsertSchema(budgets).omit({
  id: true,
}).extend({
  amount: z.string().transform((val) => parseFloat(val)),
  startDate: z.string().transform((val) => new Date(val)),
  endDate: z.string().transform((val) => new Date(val)),
});

export const insertIncomeStreamSchema = createInsertSchema(incomeStreams).omit({
  id: true,
}).extend({
  amount: z.string().transform((val) => parseFloat(val)),
  nextDate: z.string().optional().transform((val) => val ? new Date(val) : null),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Budget = typeof budgets.$inferSelect;
export type InsertBudget = z.infer<typeof insertBudgetSchema>;
export type IncomeStream = typeof incomeStreams.$inferSelect;
export type InsertIncomeStream = z.infer<typeof insertIncomeStreamSchema>;
