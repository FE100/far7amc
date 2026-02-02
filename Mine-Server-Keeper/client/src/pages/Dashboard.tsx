import { useBots } from "@/hooks/use-bots";
import { BotCard } from "@/components/BotCard";
import { BotFormDialog } from "@/components/BotFormDialog";
import { Button } from "@/components/ui/button";
import { Plus, Boxes, RefreshCw } from "lucide-react";
import { useState } from "react";
import { Bot } from "@shared/schema";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: bots, isLoading, isError, refetch } = useBots();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBot, setEditingBot] = useState<Bot | undefined>(undefined);

  const handleCreate = () => {
    setEditingBot(undefined);
    setIsDialogOpen(true);
  };

  const handleEdit = (bot: Bot) => {
    setEditingBot(bot);
    setIsDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pixel-texture pb-20">
      {/* Header */}
      <div className="bg-card border-b sticky top-0 z-30 shadow-sm backdrop-blur-xl bg-card/80">
        <div className="container mx-auto max-w-7xl px-4 py-4 md:py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20">
                <Boxes className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold tracking-tight">Bot Fleet</h1>
                <p className="text-muted-foreground text-sm">Manage your automated Minecraft instances</p>
              </div>
            </div>
            
            <Button onClick={handleCreate} size="lg" className="font-medium shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]">
              <Plus className="w-4 h-4 mr-2" />
              New Bot
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto max-w-7xl px-4 py-8 md:py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-muted/50 animate-pulse border" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-destructive/10 p-4 rounded-full mb-4">
              <RefreshCw className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-lg font-bold">Failed to load bots</h3>
            <p className="text-muted-foreground mb-4">Could not connect to the backend server.</p>
            <Button onClick={() => refetch()} variant="outline">Try Again</Button>
          </div>
        ) : bots && bots.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-3xl bg-card/30">
            <div className="bg-muted p-6 rounded-full mb-6">
              <Boxes className="w-12 h-12 text-muted-foreground/50" />
            </div>
            <h2 className="text-2xl font-bold font-display mb-2">No bots configured</h2>
            <p className="text-muted-foreground max-w-md mb-8">
              Create your first AFK bot to keep your chunks loaded or your presence active on the server.
            </p>
            <Button onClick={handleCreate} size="lg">Create Your First Bot</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots?.map((bot, idx) => (
              <motion.div
                key={bot.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
              >
                <BotCard bot={bot} onEdit={handleEdit} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <BotFormDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        bot={editingBot}
      />
    </div>
  );
}
