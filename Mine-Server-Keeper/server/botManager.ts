import { EventEmitter } from 'events';
import mineflayer from 'mineflayer';
import { storage } from './storage';
import { BotLog } from '@shared/schema';

// Simple in-memory log storage
const MAX_LOGS = 100;
const logs = new Map<number, BotLog[]>();

export class BotInstance extends EventEmitter {
  public bot: mineflayer.Bot | null = null;
  public id: number;
  private config: { host: string; port: number; username: string; version?: string };
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isStopping = false;

  constructor(id: number, config: { host: string; port: number; username: string; version?: string }) {
    super();
    this.id = id;
    this.config = config;
  }

  addLog(message: string, type: 'info' | 'error' | 'chat' = 'info') {
    if (!logs.has(this.id)) {
      logs.set(this.id, []);
    }
    const botLogs = logs.get(this.id)!;
    const logEntry: BotLog = {
      id: Math.random().toString(36).substring(7),
      botId: this.id,
      message,
      type,
      timestamp: new Date().toISOString()
    };
    botLogs.push(logEntry);
    if (botLogs.length > MAX_LOGS) {
      botLogs.shift();
    }
    
    // Update DB with last log for status display
    if (type !== 'chat') {
        storage.updateBotStatus(this.id, this.bot ? 'online' : 'offline', message).catch(console.error);
    }
  }

  start() {
    if (this.bot) return;
    this.isStopping = false;

    this.addLog(`Starting bot ${this.config.username} on ${this.config.host}:${this.config.port}...`, 'info');
    storage.updateBotStatus(this.id, 'starting').catch(console.error);

    const options: mineflayer.BotOptions = {
      host: this.config.host,
      port: this.config.port,
      username: this.config.username,
      version: this.config.version || undefined,
    };

    try {
      this.bot = mineflayer.createBot(options);

      this.bot.on('login', () => {
        this.addLog('Logged in successfully', 'info');
        storage.updateBotStatus(this.id, 'online').catch(console.error);
      });

      this.bot.on('spawn', () => {
        this.addLog('Spawned in world', 'info');
        this.startAfkRoutine();
      });

      this.bot.on('chat', (username, message) => {
        if (username === this.bot?.username) return;
        this.addLog(`${username}: ${message}`, 'chat');
      });

      this.bot.on('kicked', (reason) => {
        this.addLog(`Kicked: ${reason}`, 'error');
      });

      this.bot.on('error', (err) => {
        this.addLog(`Error: ${err.message}`, 'error');
      });

      this.bot.on('end', (reason) => {
        this.addLog(`Disconnected: ${reason}`, 'info');
        this.bot = null;
        storage.updateBotStatus(this.id, 'offline').catch(console.error);
        
        if (!this.isStopping) {
           this.addLog('Reconnecting in 10s...', 'info');
           this.reconnectTimeout = setTimeout(() => this.start(), 10000);
        }
      });

    } catch (err: any) {
      this.addLog(`Failed to start: ${err.message}`, 'error');
      storage.updateBotStatus(this.id, 'error').catch(console.error);
    }
  }

