export const STALE_DAYS = 90;

export function isStale(state: string, githubUpdatedAt: string | Date | null): boolean {
  if (state !== "open" || !githubUpdatedAt) return false;
  const updated = typeof githubUpdatedAt === "string" ? new Date(githubUpdatedAt) : githubUpdatedAt;
  const cutoff = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
  return updated.getTime() < cutoff;
}

export function formatStaleSince(githubUpdatedAt: string | Date): string {
  const d = typeof githubUpdatedAt === "string" ? new Date(githubUpdatedAt) : githubUpdatedAt;
  return d.toISOString().slice(0, 10);
}
