import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateBotRequest, type UpdateBotRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useBots() {
  return useQuery({
    queryKey: [api.bots.list.path],
    queryFn: async () => {
      const res = await fetch(api.bots.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch bots");
      return api.bots.list.responses[200].parse(await res.json());
    },
    refetchInterval: 3000, // Poll every 3s for status updates
  });
}

export function useBot(id: number) {
  return useQuery({
    queryKey: [api.bots.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.bots.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch bot");
      return api.bots.get.responses[200].parse(await res.json());
    },
    refetchInterval: 2000,
  });
}

export function useCreateBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: CreateBotRequest) => {
      const validated = api.bots.create.input.parse(data);
      const res = await fetch(api.bots.create.path, {
        method: api.bots.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.bots.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create bot");
      }
      return api.bots.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({ title: "Bot Created", description: "New bot configuration added successfully." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useUpdateBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateBotRequest) => {
      const validated = api.bots.update.input.parse(updates);
      const url = buildUrl(api.bots.update.path, { id });
      const res = await fetch(url, {
        method: api.bots.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.bots.update.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to update bot");
      }
      return api.bots.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({ title: "Bot Updated", description: "Configuration saved." });
    },
  });
}

export function useDeleteBot() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.delete.path, { id });
      const res = await fetch(url, { method: api.bots.delete.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete bot");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      toast({ title: "Bot Deleted", description: "Bot configuration removed." });
    },
  });
}

export function useBotControls() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const start = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.start.path, { id });
      const res = await fetch(url, { method: api.bots.start.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to start bot");
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, id] });
      toast({ title: "Starting Bot", description: "Connecting to server..." });
    },
  });

  const stop = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.bots.stop.path, { id });
      const res = await fetch(url, { method: api.bots.stop.method, credentials: "include" });
      if (!res.ok) throw new Error("Failed to stop bot");
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: [api.bots.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.bots.get.path, id] });
      toast({ title: "Stopping Bot", description: "Disconnecting from server..." });
    },
  });

  return { start, stop };
}

export function useBotLogs(id: number) {
  return useQuery({
    queryKey: [api.bots.logs.path, id],
    queryFn: async () => {
      const url = buildUrl(api.bots.logs.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return [];
      if (!res.ok) throw new Error("Failed to fetch logs");
      return api.bots.logs.responses[200].parse(await res.json());
    },
    refetchInterval: 1000, // Frequent updates for chat/logs
  });
}
