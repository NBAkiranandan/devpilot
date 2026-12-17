"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Repository } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { toast } from "@/components/ui/toast";
const keys = queryKeys.repos;
export function useRepos() {
  return useQuery({
    queryKey: keys.list(),
    queryFn: async ({ client, signal }) => {
      // Sync on entry. Stored rows can also include repos no longer returned by GitHub.
      const previous = client.getQueryData<Repository[]>(keys.list());
      if (!previous) return api.listRepos(true, signal);
      const stored = await api.listRepos(false, signal);
      const byId = new Map(stored.map((repo) => [repo.id, repo]));
      return previous.map((repo) => byId.get(repo.id) ?? repo);
    },
    refetchInterval: (q) =>
      q.state.data?.some((r) => r.indexStatus === "INDEXING") ? 3000 : false,
  });
}
export function useRefreshRepos() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api.listRepos(true),
    onSuccess: async (repos) => {
      await client.cancelQueries({ queryKey: keys.list() });
      client.setQueryData(keys.list(), repos);
      toast.add({ title: "Repositories refreshed", type: "success" });
    },
    onError: (error: Error) =>
      toast.add({
        title: "Refresh failed",
        description: error.message,
        type: "error",
      }),
  });
}
export function useRepository(id: string) {
  return useQuery({
    queryKey: keys.detail(id),
    queryFn: ({ signal }) => api.getRepo(id, signal),
    enabled: !!id,
    refetchInterval: (q) =>
      q.state.data?.indexStatus === "INDEXING" ? 2500 : false,
  });
}
export function useStartIndexing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: api.startIndex,
    onSuccess: async (repo) => {
      await Promise.all([
        client.cancelQueries({ queryKey: keys.list() }),
        client.cancelQueries({ queryKey: keys.detail(repo.id) }),
      ]);
      client.setQueryData(keys.detail(repo.id), repo);
      client.setQueryData<Repository[]>(keys.list(), (prev) =>
        prev?.map((r) => (r.id === repo.id ? repo : r)),
      );
      toast.add({
        title: "Indexing started",
        description: repo.fullName,
        type: "success",
      });
    },
    onError: (error: Error) =>
      toast.add({
        title: "Indexing failed",
        description: error.message,
        type: "error",
      }),
  });
}
