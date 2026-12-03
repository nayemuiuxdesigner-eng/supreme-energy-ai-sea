/** Phase 1 inventory rules — status is always calculated from the quantity, never chosen by the user. */

/** Default low-stock threshold, in units */
export const LOW_STOCK_THRESHOLD = 1000;

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export const STOCK_STATUSES: StockStatus[] = ['In Stock', 'Low Stock', 'Out of Stock'];

export const stockStatus = (stock: number, lowAt = LOW_STOCK_THRESHOLD): StockStatus =>
  stock <= 0 ? 'Out of Stock' : stock <= lowAt ? 'Low Stock' : 'In Stock';

export const STATUS_TONE = { 'In Stock': 'success', 'Low Stock': 'warning', 'Out of Stock': 'error' } as const;

export const units = (n: number) => `${n.toLocaleString('en-US')} ${Math.abs(n) === 1 ? 'unit' : 'units'}`;

export const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toLocaleString('en-US')}`;

/** "Today, 10:32 AM" · "Yesterday, 04:12 PM" · "Oct 8, 09:15 AM" */
export function formatWhen(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOf(new Date()) - startOf(d)) / 86_400_000);
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${day}, ${time}`;
}

/**
 * Replays a stock history (newest first) from the oldest entry with one change replaced.
 * Returns the history with every "after" recalculated, or null if the stock would drop below 0 at any point.
 */
export function replayHistory<T extends { id: string; change: number; after: number }>(history: T[], changeId: string, newChange: number): T[] | null {
  let running = 0;
  const out: T[] = [];
  for (let i = history.length - 1; i >= 0; i--) {
    const h = history[i];
    const change = h.id === changeId ? newChange : h.change;
    running += change;
    if (running < 0) return null;
    out.unshift({ ...h, change, after: running });
  }
  return out;
}
