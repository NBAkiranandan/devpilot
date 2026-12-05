"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "@/components/ui/toast";
import { api, type Repository } from "@/lib/api";

// Query keys
export const repoQueryKeys = {
  all: ["repos"] as const,
  lists: () => [...repoQueryKeys.all, "list"] as const,
  details: () => [...repoQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...repoQueryKeys.details(), id] as const,
  indexStatus: (id: string) =>
    [...repoQueryKeys.all, "index-status", id] as const,
};

// Fetch repositories
export function useRepos() {
  return useQuery({
    queryKey: repoQueryKeys.lists(),
    queryFn: () => api.listRepos(),
    refetchInterval: (query) => {
      const repos = query.state.data as Repository[] | undefined;

      return repos?.some(
        (repo) => repo.indexStatus === "INDEXING"
      )
        ? 3000
        : false;
    },
  });
}

// Backward-compatible alias
export function useRepositories() {
  return useRepos();
}

// Refresh repositories
export function useRefreshRepos() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.listRepos(true),

    onSuccess: (repos) => {
      queryClient.setQueryData(repoQueryKeys.lists(), repos);

      toast.add({
        title: "Repositories refreshed",
        description: "Your GitHub repositories are up to date.",
        type: "success",
      });
    },

    onError: (error: Error) => {
      toast.add({
        title: "Refresh failed",
        description: error.message,
        type: "error",
      });
    },
  });
}

// Fetch individual repository
export function useRepository(id: string) {
  return useQuery({
    queryKey: repoQueryKeys.detail(id),
    queryFn: () => api.getRepo(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.indexStatus;

      return status === "INDEXING" || status === "PENDING"
        ? 3000
        : false;
    },
  });
}

// Fetch indexing status
export function useIndexStatus(id: string) {
  return useQuery({
    queryKey: repoQueryKeys.indexStatus(id),
    queryFn: () => api.indexStatus(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      const status = query.state.data?.indexStatus;

      return status === "INDEXING" || status === "PENDING"
        ? 2000
        : false;
    },
  });
}

// Calculate indexing progress
export function getRepoProgress(repo: Repository): number {
  if (repo.indexStatus === "READY") return 100;

  if (repo.indexStatus === "PENDING") return 0;

  if (repo.filesTotal <= 0) {
    return repo.indexStatus === "INDEXING" ? 8 : 0;
  }

  const progress =
    (repo.filesProcessed / repo.filesTotal) * 100;

  return Math.min(100, Math.max(0, Math.round(progress)));
}

// Start indexing
export function useStartIndexing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (repositoryId: string) =>
      api.startIndex(repositoryId),

    onSuccess: (repository) => {
      queryClient.invalidateQueries({
        queryKey: repoQueryKeys.all,
      });

      queryClient.setQueryData(
        repoQueryKeys.detail(repository.id),
        repository
      );

      toast.add({
        title: "Indexing started",
        description: `Started indexing ${repository.fullName}.`,
        type: "success",
      });
    },

    onError: (error: Error) => {
      toast.add({
        title: "Indexing failed",
        description: error.message,
        type: "error",
      });
    },
  });
}