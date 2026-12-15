"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef, useCallback } from "react";
import { api, type ChatMessage, type ChatSession } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { streamChatMessage } from "@/lib/stream-chat";
import { toast } from "@/components/ui/toast";
const keys = queryKeys.chat;
export function useChatSessions(repositoryId: string, enabled = true) {
  return useQuery({
    queryKey: keys.sessions(repositoryId),
    queryFn: ({ signal }) => api.listSessions(repositoryId, signal),
    enabled: !!repositoryId && enabled,
  });
}
export function useChatMessages(id: string) {
  return useQuery({
    queryKey: keys.messages(id),
    queryFn: ({ signal }) => api.getMessages(id, signal),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
export function useCreateChatSession(repositoryId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (title?: string) => api.createSession(repositoryId, title),
    onSuccess: (session) => {
      client.setQueryData<ChatSession[]>(
        keys.sessions(repositoryId),
        (prev) => [session, ...(prev ?? []).filter((s) => s.id !== session.id)],
      );
      client.setQueryData(keys.messages(session.id), []);
    },
    onError: (error: Error) =>
      toast.add({
        title: "Could not create chat",
        description: error.message,
        type: "error",
      }),
  });
}

// Mounted once per keyed conversation. Never carry a draft response across sessions.
export function useStreamChat(id: string) {
  const client = useQueryClient();
  const [streaming, setStreaming] = useState(false);
  const [streamText, setText] = useState("");
  const active = useRef<AbortController | null>(null);
  const stop = useCallback(() => active.current?.abort(), []);
  useEffect(() => stop, [stop]);
  const send = useCallback(
    async (content: string) => {
      if (active.current || !content.trim()) return;
      const controller = new AbortController();
      active.current = controller;
      const key = keys.messages(id);
      const optimistic: ChatMessage = {
        id: "temp-" + Date.now(),
        content,
        role: "USER",
        citations: [],
        createdAt: new Date().toISOString(),
      };
      setStreaming(true);
      let timer: ReturnType<typeof setTimeout> | undefined;
      let reply = "",
        complete = false;
      try {
        await client.cancelQueries({ queryKey: key });
        if (controller.signal.aborted) return;
        client.setQueryData<ChatMessage[]>(key, (old) => [
          ...(old ?? []),
          optimistic,
        ]);
        await streamChatMessage(id, content, {
          signal: controller.signal,
          onUserMessage: (message) =>
            client.setQueryData<ChatMessage[]>(key, (old) =>
              old?.map((m) => (m.id === optimistic.id ? message : m)),
            ),
          onToken: (token) => {
            reply += token;
            if (!timer)
              timer = setTimeout(() => {
                timer = undefined;
                setText(reply);
              }, 50);
          },
          onAssistantMessage: (message) => {
            complete = true;
            clearTimeout(timer);
            client.setQueryData<ChatMessage[]>(key, (old) => [
              ...(old ?? []),
              message,
            ]);
            setText("");
          },
        });
        if (!complete && !controller.signal.aborted)
          throw new Error("The response ended early. Please try again.");
      } catch (error) {
        if (!controller.signal.aborted)
          toast.add({
            title: "Message failed",
            description:
              error instanceof Error ? error.message : "Please try again.",
            type: "error",
          });
      } finally {
        clearTimeout(timer);
        if (!complete) {
          client.setQueryData<ChatMessage[]>(key, (old) =>
            old?.filter((m) => m.id !== optimistic.id),
          );
          void client.invalidateQueries({ queryKey: key, refetchType: "none" });
        }
        active.current = null;
        setText("");
        setStreaming(false);
      }
    },
    [id, client],
  );
  return { streaming, streamText, send, stop };
}
