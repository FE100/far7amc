import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { botManager } from "./botManager";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.bots.list.path, async (req, res) => {
    const bots = await storage.getBots();
    res.json(bots);
  });

  app.get(api.bots.get.path, async (req, res) => {
    const bot = await storage.getBot(Number(req.params.id));
    if (!bot) {
      return res.status(404).json({ message: 'Bot not found' });
    }
    res.json(bot);
  });

  app.post(api.bots.create.path, async (req, res) => {
    try {
      const input = api.bots.create.input.parse(req.body);
      const bot = await storage.createBot(input);
      res.status(201).json(bot);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.bots.update.path, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const input = api.bots.update.input.parse(req.body);
        const bot = await storage.updateBot(id, input);
        
        // If config changed, restart if running? For now, user has to restart manually.
        res.json(bot);
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({
                message: err.errors[0].message,
                field: err.errors[0].path.join('.'),
            });
        }
        res.status(404).json({ message: 'Bot not found' });
    }
  });

  app.delete(api.bots.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    botManager.stop(id);
    await storage.deleteBot(id);
    res.status(204).send();
  });

  app.post(api.bots.start.path, async (req, res) => {
    const id = Number(req.params.id);
    try {
        await botManager.start(id);
        res.json({ success: true, message: 'Bot started' });
    } catch (err: any) {
        res.status(404).json({ message: err.message });
    }
  });

  app.post(api.bots.stop.path, async (req, res) => {
    const id = Number(req.params.id);
    botManager.stop(id);
    res.json({ success: true, message: 'Bot stopped' });
  });

  app.get(api.bots.logs.path, async (req, res) => {
    const id = Number(req.params.id);
    const logs = botManager.getLogs(id);
    res.json(logs);
  });

  // Seed data
  const existingBots = await storage.getBots();
  if (existingBots.length === 0) {
    await storage.createBot({
      host: 'localhost',
      port: 25565,
      username: 'AFK_Bot_1',
      version: '1.20.1'
    });
    await storage.createBot({
      host: 'play.hypixel.net',
      port: 25565,
      username: 'WatcherBot',
      version: '1.8.9'
    });
  }

  return httpServer;
}
