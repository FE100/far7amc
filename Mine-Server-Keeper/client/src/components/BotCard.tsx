import { Bot } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Square, Settings, MoreVertical, Terminal } from "lucide-react";
import { useBotControls, useDeleteBot } from "@/hooks/use-bots";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";

interface BotCardProps {
  bot: Bot;
  onEdit: (bot: Bot) => void;
}

export function BotCard({ bot, onEdit }: BotCardProps) {
  const { start, stop } = useBotControls();
  const { mutate: deleteBot } = useDeleteBot();
  const [, setLocation] = useLocation();

  const isOnline = bot.status === "online";
  const isStarting = bot.status === "starting";
  const isOffline = bot.status === "offline";
  const isError = bot.status === "error";

  const statusColor = isOnline
    ? "bg-green-500/15 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900"
    : isStarting
    ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900"
    : isError
    ? "bg-red-500/15 text-red-700 dark:text-red-400 border-red-200 dark:border-red-900"
    : "bg-muted text-muted-foreground border-border";

  return (
    <Card 
      className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/50 cursor-pointer"
      onClick={() => setLocation(`/bot/${bot.id}`)}
    >
      <div className="absolute top-0 right-0 p-4 z-10" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(bot)}>
              Edit Configuration
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => deleteBot(bot.id)}>
              Delete Bot
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="block p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-xl truncate pr-8">{bot.username}</h3>
            <div className="flex items-center text-sm text-muted-foreground font-mono">
              <span>{bot.host}</span>
              <span className="mx-2 text-muted-foreground/40">•</span>
              <span>:{bot.port}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6">
          <Badge variant="outline" className={cn("capitalize px-3 py-1 font-medium", statusColor)}>
            <div className={cn("w-2 h-2 rounded-full mr-2", 
              isOnline ? "bg-green-500 animate-pulse" : 
              isStarting ? "bg-yellow-500 animate-pulse" : 
              isError ? "bg-red-500" : 
              "bg-gray-400"
            )} />
            {bot.status}
          </Badge>

          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            {isOnline || isStarting ? (
              <Button 
                size="sm" 
                variant="destructive" 
                className="shadow-sm"
                disabled={isStarting || stop.isPending}
                onClick={() => stop.mutate(bot.id)}
              >
                <Square className="w-4 h-4 mr-2 fill-current" />
                Stop
              </Button>
            ) : (
              <Button 
                size="sm" 
                className="bg-green-600 hover:bg-green-700 text-white shadow-sm shadow-green-900/20"
                disabled={isStarting || start.isPending}
                onClick={() => start.mutate(bot.id)}
              >
                <Play className="w-4 h-4 mr-2 fill-current" />
                Start
              </Button>
            )}
            
            <Link href={`/bot/${bot.id}`}>
              <Button size="sm" variant="secondary" className="px-3">
                <Terminal className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </Card>
  );
}
