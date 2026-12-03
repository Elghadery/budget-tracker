export const API = 'http://localhost:3000';
export const CATEGORIES = ['Housing','Food','Transport','Health','Entertainment','Shopping','Education','Bills','Other'];
export const PALETTE = ['#4f46e5','#06b6d4','#16a34a','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#64748b'];
export interface User { id: number; name: string; email: string; password: string }
export interface Owned { id?: number; userId?: number }
export interface Expense extends Owned { title: string; amount: number; category: string; date: string; recurring: boolean }
export interface Income extends Owned { source: string; amount: number; date: string }
export interface Budget extends Owned { month: string; category: string; limit: number }
export interface Goal extends Owned { name: string; target: number; saved: number; deadline: string }
export const today = () => new Date().toISOString().slice(0, 10);
export const thisMonth = () => today().slice(0, 7);

export const monthLabel = (m: string) =>
  new Date(m + '-01T00:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

/** Month dropdown options: months found in the data + current month (+ N future months), newest first. */
export function monthOptions(dates: string[], future = 0): { value: string; label: string }[] {
  const set = new Set(dates.map(d => d.slice(0, 7)));
  set.add(thisMonth());
  let [y, m] = thisMonth().split('-').map(Number);
  for (let i = 0; i < future; i++) { m++; if (m > 12) { m = 1; y++; } set.add(`${y}-${String(m).padStart(2, '0')}`); }
  return [...set].sort().reverse().map(v => ({ value: v, label: monthLabel(v) }));
}
