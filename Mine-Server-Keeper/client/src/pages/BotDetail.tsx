import { useBot, useBotLogs, useBotControls } from "@/hooks/use-bots";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Play, Square, Settings, Wifi, WifiOff, Terminal, Clock } from "lucide-react";
import { LogViewer } from "@/components/LogViewer";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Loader2 } from "lucide-react";

export default function BotDetail() {
  const [match, params] = useRoute("/bot/:id");
  const id = parseInt(params?.id || "0");
  
  const { data: bot, isLoading } = useBot(id);
  const { data: logs = [] } = useBotLogs(id);
  const { start, stop } = useBotControls();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!bot) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Bot not found</h1>
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    );
  }

  const isOnline = bot.status === "online";
  const isStarting = bot.status === "starting";
  const isError = bot.status === "error";

  return (
    <div className="min-h-screen bg-background pixel-texture flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold font-display">{bot.username}</h1>
              <Badge variant="outline" className={cn("capitalize px-2 py-0.5", 
                isOnline ? "bg-green-500/10 text-green-600 border-green-200" : 
                isStarting ? "bg-yellow-500/10 text-yellow-600 border-yellow-200" :
                isError ? "bg-red-500/10 text-red-600 border-red-200" : 
                "bg-muted text-muted-foreground"
              )}>
                {bot.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 font-mono">
              <span className="flex items-center gap-1.5">
                <Wifi className="w-3 h-3" />
                {bot.host}:{bot.port}
              </span>
              {bot.version && <span className="text-xs border px-1.5 rounded">v{bot.version}</span>}
              {bot.lastLog && (
                <span className="flex items-center gap-1.5 ml-2 border-l pl-4">
                  <Clock className="w-3 h-3" />
                  Last activity {bot.lastLog}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isOnline || isStarting ? (
            <Button 
              variant="destructive" 
              onClick={() => stop.mutate(bot.id)}
              disabled={stop.isPending || isStarting}
            >
              <Square className="w-4 h-4 mr-2 fill-current" />
              Stop Bot
            </Button>
          ) : (
            <Button 
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => start.mutate(bot.id)}
              disabled={start.isPending || isStarting}
            >
              <Play className="w-4 h-4 mr-2 fill-current" />
              Start Bot
            </Button>
          )}
        </div>
      </header>

      {/* Main Content - Flex layout for full height terminal */}
      <main className="flex-1 p-6 overflow-hidden flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-full">
          
          {/* Status Panel */}
          <div className="md:col-span-1 space-y-6">
            <Card className="p-5">
              <h3 className="font-semibold mb-4 text-sm text-muted-foreground uppercase tracking-wider">Connection Details</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Status</label>
                  <div className="flex items-center gap-2 font-medium">
                    <div className={cn("w-2.5 h-2.5 rounded-full", 
                      isOnline ? "bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" : 
                      isStarting ? "bg-yellow-500 animate-pulse" :
                      "bg-gray-300 dark:bg-gray-700"
                    )} />
                    {isOnline ? "Connected" : isStarting ? "Connecting..." : "Disconnected"}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-muted-foreground block mb-1">Uptime</label>
                  <div className="font-mono text-sm">
                    {isOnline ? formatDistanceToNow(new Date(bot.createdAt || Date.now())) : "—"}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Host</span>
                      <span className="font-mono">{bot.host}</span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground mb-1">Port</span>
                      <span className="font-mono">{bot.port}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-5 bg-primary/5 border-primary/10">
              <h3 className="font-semibold mb-2 text-primary flex items-center gap-2">
                <Info className="w-4 h-4" />
                Tips
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Logs are updated in real-time. If the bot disconnects unexpectedly, check the error logs for kick reasons or connection timeouts.
              </p>
            </Card>
          </div>

          {/* Terminal / Logs */}
          <div className="md:col-span-3 flex flex-col h-full min-h-[400px]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Console Output
              </h3>
              <Badge variant="secondary" className="font-mono text-xs">
                {logs.length} events
              </Badge>
            </div>
            
            <LogViewer logs={logs} className="flex-1 w-full" />
          </div>

        </div>
      </main>
    </div>
  );
}
