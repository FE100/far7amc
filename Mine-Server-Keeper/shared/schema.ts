import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const bots = pgTable("bots", {
  id: serial("id").primaryKey(),
  host: text("host").notNull(),
  port: integer("port").default(25565).notNull(),
  username: text("username").notNull(),
  version: text("version"), // specific minecraft version or null for auto
  status: text("status").default("offline").notNull(), // offline, starting, online, error
  lastLog: text("last_log"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBotSchema = createInsertSchema(bots).omit({ 
  id: true, 
  status: true, 
  lastLog: true, 
  createdAt: true 
}).extend({
  port: z.coerce.number().default(25565)
});

export type Bot = typeof bots.$inferSelect;
export type InsertBot = z.infer<typeof insertBotSchema>;

export type CreateBotRequest = InsertBot;
export type UpdateBotRequest = Partial<InsertBot>;

export interface BotLog {
  id: string;
  botId: number;
  message: string;
  type: 'info' | 'error' | 'chat';
  timestamp: string;
}
