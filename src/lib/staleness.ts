export const STALE_DAYS = 90;

export function isStale(updatedAt: string | Date, state: string): boolean {
  if (state !== "open") return false;
  const ts = typeof updatedAt === "string" ? new Date(updatedAt) : updatedAt;
  const cutoff = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
  return ts.getTime() < cutoff;
}
