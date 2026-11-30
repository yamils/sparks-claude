import { describe, expect, it } from 'vitest';
import { History, restore, snapshot } from '../src/core/history';

describe('building history (undo / redo)', () => {
  it('starts with nothing to undo or redo', () => {
    const h = new History('a');
    expect(h.canUndo).toBe(false);
    expect(h.canRedo).toBe(false);
    expect(h.undo()).toBeNull();
    expect(h.redo()).toBeNull();
    expect(h.current).toBe('a');
  });

  it('ignores commits that change nothing', () => {
    const h = new History('a');
    expect(h.commit('a')).toBe(false);
    expect(h.canUndo).toBe(false);
  });

  it('undoes and redoes steps in order', () => {
    const h = new History('a');
    h.commit('b'); h.commit('c');
    expect(h.undo()).toBe('b');
    expect(h.undo()).toBe('a');
    expect(h.undo()).toBeNull();
    expect(h.canRedo).toBe(true);
    expect(h.redo()).toBe('b');
    expect(h.redo()).toBe('c');
    expect(h.redo()).toBeNull();
    expect(h.current).toBe('c');
  });

  it('a new edit after undoing drops the redo steps', () => {
    const h = new History('a');
    h.commit('b'); h.commit('c');
    h.undo();
    h.commit('x');
    expect(h.canRedo).toBe(false);
    expect(h.undo()).toBe('b');
    expect(h.undo()).toBe('a');
  });

  it('keeps at most `limit` steps (the oldest go first)', () => {
    const h = new History(0, 50);
    for (let i = 1; i <= 80; i++) h.commit(i);
    expect(h.sizes.undo).toBe(50);
    let last = 80;
    while (h.canUndo) last = h.undo()!;
    expect(last).toBe(30);
  });

  it('uses the given equality', () => {
    const h = new History({ n: 1 }, 10, (a, b) => a.n === b.n);
    expect(h.commit({ n: 1 })).toBe(false);
    expect(h.commit({ n: 2 })).toBe(true);
  });

  it('snapshots are independent copies of the parts', () => {
    const parts = [{ t: 'plank', x: 10, y: 20, a: 30 }];
    const s = snapshot(parts);
    parts[0].x = 99;
    const back = restore<typeof parts[0]>(s);
    expect(back[0].x).toBe(10);
    back[0].a = 0;
    expect(restore<typeof parts[0]>(s)[0].a).toBe(30);
    expect(snapshot(parts)).not.toBe(s);
  });

  it('works as the game uses it: place, rotate, delete, then undo all and redo all', () => {
    let board: { t: string; x: number; a?: number }[] = [];
    const h = new History(snapshot(board));
    board.push({ t: 'plank', x: 100 }); h.commit(snapshot(board));
    board[0].a = 30; h.commit(snapshot(board));
    board = []; h.commit(snapshot(board));
    board = restore(h.undo()!); expect(board).toEqual([{ t: 'plank', x: 100, a: 30 }]);
    board = restore(h.undo()!); expect(board).toEqual([{ t: 'plank', x: 100 }]);
    board = restore(h.undo()!); expect(board).toEqual([]);
    board = restore(h.redo()!); board = restore(h.redo()!); board = restore(h.redo()!);
    expect(board).toEqual([]);
    expect(h.canRedo).toBe(false);
  });
});
