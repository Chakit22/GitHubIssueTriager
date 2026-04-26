export const STALE_DAYS = 90;

export function isStale(updatedAt: string | Date | null | undefined): boolean {
  if (!updatedAt) return false;
  const updated = updatedAt instanceof Date ? updatedAt : new Date(updatedAt);
  if (Number.isNaN(updated.getTime())) return false;
  const cutoff = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000;
  return updated.getTime() < cutoff;
}
