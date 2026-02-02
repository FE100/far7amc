import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBotSchema, type InsertBot, type Bot } from "@shared/schema";
import { useCreateBot, useUpdateBot } from "@/hooks/use-bots";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

interface BotFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bot?: Bot;
}

export function BotFormDialog({ open, onOpenChange, bot }: BotFormDialogProps) {
  const isEditing = !!bot;
  const createMutation = useCreateBot();
  const updateMutation = useUpdateBot();

  const form = useForm<InsertBot>({
    resolver: zodResolver(insertBotSchema),
    defaultValues: {
      username: "",
      host: "",
      port: 25565,
      version: "",
    },
  });

  useEffect(() => {
    if (bot) {
      form.reset({
        username: bot.username,
        host: bot.host,
        port: bot.port,
        version: bot.version || "",
      });
    } else {
      form.reset({
        username: "",
        host: "",
        port: 25565,
        version: "",
      });
    }
  }, [bot, form, open]);

  const onSubmit = async (data: InsertBot) => {
    try {
      if (isEditing && bot) {
        await updateMutation.mutateAsync({ id: bot.id, ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
      onOpenChange(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Bot" : "Add New Bot"}</DialogTitle>
          <DialogDescription>
            Configure the connection details for your AFK bot.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="username">Bot Username</Label>
            <Input 
              id="username" 
              placeholder="Steve" 
              {...form.register("username")} 
              className="font-mono"
            />
            {form.formState.errors.username && (
              <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 space-y-2">
              <Label htmlFor="host">Server Address</Label>
              <Input 
                id="host" 
                placeholder="mc.hypixel.net" 
                {...form.register("host")}
                className="font-mono" 
              />
              {form.formState.errors.host && (
                <p className="text-sm text-destructive">{form.formState.errors.host.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">Port</Label>
              <Input 
                id="port" 
                type="number"
                placeholder="25565" 
                {...form.register("port")}
                className="font-mono"
              />
              {form.formState.errors.port && (
                <p className="text-sm text-destructive">{form.formState.errors.port.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="version">Minecraft Version (Optional)</Label>
            <Input 
              id="version" 
              placeholder="Auto (Leave empty)" 
              {...form.register("version")}
              className="font-mono"
            />
            <p className="text-[11px] text-muted-foreground">Leave empty to auto-detect version.</p>
          </div>

          <div className="flex justify-end pt-4 gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Bot"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
