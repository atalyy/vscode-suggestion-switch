import { isDeepStrictEqual as same } from "node:util";

export const paused = {
  quickSuggestions: { other: "off", comments: "off", strings: "off" },
  suggestOnTriggerCharacters: false,
  "inlineSuggest.enabled": false,
  "parameterHints.enabled": false,
  wordBasedSuggestions: "off",
  snippetSuggestions: "none",
  tabCompletion: "off",
} as const;
export type Key = keyof typeof paused;
export const keys = Object.keys(paused) as Key[];
export type Slot = { key: Key; folder?: string; lang?: string };
type Change = Slot & { before?: unknown; after: unknown };
type Layer = {
  mode: "off" | "auto" | "exam";
  changes: Change[];
  deadline?: number;
  lang?: string;
  pending?: boolean;
};
export interface Storage {
  read(slot: Slot): unknown;
  write(slot: Slot, value: unknown): Promise<void>;
  save(layers: Layer[]): Promise<void>;
}
export class Session {
  private tail = Promise.resolve();
  constructor(
    private db: Storage,
    private layers: Layer[] = [],
  ) {}
  get top() {
    return this.layers.at(-1);
  }
  enqueue(job: () => Promise<void>) {
    const result = this.tail.then(job);
    this.tail = result.catch(() => {});
    return result;
  }
  private save() {
    return this.db.save(structuredClone(this.layers));
  }
  async pause(
    mode: Layer["mode"],
    slots: Slot[],
    deadline?: number,
    lang?: string,
  ) {
    const changes = slots
      .map((s) => ({
        ...s,
        before: structuredClone(this.db.read(s)),
        after: paused[s.key],
      }))
      .filter((c) => !same(c.before, c.after));
    const layer: Layer = { mode, changes, deadline, lang, pending: true };
    this.layers.push(layer);
    try {
      // Persist the entire undo log before the first configuration write.
      await this.save();
      for (const c of changes) {
        if (!same(structuredClone(this.db.read(c)), c.before)) continue;
        await this.db.write(c, c.after);
      }
      layer.pending = false;
      await this.save();
    } catch (e) {
      await this.pop();
      throw e;
    }
  }
  async pop() {
    const layer = this.top;
    if (!layer) return;
    layer.pending = true;
    await this.save();
    const errors: unknown[] = [];
    for (const c of [...layer.changes].reverse()) {
      try {
        if (same(structuredClone(this.db.read(c)), c.after))
          await this.db.write(c, c.before);
      } catch (e) {
        errors.push(e);
      }
    }
    if (errors.length) throw new Error(errors.map(String).join(", "));
    this.layers.pop();
    try {
      await this.save();
    } catch (e) {
      this.layers.push(layer);
      throw e;
    }
  }
  async clear() {
    while (this.top) await this.pop();
  }
  async recover(now: number) {
    while (
      this.top &&
      (this.top.pending ||
        (this.top.deadline !== undefined && this.top.deadline <= now))
    )
      await this.pop();
  }
}
export function countdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
