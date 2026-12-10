"use client";

import { AlertCircle, Loader2, RotateCcw, ExternalLink, CheckCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Progress } from "@/components/ui/progress";
import { getRepoProgress, useStartIndexing } from "@/hooks/use-repos";
import type { IndexStatusResponse, Repository } from "@/lib/api";

export function IndexingState({
  repo,
  status,
}: {
  repo: Repository;
  status?: IndexStatusResponse;
}) {
  const indexMutation = useStartIndexing();
  const filesProcessed = status?.filesProcessed ?? repo.filesProcessed;
  const filesTotal = status?.filesTotal ?? repo.filesTotal;
  const chunkCount = status?.chunkCount ?? repo.chunkCount;
  const progress = getRepoProgress({ filesProcessed, filesTotal, indexStatus: status?.indexStatus ?? repo.indexStatus });
  const indexStatus = status?.indexStatus ?? repo.indexStatus;
  const errorMessage = status?.errorMessage ?? repo.errorMessage;

  if (indexStatus === "FAILED") {
    return (
      <Empty className="h-full border-0">
        <EmptyHeader className="space-y-3">
          <EmptyMedia variant="icon">
            <AlertCircle className="text-destructive" />
          </EmptyMedia>
          <EmptyTitle>Indexing failed</EmptyTitle>
          <EmptyDescription className="text-center max-w-md">
            {errorMessage || "Something went wrong while indexing this repository."}
          </EmptyDescription>
        </EmptyHeader>
        <div className="mt-4 flex gap-2 justify-center">
          <Button
            onClick={() => indexMutation.mutate(repo.id)}
            disabled={indexMutation.isPending}
          >
            <RotateCcw className="mr-2 size-4" />
            {indexMutation.isPending ? "Retrying..." : "Retry indexing"}
          </Button>
          {repo.htmlUrl && (
            <Button
              variant="outline"
              render={<a href={repo.htmlUrl} target="_blank" rel="noreferrer" />}
            >
              <ExternalLink className="mr-2 size-4" />
              View on GitHub
            </Button>
          )}
        </div>
      </Empty>
    );
  }

  const filesRemaining = filesTotal > 0 ? filesTotal - filesProcessed : 0;

  return (
    <Empty className="h-full border-0">
      <EmptyHeader className="space-y-4">
        <EmptyMedia variant="icon">
          <Loader2 className="animate-spin text-primary" />
        </EmptyMedia>
        <div className="text-center">
          <EmptyTitle>Indexing {repo.fullName}</EmptyTitle>
          <EmptyDescription className="space-y-2">
            {filesTotal > 0 ? (
              <>
                <div>
                  {filesProcessed} of {filesTotal} files processed • {chunkCount} chunks embedded
                </div>
                <div>
                  {filesRemaining} files remaining
                </div>
              </>
            ) : (
              "Fetching repository files and preparing embeddings…"
            )}
          </EmptyDescription>
        </div>
      </EmptyHeader>

      <div className="w-full max-w-sm space-y-3 mt-4">
        <Progress value={Math.max(progress, 8)} />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Indexing progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        You can leave this page open — chat unlocks when indexing finishes.
      </p>
    </Empty>
  );
}