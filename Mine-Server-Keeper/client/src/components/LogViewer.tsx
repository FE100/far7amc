import { type BotLog } from "@shared/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { Info, AlertTriangle, MessageSquare } from "lucide-react";

interface LogViewerProps {
  logs: BotLog[];
  className?: string;
}

export function LogViewer({ logs, className }: LogViewerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [logs]);

  if (logs.length === 0) {
    return (
      <div className={cn("flex flex-col items-center justify-center h-full text-muted-foreground border rounded-lg bg-black/5 dark:bg-black/20", className)}>
        <Info className="w-8 h-8 mb-2 opacity-50" />
        <p>No logs available yet</p>
      </div>
    );
  }

  return (
    <ScrollArea ref={scrollRef} className={cn("border rounded-lg bg-zinc-950 p-4 font-mono text-sm logs-scrollbar shadow-inner", className)}>
      <div className="space-y-1">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 hover:bg-white/5 p-1 rounded transition-colors group">
            <span className="text-zinc-500 shrink-0 select-none text-[11px] pt-0.5">
              {format(new Date(log.timestamp), "HH:mm:ss")}
            </span>
            <div className={cn("flex-1 break-all", 
              log.type === "error" ? "text-red-400" :
              log.type === "chat" ? "text-white" :
              "text-blue-300"
            )}>
              <span className="inline-block mr-2 opacity-50 select-none">
                {log.type === "error" && <AlertTriangle className="w-3 h-3 inline translate-y-[-1px]" />}
                {log.type === "chat" && <MessageSquare className="w-3 h-3 inline translate-y-[-1px]" />}
                {log.type === "info" && <Info className="w-3 h-3 inline translate-y-[-1px]" />}
              </span>
              {log.message}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
