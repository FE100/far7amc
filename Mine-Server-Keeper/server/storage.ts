import { db } from "./db";
import {
  bots,
  type Bot,
  type InsertBot,
  type UpdateBotRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getBots(): Promise<Bot[]>;
  getBot(id: number): Promise<Bot | undefined>;
  createBot(bot: InsertBot): Promise<Bot>;
  updateBot(id: number, updates: UpdateBotRequest): Promise<Bot>;
  deleteBot(id: number): Promise<void>;
  updateBotStatus(id: number, status: string, lastLog?: string): Promise<Bot>;
}

export class DatabaseStorage implements IStorage {
  async getBots(): Promise<Bot[]> {
    return await db.select().from(bots).orderBy(bots.id);
  }

  async getBot(id: number): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot;
  }

  async createBot(insertBot: InsertBot): Promise<Bot> {
    const [bot] = await db.insert(bots).values(insertBot).returning();
    return bot;
  }

  async updateBot(id: number, updates: UpdateBotRequest): Promise<Bot> {
    const [bot] = await db.update(bots)
      .set(updates)
      .where(eq(bots.id, id))
      .returning();
    return bot;
  }

  async deleteBot(id: number): Promise<void> {
    await db.delete(bots).where(eq(bots.id, id));
  }

  async updateBotStatus(id: number, status: string, lastLog?: string): Promise<Bot> {
    const updates: any = { status };
    if (lastLog) {
      updates.lastLog = lastLog;
    }
    const [bot] = await db.update(bots)
      .set(updates)
      .where(eq(bots.id, id))
      .returning();
    return bot;
  }
}

export const storage = new DatabaseStorage();
