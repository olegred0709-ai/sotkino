export type Point = [number, number];

export type Stroke = {
  tool: 'pen' | 'eraser';
  color: string;
  width: number;
  points: Point[];
};

export type BoardCard = {
  id: string;
  taskId: string;
  x: number;
  y: number;
};

export type BoardDoc = {
  name: string;
  strokes: Stroke[];
  cards: BoardCard[];
  view: { x: number; y: number; k: number };
};

const KEY = 'sotkino:boards:v1';
const MAX_BOARDS = 3;

const emptyBoard = (index: number): BoardDoc => ({
  name: `Доска ${index + 1}`,
  strokes: [],
  cards: [],
  view: { x: 0, y: 0, k: 1 },
});

const read = (): BoardDoc[] => {
  const fallback = [emptyBoard(0), emptyBoard(1), emptyBoard(2)];
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as BoardDoc[];
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    return fallback.map((board, i) => {
      const saved = parsed[i];
      if (!saved) return board;
      return {
        name: typeof saved.name === 'string' ? saved.name : board.name,
        strokes: Array.isArray(saved.strokes) ? saved.strokes : [],
        cards: Array.isArray(saved.cards) ? saved.cards : [],
        view: saved.view ?? board.view,
      };
    });
  } catch {
    return fallback;
  }
};

const store = $state<{ list: BoardDoc[]; active: number }>({
  list: read(),
  active: 0,
});

let saveTimer: number | undefined;

const persist = (): void => {
  if (typeof localStorage === 'undefined') return;
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(store.list));
    } catch {
      /* переполнение — не критично */
    }
  }, 400);
};

$effect.root(() => {
  $effect(() => {
    void JSON.stringify(store.list);
    persist();
  });
});

const currentBoard = (): BoardDoc => store.list[store.active] ?? store.list[0]!;

export const boards = {
  get list(): BoardDoc[] {
    return store.list;
  },
  get active(): number {
    return store.active;
  },
  get current(): BoardDoc {
    return store.list[store.active] ?? store.list[0]!;
  },
  select(index: number): void {
    store.active = Math.max(0, Math.min(MAX_BOARDS - 1, index));
  },
  rename(index: number, name: string): void {
    const board = store.list[index];
    if (board) board.name = name.slice(0, 40) || `Доска ${index + 1}`;
  },
  setView(x: number, y: number, k: number): void {
    const board = currentBoard();
    board.view = { x, y, k };
  },
  addStroke(stroke: Stroke): void {
    currentBoard().strokes.push(stroke);
  },
  undo(): void {
    currentBoard().strokes.pop();
  },
  eraseAt(x: number, y: number, radius: number): void {
    const board = currentBoard();
    board.strokes = board.strokes.filter((stroke) => {
      const hit = stroke.points.some(
        ([px, py]) => (px - x) ** 2 + (py - y) ** 2 < radius ** 2,
      );
      return !hit;
    });
  },
  clear(): void {
    const board = currentBoard();
    board.strokes = [];
    board.cards = [];
  },
  addCard(taskId: string, x: number, y: number): void {
    const board = currentBoard();
    if (board.cards.some((card) => card.taskId === taskId)) return;
    board.cards.push({ id: `${taskId}-${Date.now()}`, taskId, x, y });
  },
  moveCard(id: string, x: number, y: number): void {
    const card = currentBoard().cards.find((item) => item.id === id);
    if (card) {
      card.x = x;
      card.y = y;
    }
  },
  removeCard(id: string): void {
    const board = currentBoard();
    board.cards = board.cards.filter((card) => card.id !== id);
  },
  hasTask(taskId: string): boolean {
    return currentBoard().cards.some((card) => card.taskId === taskId);
  },
};

export const boardCount = MAX_BOARDS;