  stop() {
    this.isStopping = true;
    this.stopAfkRoutine();
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.bot) {
      this.bot.quit();
      this.bot = null;
    }
    this.addLog('Bot stopped manually', 'info');
    storage.updateBotStatus(this.id, 'offline').catch(console.error);
  }

  private afkIntervals: NodeJS.Timeout[] = [];

  private startAfkRoutine() {
    if (!this.bot) return;
    
    // Clear any existing intervals
    this.afkIntervals.forEach(interval => clearInterval(interval));
    this.afkIntervals = [];

    // Random movement routine - walk in random directions
    const movementInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      const actions: ('forward' | 'back' | 'left' | 'right')[] = ['forward', 'back', 'left', 'right'];
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const duration = 500 + Math.random() * 2000; // 0.5-2.5 seconds
      
      this.bot.setControlState(randomAction, true);
      
      setTimeout(() => {
        if (this.bot) this.bot.setControlState(randomAction, false);
      }, duration);
    }, 3000 + Math.random() * 5000); // Every 3-8 seconds
    this.afkIntervals.push(movementInterval);

    // Random jumping
    const jumpInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      if (Math.random() > 0.3) { // 70% chance to jump
        this.bot.setControlState('jump', true);
        setTimeout(() => {
          if (this.bot) this.bot.setControlState('jump', false);
        }, 100 + Math.random() * 200);
      }
    }, 4000 + Math.random() * 8000); // Every 4-12 seconds
    this.afkIntervals.push(jumpInterval);

    // Random sneaking
    const sneakInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      if (Math.random() > 0.6) { // 40% chance to sneak
        this.bot.setControlState('sneak', true);
        const sneakDuration = 1000 + Math.random() * 3000; // 1-4 seconds
        
        setTimeout(() => {
          if (this.bot) this.bot.setControlState('sneak', false);
        }, sneakDuration);
      }
    }, 10000 + Math.random() * 20000); // Every 10-30 seconds
    this.afkIntervals.push(sneakInterval);

    // Random sprinting while moving
    const sprintInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      if (Math.random() > 0.5) { // 50% chance to sprint
        this.bot.setControlState('sprint', true);
        this.bot.setControlState('forward', true);
        
        const sprintDuration = 1000 + Math.random() * 2000; // 1-3 seconds
        
        setTimeout(() => {
          if (this.bot) {
            this.bot.setControlState('sprint', false);
            this.bot.setControlState('forward', false);
          }
        }, sprintDuration);
      }
    }, 15000 + Math.random() * 25000); // Every 15-40 seconds
    this.afkIntervals.push(sprintInterval);

    // Random head movement / looking around
    const lookInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      // Simulate natural head movement
      const yaw = this.bot.entity.yaw + (Math.random() - 0.5) * Math.PI; // Turn up to 90 degrees
      const pitch = (Math.random() - 0.5) * Math.PI * 0.5; // Look up or down
      
      this.bot.look(yaw, pitch, false); // false = don't force head snap
    }, 2000 + Math.random() * 4000); // Every 2-6 seconds
    this.afkIntervals.push(lookInterval);

    // Arm swing / attack animation (hitting air)
    const swingInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      if (Math.random() > 0.7) { // 30% chance
        this.bot.swingArm('right');
      }
    }, 8000 + Math.random() * 15000); // Every 8-23 seconds
    this.afkIntervals.push(swingInterval);

    // Random inventory interaction (open/close)
    const inventoryInterval = setInterval(() => {
      if (!this.bot || !this.bot.entity) return;
      
      if (Math.random() > 0.8) { // 20% chance
        // Switch hotbar slot randomly
        const slot = Math.floor(Math.random() * 9);
        this.bot.setQuickBarSlot(slot);
      }
    }, 20000 + Math.random() * 40000); // Every 20-60 seconds
    this.afkIntervals.push(inventoryInterval);

    this.addLog('Human-like movement routine started', 'info');
  }

  private stopAfkRoutine() {
    this.afkIntervals.forEach(interval => clearInterval(interval));
    this.afkIntervals = [];
  }
}

export const botManager = {
  instances: new Map<number, BotInstance>(),

  get(id: number) {
    return this.instances.get(id);
  },

  async start(id: number) {
    const botConfig = await storage.getBot(id);
    if (!botConfig) throw new Error('Bot not found');

    let instance = this.instances.get(id);
    if (!instance) {
      instance = new BotInstance(id, {
        host: botConfig.host,
        port: botConfig.port,
        username: botConfig.username,
        version: botConfig.version || undefined
      });
      this.instances.set(id, instance);
    }
    instance.start();
  },

  stop(id: number) {
    const instance = this.instances.get(id);
    if (instance) {
      instance.stop();
      this.instances.delete(id);
    }
  },

  getLogs(id: number) {
    return logs.get(id) || [];
  }
};
