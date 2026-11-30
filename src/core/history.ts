/**
 * Undo / redo for building: a bounded stack of board snapshots, pure so it can be unit-tested.
 *
 * The game keeps the snapshot of the board as it is now (`current`). After every finished
 * edit it calls `commit(next)`: if the board really changed, the old snapshot goes onto the
 * undo stack and the redo stack is cleared. Drags in progress are not edits: only their end is.
 */
export class History<S> {
  private past: S[] = [];
  private future: S[] = [];
  current: S;

  constructor(initial: S, private readonly limit = 50, private readonly same: (a: S, b: S) => boolean = (a, b) => a === b) {
    this.current = initial;
  }

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
  get sizes() { return { undo: this.past.length, redo: this.future.length }; }

  /** the board is now `next`; returns true if that was a new step */
  commit(next: S): boolean {
    if (this.same(next, this.current)) return false;
    this.past.push(this.current);
    if (this.past.length > this.limit) this.past.splice(0, this.past.length - this.limit);
    this.future.length = 0;
    this.current = next;
    return true;
  }

  /** the snapshot to go back to (it becomes `current`), or null */
  undo(): S | null {
    const prev = this.past.pop();
    if (prev === undefined) return null;
    this.future.push(this.current);
    this.current = prev;
    return prev;
  }

  redo(): S | null {
    const next = this.future.pop();
    if (next === undefined) return null;
    this.past.push(this.current);
    this.current = next;
    return next;
  }

  /** start over from `s` (e.g. a new level), forgetting every step */
  reset(s: S) { this.past.length = 0; this.future.length = 0; this.current = s; }
}

/** a board snapshot: the player's parts as JSON (stable, cheap to compare, can't be mutated) */
export const snapshot = (parts: readonly object[]) => JSON.stringify(parts);
export const restore = <T>(s: string): T[] => JSON.parse(s) as T[];
