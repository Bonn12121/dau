import { useEffect } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { RefreshCw, TriangleAlert } from "lucide-react";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
const CHUNK_RELOAD_KEY = "dau:chunk-reload";
const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

export function isDynamicImportError(error: unknown): boolean {
  const msg = errorMessage(error);
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("error loading dynamically imported module") ||
    msg.includes("Unable to preload CSS") ||
    msg.includes("ChunkLoadError")
  );
}

/**
 * Reloads the page at most once per pathname within a short cooldown window
 * to recover from stale chunk hashes after a new deployment without looping.
 */
export function reloadOnceForChunkError(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const now = Date.now();
    const path = window.location.pathname + window.location.search;
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_KEY);
    if (raw) {
      const prev = JSON.parse(raw) as { path?: string; at?: number };
      if (prev.path === path && typeof prev.at === "number" && now - prev.at < CHUNK_RELOAD_COOLDOWN_MS) {
        return false;
      }
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, JSON.stringify({ path, at: now }));
  } catch {
    // Ignore storage errors (private browsing, etc.) and still reload once.
  }
  window.location.reload();
  return true;
}

export function AppErrorComponent({ error, reset }: ErrorComponentProps) {
  const isChunkError = isDynamicImportError(error);

  useEffect(() => {
    if (isChunkError) {
      reloadOnceForChunkError();
    }
  }, [isChunkError]);

  return (
    <main
      className={
        "flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center " +
        "bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50"
      }
    >
      <span className="text-red-500" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={2} />
      </span>
      <h1 className="text-lg font-semibold">
        {isChunkError ? "Phiên bản mới vừa được cập nhật" : "Something went wrong"}
      </h1>
      <p className="max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400">
        {errorMessage(error)}
      </p>
      <div className="mt-1 flex items-center gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <RefreshCw className="size-4" />
          Tải lại trang
        </button>
        {!isChunkError && reset && (
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Thử lại
          </button>
        )}
      </div>
    </main>
  );
}
